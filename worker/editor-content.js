import { config } from '@site/config';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { tagsToClear } from '../lib/storage/cacheTags.mjs';
import { purges } from '../lib/storage/purges.mjs';
import { d1Connection } from '../lib/storage/connection.mjs';
import { githubProvider } from '../lib/storage/githubProvider.mjs';
import { isPageFilePath, PageFileError, pageFiles } from '../lib/storage/pageFiles.mjs';
import { withFallback } from '../lib/storage/providers.mjs';
import { openStorage } from '../lib/storage/storage.mjs';
import { json } from './not-found.js';
import { pageRepository } from './pageRepository.js';
import { access, sessionToken } from './session.js';

const purgeOnHost = async (tags) => {
  const { cache } = await import('cloudflare:workers');
  return cache.purge({ tags });
};

const opened = new WeakMap();

const openedOn = (env, onPublished) => {
  if (!opened.has(env.CONTENT)) {
    const connection = d1Connection(env.CONTENT);
    const storage = openStorage(connection);
    const queue = purges(connection, purgeOnHost);
    opened.set(env.CONTENT, {
      storage,
      queue,
      gateway: gatewayStorage(storage, { onPublished: onPublished ?? ((ids) => queue.clear(tagsToClear(ids))) }),
    });
  }
  return opened.get(env.CONTENT);
};

/** The gateway on the site's D1 `CONTENT` binding, opened once for the Worker; nothing when the site has none. */
export function contentGateway(env, onPublished) {
  return env.CONTENT ? openedOn(env, onPublished).gateway : null;
}

/**
 * Creates what is missing of the site's database, the tables and the fixed rows, once for a running Worker. The scheduled run and a
 * save call it, never a visitor's request.
 * @param {Record<string, any>} env
 */
export async function setUpContent(env) {
  if (!env.CONTENT || config.storage?.content === 'github') return;
  const database = openedOn(env);
  database.setUp ??= database.storage.setup().catch((error) => {
    database.setUp = undefined;
    throw error;
  });
  await database.setUp;
}

/**
 * The storage router of a request: the database with the GitHub provider as its fallback, or the GitHub provider alone when the
 * site names it (`storage.content`) or has no database. GitHub is the editor's own session, so a request without one (the demo) has
 * no GitHub provider, and nothing when the site names no fallback.
 */
function routerOf(request, env, ctx) {
  const token = sessionToken(request);
  if (!token) return null;
  const github = githubProvider(pageRepository(env, ctx, token));
  if (config.storage?.content === 'github' || !env.CONTENT) return github;
  return config.storage?.fallback === 'github' ? withFallback(openedOn(env).storage, github) : null;
}

const isOid = (value) => typeof value === 'string' && /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(value);

/**
 * `/api/content/*`: the editor's way to the pages and posts, as the files it reads. Behind the editor's GitHub session like
 * `/api/github/*`. `head` and `list` say what is there; `save` takes the editor's changes (path, text or null, the id of the file as it
 * was opened) and answers the new id of each. A file the database holds, or a new page it can hold, is saved in the database; every
 * other page file goes to the GitHub provider through the storage router, as the Markdown the editor sent, in one commit. Until the
 * 0.21 page editor works on documents the editor sends the page's Markdown. Without a GitHub session (the demo) or a fallback, `git`
 * lists the paths that no provider took, which the editor commits as before.
 *
 * @param {Request} request @param {Record<string, any>} env @param {{ waitUntil?: Function }} ctx
 * @param {{ mayEdit?: (request: Request) => Promise<{ push?: boolean } | null>, gateway?: ReturnType<typeof gatewayStorage> | null, router?: { saveText: Function } | null, writer?: { kind: 'account', id: string } }} [options]
 */
export async function handleContent(
  request,
  env,
  ctx,
  { mayEdit = (r) => access(r), gateway = contentGateway(env), router = routerOf(request, env, ctx), writer } = {},
) {
  const route = new URL(request.url).pathname.slice('/api/content/'.length);
  const may = await mayEdit(request);
  if (!may) return json({ error: 'signed out' }, 401);
  if (!may.push) return json({ error: 'forbidden' }, 403);
  if (route === 'save') await setUpContent(env);
  if (!gateway) {
    if (route === 'save') return await save(await request.json().catch(() => ({})), null, router);
    return json({ token: '', files: [], archived: [], revisions: [], text: null });
  }
  const pages = pageFiles(gateway, writer ? { writer } : undefined);
  try {
    if (route === 'head' && request.method === 'GET') return json({ token: (await pages.list()).token });
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const body = await request.json().catch(() => ({}));
    if (route === 'list') return json({ ...(await pages.list()), archived: await pages.archived() });
    if (route === 'get') return json({ files: Array.isArray(body.paths) ? await pages.get(body.paths.filter(isPageFilePath)) : [] });
    if (route === 'save') return await save(body, pages, router);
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

async function save({ changes, message }, pages, router) {
  const valid =
    Array.isArray(changes) &&
    changes.length > 0 &&
    changes.every(
      (c) => isPageFilePath(c?.path) && (c.content === null || typeof c.content === 'string') && (c.oid === null || isOid(c.oid)),
    );
  if (!valid || (message !== undefined && typeof message !== 'string')) return json({ error: 'request' }, 400);
  const saved = {};
  const files = [];
  let commit = '';
  const ordered = [...changes.filter((c) => c.content === null), ...changes.filter((c) => c.content !== null)];
  try {
    for (const change of ordered) {
      const known = pages ? await pages.has(change.path) : false;
      if (!known && (!pages || change.oid !== null || change.content === null)) {
        files.push(change);
        continue;
      }
      try {
        if (change.content === null) await pages.remove({ path: change.path, oid: change.oid });
        else saved[change.path] = (await pages.save({ path: change.path, text: change.content, oid: change.oid })).oid;
      } catch (e) {
        if (e instanceof PageFileError && e.code === 'git') files.push(change);
        else throw e;
      }
    }
  } catch (e) {
    if (e instanceof PageFileError) return failure(e);
    throw e;
  }
  if (files.length && !router) return json({ saved, git: files.map((c) => c.path) });
  if (files.length) {
    const answer = await router.saveText(
      message?.trim() || `Save ${files.length === 1 ? files[0].path : `${files.length} page files`}`,
      files.map(({ path, content, oid }) => ({ path, text: content, oid })),
    );
    if (answer.conflicts) return json({ conflict: answer.conflicts[0].code }, 409);
    Object.assign(saved, answer.saved);
    commit = answer.commit;
  }
  return json({ saved, git: [], commit });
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

/** @param {Record<string, any>} env */
export async function retryPurges(env) {
  return env.CONTENT ? openedOn(env).queue.retry() : 0;
}
