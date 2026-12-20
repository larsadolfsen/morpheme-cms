import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { tagsToClear } from '../lib/storage/cacheTags.mjs';
import { d1Connection } from '../lib/storage/connection.mjs';
import { isPageFilePath, PageFileError, pageFiles } from '../lib/storage/pageFiles.mjs';
import { openStorage } from '../lib/storage/storage.mjs';
import { json } from './not-found.js';
import { access } from './session.js';

const purgeTags = async (ids) => {
  const { cache } = await import('cloudflare:workers');
  await cache.purge({ tags: tagsToClear(ids) });
};

const opened = new WeakMap();

/** The gateway on the site's D1 `CONTENT` binding, opened once for the Worker; nothing when the site has none. */
export function contentGateway(env, onPublished = purgeTags) {
  if (!env.CONTENT) return null;
  if (!opened.has(env.CONTENT)) opened.set(env.CONTENT, gatewayStorage(openStorage(d1Connection(env.CONTENT)), { onPublished }));
  return opened.get(env.CONTENT);
}

const isOid = (value) => typeof value === 'string' && /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(value);

/**
 * `/api/content/*`: the editor's way to the pages and posts that live in the database, as the files it reads. Behind the editor's
 * GitHub session like `/api/github/*`. `head` and `list` say what is there; `save` takes the editor's changes (path, text or null,
 * the id of the file as it was opened) and answers the new id of each, and lists in `git` the paths the database does not hold,
 * which the editor commits to git as before.
 *
 * @param {Request} request @param {Record<string, any>} env @param {{ waitUntil?: Function }} ctx
 * @param {{ mayEdit?: (request: Request) => Promise<{ push?: boolean } | null>, gateway?: ReturnType<typeof gatewayStorage> | null, writer?: { kind: 'account', id: string } }} [options]
 */
export async function handleContent(request, env, ctx, { mayEdit = (r) => access(r), gateway = contentGateway(env), writer } = {}) {
  const route = new URL(request.url).pathname.slice('/api/content/'.length);
  const may = await mayEdit(request);
  if (!may) return json({ error: 'signed out' }, 401);
  if (!may.push) return json({ error: 'forbidden' }, 403);
  if (!gateway) {
    if (route === 'save') {
      const { changes } = await request.json().catch(() => ({}));
      return json({ saved: {}, git: Array.isArray(changes) ? changes.map((c) => c?.path) : [] });
    }
    return json({ token: '', files: [], archived: [], revisions: [], text: null });
  }
  const pages = pageFiles(gateway, writer ? { writer } : undefined);
  try {
    if (route === 'head' && request.method === 'GET') return json({ token: (await pages.list()).token });
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const body = await request.json().catch(() => ({}));
    if (route === 'list') return json({ ...(await pages.list()), archived: await pages.archived() });
    if (route === 'get') return json({ files: Array.isArray(body.paths) ? await pages.get(body.paths.filter(isPageFilePath)) : [] });
    if (route === 'save') return await save(body, pages);
    if (route === 'history') return await history(body, pages);
    return json({ error: 'not found' }, 404);
  } catch (e) {
    if (e instanceof PageFileError) return failure(e);
    throw e;
  }
}

const failure = (e) =>
  e.code === 'conflict' || e.code === 'exists'
    ? json({ conflict: e.code === 'exists' ? 'exists' : 'changed' }, 409)
    : json({ error: e.message }, e.code === 'refused' ? 422 : 502);

async function save({ changes }, pages) {
  const valid =
    Array.isArray(changes) &&
    changes.length > 0 &&
    changes.every(
      (c) => isPageFilePath(c?.path) && (c.content === null || typeof c.content === 'string') && (c.oid === null || isOid(c.oid)),
    );
  if (!valid) return json({ error: 'request' }, 400);
  const saved = {};
  const git = [];
  const ordered = [...changes.filter((c) => c.content === null), ...changes.filter((c) => c.content !== null)];
  for (const change of ordered) {
    const known = await pages.has(change.path);
    if (!known && change.oid !== null) {
      git.push(change.path);
      continue;
    }
    if (!known && change.content === null) {
      git.push(change.path);
      continue;
    }
    try {
      if (change.content === null) await pages.remove({ path: change.path, oid: change.oid });
      else saved[change.path] = (await pages.save({ path: change.path, text: change.content, oid: change.oid })).oid;
    } catch (e) {
      if (e instanceof PageFileError && e.code === 'git') git.push(change.path);
      else throw e;
    }
  }
  return json({ saved, git });
}

async function history({ path, revision }, pages) {
  if (!isPageFilePath(path)) return json({ error: 'request' }, 400);
  if (typeof revision === 'string') return json({ text: await pages.revisionText(path, revision) });
  return json({ revisions: await pages.history(path) });
}

/** Publishes the changes of the database's pages whose time has come, and clears the cache of each. The Worker's scheduled run calls it. @param {Record<string, any>} env */
export async function publishDueContent(env, gateway = contentGateway(env)) {
  if (!gateway) return [];
  const published = await gateway.publishDue({ kind: 'account', id: 'scheduled' });
  if (!published.ok) throw new Error(published.error.message);
  return published.value;
}
