import { config } from '@site/config';
import {
  autosaveKey,
  byteLength,
  isAutosavePath,
  isListDraftPath,
  isPagePath,
  MAX_BYTES,
  parseKey,
  PREFIX,
  sweepAction,
} from '../lib/autosave.mjs';
import { candidatePaths } from '../lib/entryNames.mjs';
import { pageFiles } from '../lib/storage/pageFiles.mjs';
import { batched } from '../lib/storage/githubProvider.mjs';
import { draftPage, draftPath, isDraftPage, isVersionId, published, saveDraft, setLine, WAITING } from '../lib/versions.mjs';
import { contentGateway } from './editor-content.js';
import { pageFilesOf } from '../lib/storage/pageFileIds.mjs';
import { filesOf } from './files.js';
import { commitFiles, readFiles } from './github.js';
import { pageRepository } from './pageRepository.js';
import { json } from './not-found.js';
import { say } from './say.js';
import { access } from './session.js';

const SITE = `${config.repo.owner}/${config.repo.name}`;
const decoder = new TextDecoder();

export async function handleAutosave(request, env, ctx) {
  const may = await access(request);
  if (!may) return json({ error: 'signed out' }, 401);
  if (!may.push) return json({ error: 'forbidden' }, 403);
  if (!env.FILES) return json({ error: 'off' }, 409);
  const url = new URL(request.url);
  const flush = url.pathname.replace(/\/$/, '') === '/api/autosave/flush';
  try {
    if (flush) return request.method === 'POST' ? await flushAnswer(request, env, ctx, may) : json({ error: 'method' }, 405);
    if (request.method === 'GET') return url.searchParams.has('path') ? await getAnswer(url, env) : await listAnswer(env);
    if (request.method === 'PUT') return await putAnswer(request, env, may.login);
    if (request.method === 'DELETE') return await deleteAnswer(url, env);
    return json({ error: 'method' }, 405);
  } catch (e) {
    console.error(`Autosave failed: ${e.message}`);
    return json({ error: 'failed' }, 502);
  }
}

const idOf = (value) => (value === undefined || value === null || value === '' ? WAITING : value);
const keyOf = (path, id) => (isAutosavePath(path) && isVersionId(id) ? autosaveKey(SITE, path, id) : null);

function makeOf(value) {
  const create = value?.create === true;
  const to = typeof value?.to === 'string' && isPagePath(value.to) ? value.to : '';
  return { ...(create ? { create } : {}), ...(to ? { to } : {}) };
}

async function readValue(env, key) {
  const object = await env.FILES.get(key);
  if (!object) return null;
  try {
    const value = JSON.parse(decoder.decode(await object.arrayBuffer()));
    return typeof value?.text === 'string' && typeof value.savedAt === 'number' ? { ...value, ...makeOf(value) } : null;
  } catch {
    return null;
  }
}

async function getAnswer(url, env) {
  const key = keyOf(url.searchParams.get('path'), idOf(url.searchParams.get('id')));
  if (!key) return json({ error: 'path' }, 400);
  const value = await readValue(env, key);
  return value ? json(value) : json({ error: 'not found' }, 404);
}

async function listAnswer(env) {
  const drafts = [];
  let cursor;
  do {
    const page = await env.FILES.list({ prefix: `${SITE}/${PREFIX}/`, cursor });
    for (const object of page.objects) {
      const at = parseKey(SITE, object.key);
      if (at) drafts.push({ ...at, savedAt: object.uploaded?.getTime?.() ?? 0, size: object.size ?? 0 });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return json({ drafts });
}

async function putAnswer(request, env, savedBy) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES * 2) return json({ error: 'too big' }, 413);
  const body = await request.json().catch(() => ({}));
  const id = idOf(body.id);
  const key = keyOf(body.path, id);
  if (!key || typeof body.text !== 'string') return json({ error: 'body' }, 400);
  if (byteLength(body.text) > MAX_BYTES) return json({ error: 'too big' }, 413);
  const savedAt = Date.now();
  await env.FILES.put(key, JSON.stringify({ text: body.text, savedAt, savedBy, ...makeOf(body) }));
  return json({ savedAt });
}

async function deleteAnswer(url, env) {
  const key = keyOf(url.searchParams.get('path'), idOf(url.searchParams.get('id')));
  if (!key) return json({ error: 'path' }, 400);
  await env.FILES.delete(key);
  return json({ ok: true });
}

async function flushAnswer(request, env, ctx, { token, login }) {
  const body = await request.json().catch(() => ({}));
  const id = idOf(body.id);
  const key = keyOf(body.path, id);
  if (!key || isListDraftPath(body.path)) return json({ error: 'path' }, 400);
  if (body.text !== undefined && typeof body.text !== 'string') return json({ error: 'body' }, 400);
  if (body.text !== undefined && byteLength(body.text) > MAX_BYTES) return json({ error: 'too big' }, 413);
  const stored = await readValue(env, key);
  const text = body.text ?? stored?.text;
  if (text === undefined) return json({ error: 'not found' }, 404);
  const pages = contentPages(env, body.text === undefined ? stored.savedBy : login);
  const result = await flushText(env, ctx, body.path, id, text, token, makeOf({ ...stored, ...body }), pages);
  if (result.result === 'moved') return json({ error: 'moved' }, 409);
  await env.FILES.delete(key);
  if (result.result === 'page') return json({ error: 'page' }, 404);
  return json({ committed: result.result === 'committed', path: result.path });
}

const contentPages = (env, savedBy) => {
  const gateway = contentGateway(env);
  return gateway ? pageFiles(gateway, { writer: { kind: 'account', id: savedBy ?? 'autosave' } }) : null;
};

async function saveToDatabase(pages, path, change) {
  try {
    await pages.save(change);
  } catch (e) {
    if (e.name !== 'PageFileError') throw e;
    console.error(`Autosave could not be saved to the database: ${e.message}`);
    return { result: 'moved', path };
  }
  return { result: 'committed', path };
}

async function flushToDatabase(pages, path, id, typed) {
  const text = setLine(typed, 'publishAt', null);
  if (!(await pages.has(path))) return null;
  const [live] = await pages.get([path]);
  if (!live) return { result: 'page', path };
  if (id !== WAITING) return { result: 'moved', path };
  const save = (file, body, oid) => saveToDatabase(pages, path, { path: file, text: body, oid });
  if (!live.published && isDraftPage(live.text)) {
    if (live.text === draftPage(text)) return { result: 'same', path };
    return live.times.publishTime ? { result: 'moved', path } : save(path, draftPage(text), live.oid);
  }
  if (live.text === text) return { result: 'same', path };
  if (!live.published) return { result: 'moved', path };
  const [waiting] = await pages.get([draftPath(path)]);
  if (waiting?.text === text) return { result: 'same', path };
  return live.times.publishTime ? { result: 'moved', path } : save(draftPath(path), text, waiting?.oid ?? null);
}

export async function flushText(
  env,
  ctx,
  path,
  id,
  text,
  token,
  { create = false, to = '' } = {},
  pages = contentPages(env),
  files = filesOf(env, token, ctx),
  repairCopies = repairOnce(env, ctx, files),
) {
  if (pages && !create) {
    const done = await flushToDatabase(pages, path, id, text);
    if (done) return done;
  }
  const wanted = create || (to && to !== path) ? to : '';
  if (create && !wanted) return { result: 'page', path };
  const names = wanted ? candidatePaths(wanted) : [];
  const paths = [path, draftPath(path, id), ...names];
  await repairCopies();
  const read = await readFiles(env, paths, ctx, token, files);
  const texts = new Map(paths.map((each, i) => [each, read.texts[i]]));
  const repository = batched(pageRepository(env, ctx, token, files));
  const written = (changes) => pageFilesOf(changes, repository);
  const [page, draft] = read.texts;
  const name = (p) => p.replace(/^src\/content\//, '');
  const commit = async (edits, file) => {
    const changes = await written(edits);
    if (changes.every((change) => change.text === texts.get(change.path))) return { result: 'same', path: file };
    try {
      await commitFiles(env, read.head, say(config.locale, 'Draft: {name}', { name: name(file) }), changes, ctx, token, undefined, files);
    } catch (e) {
      console.error(`Autosave could not be saved to git: ${e.message}`);
      return { result: 'moved', path: file };
    }
    return { result: 'committed', path: file };
  };
  if (create) {
    if (page !== undefined) return { result: 'page', path };
    const body = draftPage(text);
    const held = new Map(((await pages?.get(names)) ?? []).map((file) => [file.path, file.text]));
    for (const each of names) {
      const there = held.get(each) ?? texts.get(each);
      const same = held.has(each)
        ? there === body
        : typeof there === 'string' && (await written([{ path: each, text: body }]))[0].text === there;
      if (same) return { result: 'same', path: each };
    }
    for (const free of names.filter((each) => (held.get(each) ?? texts.get(each)) === undefined)) {
      if (!(await pages?.has(free))) return commit([{ path: free, text: body }], free);
      const made = await saveToDatabase(pages, free, { path: free, text: body, oid: null });
      if (made.result === 'committed') return made;
    }
    return { result: 'moved', path };
  }
  if (typeof page !== 'string') return { result: 'page', path };
  if (published(page) || typeof draft === 'string' || !isDraftPage(page)) {
    return commit(saveDraft({ path, text: page, drafts: typeof draft === 'string' ? { [id]: draft } : {} }, text, id), path);
  }
  const body = draftPage(text);
  const free = names.find((each) => texts.get(each) === undefined);
  if (free && free !== path && !(await pages?.has(free)))
    return commit(
      [
        { path: free, text: body },
        { path, text: null },
      ],
      free,
    );
  return commit([{ path, text: body }], path);
}

/** The repair of copied pages, for everything one run does. @param {Record<string, any>} env @param {{ waitUntil?: Function }} [ctx] @param {ReturnType<typeof filesOf>} [files] */
export const repairOnce = (env, ctx, files) => {
  let repaired;
  return () => (repaired ??= pageRepository(env, ctx, undefined, files).repairCopies());
};

export async function sweepAutosaves(
  env,
  now = Date.now(),
  ctx,
  files = filesOf(env, env.GITHUB_PUBLISH_TOKEN, ctx),
  repairCopies = repairOnce(env, ctx, files),
) {
  const done = { flushed: 0, deleted: 0 };
  if (!env.FILES) return done;
  const prefix = `${SITE}/${PREFIX}/`;
  let cursor;
  do {
    const page = await env.FILES.list({ prefix, cursor });
    for (const object of page.objects) {
      const at = parseKey(SITE, object.key);
      const value = at ? await readValue(env, object.key) : null;
      if (!at || !value) {
        if (at && sweepAction(object.uploaded?.getTime?.() ?? now, now, false) === 'delete') {
          await env.FILES.delete(object.key);
          done.deleted++;
        }
        continue;
      }
      const action = sweepAction(value.savedAt, now, !!env.GITHUB_PUBLISH_TOKEN && !isListDraftPath(at.path));
      if (action === 'keep') continue;
      const result =
        action === 'flush'
          ? (
              await flushText(
                env,
                ctx,
                at.path,
                at.id,
                value.text,
                env.GITHUB_PUBLISH_TOKEN,
                makeOf(value),
                contentPages(env, value.savedBy),
                files,
                repairCopies,
              )
            ).result
          : 'none';
      if (result === 'committed' || result === 'same' || result === 'page') {
        await env.FILES.delete(object.key);
        if (result !== 'page') done.flushed++;
        continue;
      }
      if (sweepAction(value.savedAt, now, false) === 'delete') {
        await env.FILES.delete(object.key);
        done.deleted++;
      }
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  if (done.flushed || done.deleted) console.log(`Autosaves: ${done.flushed} saved to git, ${done.deleted} deleted`);
  return done;
}
