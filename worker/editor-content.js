import bundledColors from '@data/colors.json';
import bundledFooter from '@data/footer.json';
import { config } from '@site/config';
import { colorRoles } from '../defaults/colors';
import { colorProblems, declarations, MODES, withMaterialNames } from '../lib/colors';
import { completeColors, dynamicColors, dynamicProblems } from '../lib/dynamic-colors';
import { gatewayDeploy } from '../lib/gateway/deploy.mjs';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { colorFile } from '../lib/storage/colorFiles.mjs';
import { footerFile } from '../lib/storage/footerFile.mjs';
import { headerList } from '../lib/storage/headerList.mjs';
import { menuList } from '../lib/storage/menuList.mjs';
import { d1Connection } from '../lib/storage/connection.mjs';
import { githubProvider } from '../lib/storage/githubProvider.mjs';
import { FOOTER } from '../lib/storage/pagePaths.mjs';
import { isPageFilePath, PageFileError, pageFiles } from '../lib/storage/pageFiles.mjs';
import { withFallback } from '../lib/storage/providers.mjs';
import { openStorage } from '../lib/storage/storage.mjs';
import { json } from './not-found.js';
import { pageRepository } from './pageRepository.js';
import { access, sessionToken } from './session.js';

const opened = new WeakMap();

/** The `CONTENT` binding, unless the site keeps its content in GitHub. @param {Record<string, any>} env */
const databaseOf = (env) => (config.storage?.content === 'github' ? undefined : env.CONTENT);

const openedOn = (env, onLiveChange) => {
  if (!opened.has(env.CONTENT)) {
    const connection = d1Connection(env.CONTENT);
    const storage = openStorage(connection);
    const deploy = gatewayDeploy(config.deploy, { connection, storage });
    const update = async (ids) => {
      const answer = await deploy.update(ids);
      if (!answer.ok) throw new Error(answer.error.message);
    };
    opened.set(env.CONTENT, { storage, deploy, gateway: gatewayStorage(storage, { onLiveChange: onLiveChange ?? update }) });
  }
  return opened.get(env.CONTENT);
};

/** The gateway on the site's D1 `CONTENT` binding, opened once for the Worker; nothing when the site has none or keeps its
 * content in GitHub. */
export function contentGateway(env, onLiveChange) {
  return databaseOf(env) ? openedOn(env, onLiveChange).gateway : null;
}

/** Colors a `ColorScheme` can hold, from the colors file or its text: every role, at standard contrast. `null` when they are not. */
function schemeColors(file) {
  try {
    const parsed = typeof file === 'string' ? JSON.parse(file) : file;
    const colors = completeColors(withMaterialNames(parsed), colorRoles);
    if (colorProblems(colors, Object.keys(colorRoles)).length) return null;
    for (const mode of MODES) declarations(colors[mode]);
    const { dynamic } = colors;
    if (dynamic === undefined) return colors;
    if (dynamicProblems(dynamic).length) return null;
    if (dynamic.contrast === 'standard') return colors;
    return { ...colors, ...dynamicColors({ ...dynamic, contrast: 'standard' }, colorRoles) };
  } catch {
    return null;
  }
}

const footerOf = (file) => {
  try {
    const parsed = typeof file === 'string' ? JSON.parse(file) : file;
    return typeof parsed?.text === 'string' ? parsed : null;
  } catch {
    return null;
  }
};

/** The globals the database holds, by the path of the file the editor knows each as. */
const GLOBALS = {
  [config.colors]: {
    file: colorFile,
    bundled: bundledColors,
    parse: schemeColors,
    incomplete: 'These colors are not complete, so they were not saved.',
  },
  [FOOTER]: { file: footerFile, bundled: bundledFooter, parse: footerOf, incomplete: 'This footer is not complete, so it was not saved.' },
};

const LISTS = { WPHeader: headerList, SiteNavigationElement: menuList };

/** @param {Record<string, any>} env */
export async function setUpContent(env) {
  if (!databaseOf(env)) return;
  const database = openedOn(env);
  database.setUp ??= fillDatabase(database).catch((error) => {
    database.setUp = undefined;
    throw error;
  });
  await database.setUp;
}

async function fillDatabase({ storage, gateway }) {
  await storage.setup();
  for (const { file, parse, bundled } of Object.values(GLOBALS)) {
    const value = parse(bundled);
    if (value) await file(gateway).fill(value);
  }
}

/**
 * The storage router of a request: the database with the GitHub provider as its fallback, or the GitHub provider alone when the
 * site names it (`storage.content`) or has no database. GitHub is the editor's own session, so a request without one (the demo) has
 * no GitHub provider, and nothing when the site names no fallback.
 */
function routerOf(request, env, ctx) {
  const token = sessionToken(request);
  if (!token) return null;
  const github = githubProvider(pageRepository(env, ctx, token), { colors: config.colors });
  if (!databaseOf(env)) return github;
  return config.storage?.fallback === 'github' ? withFallback(openedOn(env).storage, github) : null;
}

const isOid = (value) => typeof value === 'string' && /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(value);

/**
 * `/api/content/*`: the editor's way to the pages, posts and globals, as the files it reads. Behind the editor's GitHub session like
 * `/api/github/*`. `head` and `list` say what is there; `save` takes the editor's changes (path, text or null, the id of the file as it
 * was opened) and answers the new id of each. A file the database holds, or a new page it can hold, is saved in the database; every
 * other page file goes to the GitHub provider through the storage router, as the Markdown the editor sent, in one commit. Until the
 * 0.21 page editor works on documents the editor sends the page's Markdown. Without a GitHub session (the demo) or a fallback, `git`
 * lists the paths that no provider took, which the editor commits as before. The colors and the footer are the database's on a
 * site with one, and in `git` on a GitHub site. `documents` lists a type of `LISTS` and runs one of its actions; it answers
 * nothing about a GitHub site, which keeps them in files.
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
  await setUpContent(env);
  if (!gateway) {
    if (route === 'save') return await save(await request.json().catch(() => ({})), null, router, {});
    return json({ token: '', files: [], archived: [], revisions: [], text: null });
  }
  const options = writer ? { writer } : undefined;
  const pages = pageFiles(gateway, options);
  const globals = Object.fromEntries(Object.entries(GLOBALS).map(([path, { file }]) => [path, file(gateway, options)]));
  const globalsHeld = async (paths = Object.keys(globals)) => {
    const read = paths.filter((path) => Object.hasOwn(globals, path));
    const files = await Promise.all(
      read.map(async (path) => {
        const held = await globals[path].read();
        return held && { path, ...held };
      }),
    );
    return files.filter(Boolean);
  };
  const listed = async () => {
    const [{ files, token }, held] = await Promise.all([pages.list(), globalsHeld()]);
    return { files: [...files, ...held], token: [token, ...held.map((file) => file.at)].join('-') };
  };
  try {
    if (route === 'head' && request.method === 'GET') return json({ token: (await listed()).token });
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const body = await request.json().catch(() => ({}));
    if (route === 'list') return json({ ...(await listed()), archived: await pages.archived() });
    if (route === 'get') {
      const paths = Array.isArray(body.paths) ? body.paths : [];
      const pagePaths = paths.filter(isPageFilePath);
      const [files, held] = await Promise.all([pagePaths.length ? pages.get(pagePaths) : [], globalsHeld(paths)]);
      return json({ files: [...files, ...held] });
    }
    if (route === 'save') return await save(body, pages, router, globals);
    if (route === 'history') return await history(body, pages);
    if (route === 'documents') return config.storage?.content === 'github' ? json({}) : await documents(body, gateway, options);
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

async function save({ changes, message }, pages, router, globals) {
  const valid =
    Array.isArray(changes) &&
    changes.length > 0 &&
    changes.every(
      (c) =>
        (Object.hasOwn(GLOBALS, c?.path) || isPageFilePath(c?.path)) &&
        (c.content === null || typeof c.content === 'string') &&
        (c.oid === null || isOid(c.oid)),
    );
  if (!valid || (message !== undefined && typeof message !== 'string')) return json({ error: 'request' }, 400);
  const saved = {};
  const files = [];
  const inGit = [];
  let commit = '';
  const ordered = [...changes.filter((c) => c.content === null), ...changes.filter((c) => c.content !== null)];
  try {
    for (const change of ordered) {
      const global = GLOBALS[change.path];
      if (global) {
        if (!Object.hasOwn(globals, change.path)) {
          inGit.push(change.path);
          continue;
        }
        const value = global.parse(change.content);
        if (!value) throw new PageFileError('refused', global.incomplete);
        try {
          saved[change.path] = await globals[change.path].save(value, change.oid);
        } catch (e) {
          if (e instanceof PageFileError && e.code === 'git') files.push(change);
          else throw e;
        }
        continue;
      }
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
  if (files.length && !router) return json({ saved, git: [...inGit, ...files.map((c) => c.path)] });
  if (files.length) {
    const answer = await router.saveText(
      message?.trim() || `Save ${files.length === 1 ? files[0].path : `${files.length} page files`}`,
      files.map(({ path, content, oid }) => ({ path, text: content, oid })),
    );
    if (answer.conflicts) return json({ conflict: answer.conflicts[0].code }, 409);
    Object.assign(saved, answer.saved);
    commit = answer.commit;
  }
  return json({ saved, git: inGit, commit });
}

async function documents({ type, action, ...input }, gateway, options) {
  const list = Object.hasOwn(LISTS, type) ? LISTS[type](gateway, options) : null;
  if (!list || !Object.hasOwn(list, action)) return json({ error: 'request' }, 400);
  return json(await list[action](input));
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
  return databaseOf(env) ? openedOn(env).deploy.retry() : 0;
}
