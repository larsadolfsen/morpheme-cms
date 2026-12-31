import { config } from '@site/config';
import { differsOnlyInIds } from '../lib/storage/copiedPages.mjs';
import { pageFilesOf } from '../lib/storage/pageFileIds.mjs';
import { isPageFilePath } from '../lib/storage/pagePaths.mjs';
import { access, forget, noSession, sessionToken } from './session.js';
import { filesOf, fromBase64, GitHubError, toBase64 } from './files.js';
import { json } from './not-found.js';
import { pageRepository } from './pageRepository.js';

const OID = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
const isOid = (s) => typeof s === 'string' && OID.test(s);
const isPath = (s) => typeof s === 'string' && s.length > 0 && s.length <= 1000 && !s.startsWith('/') && !s.split('/').includes('..');

/** @param {GitHubError} e */
export const githubFailure = (e) => json({ error: e.message || undefined, status: e.status }, e.status === 401 ? 401 : 502);

/**
 * `/api/github/*`: the editor's way to the files of the site's repository, for the person signed in, or for the token, files and
 * permissions it is given.
 * @param {Request} request @param {Record<string, any>} env @param {{ waitUntil: Function }} ctx
 * @param {{ token?: string | null, files?: Record<string, any>, may?: { read: boolean, push: boolean } }} [options]
 */
export async function handleGitHub(request, env, ctx, { token = sessionToken(request), files = filesOf(env, token, ctx), may } = {}) {
  const route = new URL(request.url).pathname.slice('/api/github/'.length);
  const method = request.method;
  if (route === 'logout' && method === 'POST') return logout(request, env, ctx);
  if (!token) return json({ error: 'signed out' }, 401);
  try {
    if (route === 'graphql' && method === 'POST') return await question(request, files);
    may ??= await access(request, files.ask);
    if (!may) return json({ error: 'signed out' }, 401);
    if (!may.read) return json({ error: 'forbidden' }, 403);
    if (route === 'head' && method === 'GET') return json(await files.head());
    if (route.startsWith('blob/') && method === 'GET') return await blob(request, route.slice('blob/'.length), files);
    if (method !== 'POST') return json({ error: 'method' }, 405);
    const body = await request.json().catch(() => ({}));
    if (route === 'files') return await listed(body, files);
    if (route === 'trees') return await folders(body, files);
    if (route === 'texts') return await texts(body, files);
    const repository = pageRepository(env, ctx, token, files);
    if (route === 'commit') return await commit(body, files, repository);
    if (route === 'copies') {
      if (!may.push) return json({ error: 'forbidden' }, 403);
      const { original, choices } = body;
      const isAnswer = Array.isArray(choices) && choices.includes(original);
      return json(await repository.settleCopies(isAnswer ? { original, choices } : undefined));
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    if (e instanceof GitHubError) return githubFailure(e);
    throw e;
  } finally {
    await files.finish(route.replace(/\/.*/, ''));
  }
}

async function question(request, files) {
  const body = await request.text();
  let query;
  try {
    ({ query } = JSON.parse(body));
  } catch {}
  if (typeof query !== 'string' || /\b(mutation|subscription)\b/.test(withoutStrings(query))) return json({ error: 'only questions' }, 400);
  const res = await files.question(body);
  return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

const withoutStrings = (query) => query.replace(/"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|#[^\n]*/g, '""');

async function listed({ tree, folders = [], depth = 3, paths = [] }, files) {
  if (
    (tree !== undefined && !isOid(tree)) ||
    !Array.isArray(folders) ||
    !folders.every(isPath) ||
    !Array.isArray(paths) ||
    !paths.every(isPath) ||
    !Number.isInteger(depth) ||
    depth < 1 ||
    depth > 20
  )
    return json({ error: 'request' }, 400);
  const at = tree ? { tree } : await files.head();
  const [lists, entries] = await Promise.all([files.filesIn(at.tree, folders, depth), files.entriesAt(at.tree, paths)]);
  return json({
    ...at,
    folders: lists,
    paths: entries.map((e, i) => e && { path: paths[i], oid: e.oid, binary: e.type !== 'blob' || e.binary === true }),
  });
}

async function folders({ at }, files) {
  if (!Array.isArray(at) || at.length > 200 || !at.every((a) => isOid(a?.root) && (a.path === '' || isPath(a.path))))
    return json({ error: 'request' }, 400);
  const oids = await files.foldersAt(at);
  const trees = await files.treesOf(oids.filter(Boolean));
  return json({
    trees: oids.map((oid) => {
      const entries = oid && trees.get(oid);
      return entries ? { oid, entries: entries.map((e) => ({ name: e.name, oid: e.oid, type: e.type, binary: e.binary === true })) } : null;
    }),
  });
}

async function texts({ oids }, files) {
  if (!Array.isArray(oids) || oids.length > 100 || !oids.every(isOid)) return json({ error: 'request' }, 400);
  const found = await files.texts(oids);
  return json({ texts: Object.fromEntries([...found].filter(([, text]) => text !== undefined)) });
}

async function blob(request, oid, files) {
  const repo = new URL(request.url).searchParams.get('repo')?.split('/');
  if (!isOid(oid) || (repo && (repo.length !== 2 || !repo.every((p) => /^[\w.-]+$/.test(p))))) return json({ error: 'request' }, 400);
  const bytes = await files.bytes(oid, repo ? { owner: repo[0], name: repo[1] } : config.repo);
  if (!bytes) return json({ error: 'not found' }, 404);
  return new Response(bytes, {
    headers: { 'content-type': 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable' },
  });
}

async function commit({ message, changes }, files, repository) {
  if (
    typeof message !== 'string' ||
    !message ||
    !Array.isArray(changes) ||
    !changes.length ||
    !changes.every((c) => isPath(c?.path) && (c.content === null || typeof c.content === 'string') && (c.oid === null || isOid(c.oid)))
  )
    return json({ error: 'request' }, 400);
  await repository.repairCopies();
  const at = await repository.head();
  const now = await files.entriesAt(
    at.tree,
    changes.map((c) => c.path),
  );
  const isMoved = (c, i) => (now[i]?.oid ?? null) !== c.oid;
  const mayBeRepaired = (c, i) => isMoved(c, i) && c.oid && now[i] && isPageFilePath(c.path);
  const texts = await files.texts(changes.flatMap((c, i) => (mayBeRepaired(c, i) ? [c.oid, now[i].oid] : [])));
  const conflict = changes.findIndex(
    (c, i) => isMoved(c, i) && !(mayBeRepaired(c, i) && differsOnlyInIds(texts.get(c.oid), texts.get(now[i].oid))),
  );
  if (conflict >= 0) return json({ conflict: changes[conflict].oid ? 'changed' : 'exists' }, 409);
  const pages = changes.filter((c) => isPageFilePath(c.path)).map((c) => ({ path: c.path, text: c.content && textOf(c.content) }));
  const written = await pageFilesOf(pages, repository);
  const contents = new Map(written.map(({ path, text }) => [path, text && toBase64(new TextEncoder().encode(text))]));
  return json(
    await files.save(
      at,
      message,
      changes.map(({ path, content }) => ({ path, contents: contents.get(path) ?? content })),
    ),
  );
}

const textOf = (content) => new TextDecoder().decode(fromBase64(content));

async function logout(request, env, ctx) {
  const token = sessionToken(request);
  if (token) {
    await forget(token);
    if (env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET)
      ctx.waitUntil(
        fetch(`https://api.github.com/applications/${env.GITHUB_CLIENT_ID}/token`, {
          method: 'DELETE',
          headers: {
            authorization: `Basic ${btoa(`${env.GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`)}`,
            accept: 'application/vnd.github+json',
            'user-agent': `${config.repo.name}-worker`,
          },
          body: JSON.stringify({ access_token: token }),
        }).catch(() => {}),
      );
  }
  return new Response(null, { status: 204, headers: { 'set-cookie': noSession(), 'cache-control': 'no-store' } });
}
