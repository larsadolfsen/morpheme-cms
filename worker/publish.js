// Publishes the pages and blog posts that are scheduled once their time has come: each hour (the cron in wrangler.jsonc, minute 7) the
// Worker looks in src/drafts/ for waiting versions with a time that has come (packages/editor/lib/versions.mjs), and publishes them in
// one commit on main (*Publish scheduled: blog post "…"*, in the site's language), which builds the site. Each hour it asks
// GitHub for the branch's head and src/drafts/ (from the R2 cache when that is on), and for more only when a version is due. Needs the Worker secret GITHUB_PUBLISH_TOKEN: a GitHub token with
// Contents: Read and write on the repository (docs/editor.md, Setup; packages/editor/worker/github.js).
import { config } from '@site/config';
import { commitFiles, readFiles, readFolder } from './github.js';
import { say } from './say.js';
import { nameOf } from '../lib/scheduled.mjs';
import { DRAFTS, due, isWaitingDue, pageOf, publish } from '../lib/versions.mjs';

/** Publishes what is due: a waiting version whose time has come (`publishAt` in its file in src/drafts/, lib/versions.mjs) replaces its
 * page. One commit for all. Gives the names published. */
export async function publishScheduled(env, now = Date.now(), ctx) {
  // Asked of GitHub every hour: a draft saved with a time starts no build (src/drafts/ is not built).
  const waiting = await dueVersions(env, now, ctx);
  if (!waiting.changes.length) return [];
  if (!env.GITHUB_PUBLISH_TOKEN) {
    console.error('Scheduled pages and posts cannot be published: the Worker has no GITHUB_PUBLISH_TOKEN secret.');
    return [];
  }
  const said = waiting.names.map((path) => nameOf(path, (text) => say(config.locale, text)));
  // The older head: if the branch has moved since, the commit is refused and the next hour tries again.
  const message = say(config.locale, 'Publish scheduled: {names}', { names: said.join(', ') });
  await commitFiles(env, waiting.head, message, waiting.changes, ctx);
  console.log(`Published: ${said.join(', ')}`);
  return said;
}

/** The waiting versions whose time has come, as the changes that publish them. Nothing is read beyond the folder when none is due. */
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
  // Each draft's page file is one of two paths (a draft is `<page>.md` or `<page>/<id>.md`): read both and see which is there.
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
