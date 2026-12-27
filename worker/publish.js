import { config } from '@site/config';
import { publishUploads } from './editor-content.js';
import { commitFiles, readFiles, readFolder } from './github.js';
import { say } from './say.js';
import { isDue, nameOf, published, scheduleOf } from '../lib/scheduled.mjs';
import { DRAFTS, draftPath, due, isWaitingDue, migrateScheduled, pageOf, publish } from '../lib/versions.mjs';

export const SCHEDULED_LIST = '/_scheduled.json';

export async function publishScheduled(env, now = Date.now(), ctx) {
  const list = await listOf(env);
  const waiting = await dueVersions(env, now, ctx);
  if (!list.length && !waiting.changes.length) return [];
  if (!env.GITHUB_PUBLISH_TOKEN) {
    console.error('Scheduled pages and posts cannot be published: the Worker has no GITHUB_PUBLISH_TOKEN secret.');
    return [];
  }
  let head = waiting.head;
  const changes = [...waiting.changes];
  const names = [...waiting.names];
  let moved = 0;
  if (list.length) {
    const read = await readFiles(
      env,
      list.flatMap((e) => [e.path, draftPath(e.path)]),
      ctx,
    );
    head ??= read.head;
    for (const [i, e] of list.entries()) {
      const text = read.texts[2 * i] ?? '';
      const file = scheduleOf(text);
      if (file.status !== 'scheduled' || changes.some((c) => c.path === e.path)) continue;
      if (isDue(file.publishAt, now)) {
        changes.push({ path: e.path, text: published(text) });
        names.push(e.path);
      } else if (typeof read.texts[2 * i + 1] !== 'string') {
        changes.push(...migrateScheduled({ path: e.path, text }));
        moved++;
      }
    }
  }
  if (!changes.length) return [];
  const said = names.map((path) => nameOf(path, (text) => say(config.locale, text)));
  const message = said.length
    ? say(config.locale, 'Publish scheduled: {names}', { names: said.join(', ') })
    : say(config.locale, 'Move {count} scheduled to waiting versions', { count: moved });
  await commitFiles(env, head, message, changes, ctx);
  await publishUploads(env, changes);
  console.log(said.length ? `Published: ${said.join(', ')}` : `Moved ${moved} scheduled to waiting versions`);
  return said;
}

async function dueVersions(env, now, ctx) {
  const none = { head: undefined, changes: [], names: [] };
  let folder;
  try {
    folder = await readFolder(env, DRAFTS, 5, ctx);
  } catch (e) {
    console.error(`Waiting versions could not be read: ${e.message}`);
    return none;
  }
  const files = folder.files.filter((f) => f.path.endsWith('.md'));
  if (!files.some((f) => isWaitingDue(f.text, now))) return none;
  const candidates = [...new Set(files.flatMap((f) => candidatesOf(f.path)))];
  const read = await readFiles(env, candidates, ctx);
  const texts = new Map(candidates.flatMap((path, i) => (typeof read.texts[i] === 'string' ? [[path, read.texts[i]]] : [])));
  const pages = new Map();
  for (const f of files) {
    const at = pageOf(f.path, [...texts.keys()]);
    if (!at || !texts.has(at.path)) continue;
    if (!pages.has(at.path)) pages.set(at.path, { path: at.path, text: texts.get(at.path), drafts: {} });
    pages.get(at.path).drafts[at.id] = f.text;
  }
  const changes = [];
  const names = [];
  for (const { page, id } of due([...pages.values()], now)) {
    changes.push(...publish(page, id));
    names.push(page.path);
  }
  return { head: folder.head, changes, names };
}

const candidatesOf = (draft) => {
  const rest = draft.slice(DRAFTS.length + 1, -'.md'.length);
  const slash = rest.lastIndexOf('/');
  return [`src/content/${rest}.md`, ...(slash > 0 ? [`src/content/${rest.slice(0, slash)}.md`] : [])];
};

async function listOf(env) {
  try {
    const res = await env.ASSETS.fetch(new Request(`https://assets.local${SCHEDULED_LIST}`));
    const list = res.ok ? await res.json() : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
