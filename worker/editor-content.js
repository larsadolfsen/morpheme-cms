import bundledColors from '@data/colors.json';
import bundledFooter from '@data/footer.json';
import bundledMenu from '@data/menus/menu.json';
import { config } from '@site/config';
import { colorRoles } from '../defaults/colors';
import { colorProblems, declarations, MODES, withMaterialNames } from '../lib/colors';
import { completeColors, dynamicColors, dynamicProblems } from '../lib/dynamic-colors';
import { gatewayDeploy } from '../lib/gateway/deploy.mjs';
import { gatewayFailures } from '../lib/gateway/failures.mjs';
import { gatewayMedia, removesFiles, TOO_LARGE } from '../lib/gateway/media.mjs';
import { gatewaySchedule } from '../lib/gateway/schedule.mjs';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { gatewayTasks } from '../lib/gateway/tasks.mjs';
import { FILE_MAX_BYTES } from '../lib/mediaFile.mjs';
import { colorFile } from '../lib/storage/colorFiles.mjs';
import { COOKIE_LIST, cookieListDocument } from '../lib/storage/cookieList.mjs';
import { cookieListFiles } from '../lib/storage/cookieListFiles.mjs';
import { footerFile } from '../lib/storage/footerFile.mjs';
import { headerList } from '../lib/storage/headerList.mjs';
import { mediaFiles } from '../lib/storage/mediaFiles.mjs';
import { lookupBy } from '../lib/storage/liveLoader.mjs';
import { menuList } from '../lib/storage/menuList.mjs';
import { pageList } from '../lib/storage/pageList.mjs';
import { promotionList } from '../lib/storage/promotionList.mjs';
import { connectionTo } from '../lib/storage/connection.mjs';
import { batched, githubProvider } from '../lib/storage/githubProvider.mjs';
import { FOOTER, isJsonIn, isUploadPath, PAGES, POSTS } from '../lib/storage/pagePaths.mjs';
import { WRITER as EDITOR, isPageFilePath, isUpload, must, PageFileError, pageFiles } from '../lib/storage/pageFiles.mjs';
import { withFallback } from '../lib/storage/providers.mjs';
import { openStorage, PAGE_TASKS, usedIdsIn } from '../lib/storage/storage.mjs';
import { saveAndPublish, WRITER } from '../lib/storage/transfer.mjs';
import { pageOf, published } from '../lib/versions.mjs';
import { githubFailure } from './editor-github.js';
import { GitHubError } from './files.js';
import { cookieFiles } from './cookie-files.js';
import { mediaFilesOf } from './media.js';
import { MOVED_PREFIXES } from './movedAddresses.js';
import { json } from './not-found.js';
import { APP_SAVE, pageRepository } from './pageRepository.js';
import { access, sessionToken } from './session.js';

const SHOWN = typeof __CHANGE_SHOWN__ === 'undefined' ? undefined : __CHANGE_SHOWN__;

const opened = new WeakMap();
const OWN_FOLDERS = ['/api/', '/blog/tags/', '/editor/', '/oauth/', ...MOVED_PREFIXES.map(([old]) => old)];

/** The `CONTENT` binding, unless the site keeps its content in GitHub. @param {Record<string, any>} env */
const databaseOf = (env) => (config.storage?.content === 'github' ? undefined : env.CONTENT);

/**
 * Where a use of an uploaded file is looked for: the database, and the repository of a site that keeps pages there too.
 * @param {Record<string, any>} env @param {ReturnType<typeof openStorage>} storage
 */
export const mediaUses = (env, storage, fallback = config.storage?.fallback) => ({
  async versions(needles) {
    if (fallback !== 'github') return storage.versions(needles);
    if (!env.SITE_FILES && !env.GITHUB_PUBLISH_TOKEN)
      throw new PageFileError(
        'refused',
        'A file is deleted only when the Worker has the GITHUB_PUBLISH_TOKEN secret, to check the files of the repository.',
      );
    return withFallback(storage, githubProvider(pageRepository(env, undefined), { colors: config.colors })).versions(needles);
  },
});

const promotionBlock = async (promotion) => (await import('../src/standard/promotionBlock')).promotionBlock(promotion);

const withTimes = (storage, host) => ({
  ...gatewayStorage(storage, { promotionBlock, ...host }),
  schedule: gatewaySchedule(storage, { promotionBlock }),
});

/** The gateway for one request, which adds the warnings of its answers to `warnings`. */
const noting = (gateway, warnings) => {
  const noted =
    (run) =>
    async (...args) => {
      const answer = await run(...args);
      warnings.push(...(answer?.warnings ?? []));
      return answer;
    };
  return Object.fromEntries(Object.entries(gateway).map(([name, part]) => [name, typeof part === 'function' ? noted(part) : part]));
};

const openedOn = (env, onLiveChange) => {
  if (!opened.has(env.CONTENT)) {
    const connection = connectionTo(env.CONTENT);
    const storage = openStorage(connection);
    const files = mediaFilesOf(env);
    const deploy = gatewayDeploy(config.deploy, { connection, storage, local: !!env.SITE_FILES, hook: env.DEPLOY_HOOK_URL, shown: SHOWN });
    const update = async (ids) => {
      const answer = await deploy.update(ids);
      if (!answer.ok) throw new Error(answer.error.message);
    };
    const host = {
      onLiveChange: onLiveChange ?? update,
      onDelete: files ? removesFiles(files, mediaUses(env, storage)) : undefined,
    };
    opened.set(env.CONTENT, {
      storage,
      deploy,
      host,
      tasks: gatewayTasks(connection),
      failures: gatewayFailures(connection),
      gateway: withTimes(storage, host),
    });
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

const ROUTED = ['WebPage', 'WebPageElement'];
const LISTS = { WPHeader: headerList, SiteNavigationElement: menuList, WebPage: pageList, WebPageElement: promotionList };

const isCookiePath = (path) => isJsonIn(path, config.cookieList);
const isMediaPath = (path) => isUploadPath(path) || isJsonIn(path, config.fileRecords);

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
  const [menu] = bundledMenu['@graph'];
  const lists = { [menu['@id']]: () => bundledMenu['@graph'], [COOKIE_LIST]: () => [cookieListDocument(cookieFiles())] };
  for (const [id, documents] of Object.entries(lists)) {
    const found = await gateway.get(WRITER, { id });
    if (!found.ok) throw new Error(found.error.message);
    if (!found.value) await saveAndPublish(gateway, documents());
  }
}

function repositoryOf(request, env, ctx) {
  const token = sessionToken(request);
  return token ? pageRepository(env, ctx, token) : null;
}

/**
 * The storage router of a request: the database with the GitHub provider as its fallback, or the GitHub provider alone when the
 * site names it (`storage.content`) or has no database. Without a repository there is no GitHub provider, and nothing when the
 * site names no fallback.
 */
function routerOf(env, repository) {
  if (!repository) return null;
  const github = githubProvider(repository, {
    colors: config.colors,
    redirects: [config.redirects, config.siteRedirects.map, config.siteRedirects.rules],
    reserved: [...config.reserved, '/blog/'],
    folders: OWN_FOLDERS,
  });
  if (!databaseOf(env)) return github;
  return config.storage?.fallback === 'github' ? withFallback(openedOn(env).storage, github) : null;
}

function unsavableOn(env, repository) {
  if (repository) return undefined;
  if (!databaseOf(env)) return 'Without a database an app saves to the repository, so the Worker needs the GITHUB_PUBLISH_TOKEN secret.';
  if (config.storage?.fallback === 'github')
    return 'An app saves only when the Worker has the GITHUB_PUBLISH_TOKEN secret, to check the files of the repository.';
  return undefined;
}

/**
 * @param {Record<string, any>} env @param {{ waitUntil?: Function }} ctx
 * @param {import('../lib/gateway/storage.mjs').Reader} reader
 * @param {string} app the app's folder name, for the commit and the log
 * @returns {import('../lib/gateway/api.mjs').AppStorage}
 */
export function appStorage(env, ctx, reader, app) {
  const open = () => (env.GITHUB_PUBLISH_TOKEN ? batched(pageRepository(env, ctx)) : null);
  let reading;
  return async (operation, ...args) => {
    const saving = operation === 'save';
    const repository = saving ? open() : (reading ??= open());
    const router = routerOf(env, repository);
    if (saving && router && reader.permissions?.some(({ operations }) => operations.includes('save'))) await repository.repairCopies();
    const storage = router ?? (databaseOf(env) ? openedOn(env).storage : null);
    if (!storage && !saving) {
      const message = 'The Worker has no database, and no GITHUB_PUBLISH_TOKEN secret to read the repository with.';
      return { ok: false, error: { code: 'failed', message } };
    }
    const answer = await gatewayStorage(storage, { promotionBlock, unsavable: unsavableOn(env, repository) })[operation](reader, ...args);
    if (!saving || !repository || !answer.ok) return answer;
    reading = undefined;
    try {
      await repository.flush(`${APP_SAVE}${app}`);
      return answer;
    } catch (error) {
      console.error(JSON.stringify({ app, operation: 'save', result: 'failed', error: String(error?.message ?? error) }));
      return { ok: false, error: { code: 'failed', message: 'The repository did not take the save. Read the documents and try again.' } };
    }
  };
}

/** @param {Record<string, any>} env @param {import('../lib/gateway/storage.mjs').Reader} reader @returns {import('../lib/gateway/api.mjs').AppMedia} */
export const appUploads = (env, reader, app) => async (operation, file) => {
  const files = mediaFilesOf(env);
  const gateway = contentGateway(env);
  if (!files || !gateway)
    return { ok: false, error: { code: 'failed', message: 'Uploads need the site to have a database and a file storage.' } };
  const uploaded = await gatewayMedia(gateway, files)[operation](reader, file);
  if (uploaded.error?.code !== 'failed') return uploaded;
  console.error(JSON.stringify({ app, operation, result: 'failed', error: uploaded.error.message }));
  return { ok: false, error: { code: 'failed', message: 'The file was not saved. Try again.' } };
};

const isOid = (value) => typeof value === 'string' && /^[0-9a-f]{40}([0-9a-f]{24})?$/.test(value);

/**
 * `/api/content/*`: the editor's way to the pages, posts and globals, as the files it reads. Behind the editor's GitHub session like
 * `/api/github/*`. `head` and `list` say what is there; `save` takes the editor's changes (path, text or null, the id of the file as it
 * was opened) and answers the new id of each, under its new name when its address changed. A file the database holds, or a new page it
 * can hold, is saved in the database; every other page file goes to the GitHub provider through the storage router, as the Markdown
 * the editor sent, in one commit. Until the 0.21 page editor works on documents the editor sends the page's Markdown. Without a GitHub
 * session (the demo) or a fallback, `git` lists the paths that no provider took, which the editor commits as before. The colors, the
 * footer and the cookie list are saved in the database on a site with one, and by the GitHub provider, as they were sent, on a site
 * without. `schedule` sets when a page of the database is published and unpublished, and `unpublish` takes it off the site now, each with
 * the page its visitors are sent to. `documents` lists a type of `LISTS` and runs one of its actions, as one commit on a site without a database; without a
 * database or a GitHub session it answers nothing. A page or a promotion is read and saved in the database and its GitHub fallback alike. `upload` takes a
 * form with one `file`, and an image's smaller copies as `sizes`, and answers its media record and
 * the files the editor reads it as. `head` says whether the site takes one.
 *
 * @param {Request} request @param {Record<string, any>} env @param {{ waitUntil?: Function }} ctx
 * @param {{ mayEdit?: (request: Request) => Promise<{ push?: boolean } | null>, gateway?: ReturnType<typeof gatewayStorage> | null, files?: import('../lib/storage/mediaFolder.mjs').MediaFiles | null, repository?: import('../lib/storage/githubProvider.mjs').PageFiles | null, router?: { saveText: Function } | null, uses?: Parameters<typeof mediaFiles>[2]['uses'], writer?: { kind: 'account', id: string } }} [options]
 */
export async function handleContent(request, env, ctx, { gateway = contentGateway(env), ...options } = {}) {
  const warnings = [];
  const answer = await answerContent(request, env, ctx, { ...options, warnings, gateway: gateway && noting(gateway, warnings) });
  return answer.ok && warnings.length ? json({ ...(await answer.json()), warnings: [...new Set(warnings)] }) : answer;
}

async function answerContent(
  request,
  env,
  ctx,
  {
    mayEdit = (r) => access(r),
    gateway,
    warnings,
    files = mediaFilesOf(env),
    repository = repositoryOf(request, env, ctx),
    router = routerOf(env, repository),
    uses = router ?? (databaseOf(env) ? mediaUses(env, openedOn(env).storage) : undefined),
    writer,
  },
) {
  const route = new URL(request.url).pathname.slice('/api/content/'.length);
  const may = await mayEdit(request);
  if (!may) return json({ error: 'signed out' }, 401);
  if (!may.push) return json({ error: 'forbidden' }, 403);
  await setUpContent(env);
  const by = writer ?? (may.login ? { kind: 'account', id: may.login } : undefined);
  if (route === 'upload') return upload(request, gateway, files, by);
  const options = by && { writer: by };
  if (!gateway) {
    try {
      if (route === 'save') return await save(await request.json().catch(() => ({})), null, router, {});
      if (route === 'documents' && repository)
        return await repositoryDocuments(await request.json().catch(() => ({})), repository, options);
    } catch (e) {
      return failure(e);
    }
    if (route === 'schedule' || route === 'unpublish') return json({ error: 'The site needs a database for this.' }, 422);
    return json({ token: '', files: [], archived: [], revisions: [], text: null });
  }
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
  const cookies = cookieListFiles(gateway, config.cookieList, options);
  const media = mediaFiles(gateway, config.fileRecords, { ...options, uses });
  const listed = async () => {
    const [{ files, token }, held, list, uploads] = await Promise.all([pages.list(), globalsHeld(), cookies.read(), media.read()]);
    const times = [...held.map((file) => file.at), list.at, uploads.at];
    return { files: [...files, ...held, ...list.files, ...uploads.files], token: [token, ...times].join('-') };
  };
  try {
    if (route === 'head' && request.method === 'GET')
      return json({ token: (await listed()).token, uploads: !!files, local: !!env.SITE_FILES });
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const body = await request.json().catch(() => ({}));
    if (route === 'list') {
      if (body.deleted === config.cookieList) return json({ archived: await cookies.archived() });
      const archived = await Promise.all([pages.archived(), body.deleted ? media.archived() : []]);
      return json({ ...(await listed()), archived: archived.flat() });
    }
    if (route === 'get') {
      const paths = Array.isArray(body.paths) ? body.paths : [];
      const pagePaths = paths.filter(isPageFilePath);
      const [files, held, ...lists] = await Promise.all([
        pagePaths.length ? pages.get(pagePaths) : [],
        globalsHeld(paths),
        paths.some(isCookiePath) ? cookies.read() : { files: [] },
        paths.some(isMediaPath) ? media.read() : { files: [] },
      ]);
      const listedFiles = lists.flatMap((list) => list.files).filter((file) => paths.includes(file.path));
      return json({ files: [...files, ...held, ...listedFiles] });
    }
    if (route === 'save') return await save(body, pages, router, globals, { cookies, media, env });
    if (route === 'schedule' || route === 'unpublish') return await pageStatus(route, body, pages);
    if (route === 'history') return await history(body, isCookiePath(body.path) ? cookies : pages);
    if (route === 'documents') {
      if (!router || !ROUTED.includes(body.type)) return await documents(body, gateway, options);
      if (!READS.includes(body.action)) await repository.repairCopies();
      const routed = withTimes(router, databaseOf(env) ? openedOn(env).host : undefined);
      return await documents(body, noting(routed, warnings), options);
    }
    return json({ error: 'not found' }, 404);
  } catch (e) {
    return failure(e);
  }
}

const UPLOAD_MAX_BYTES = 2 * FILE_MAX_BYTES;

async function upload(request, gateway, files, writer = EDITOR) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  if (!files) return json({ error: 'The site has no file storage to upload to.' }, 422);
  if (!gateway) return json({ error: 'The site needs a database to upload files.' }, 422);
  if (Number(request.headers.get('content-length')) > UPLOAD_MAX_BYTES) return json({ error: TOO_LARGE }, 422);
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  const parts = [file, ...(form?.getAll('sizes') ?? [])];
  if (!parts.every((part) => part instanceof Blob)) return json({ error: 'There is no file to upload' }, 422);
  const [bytes, ...sizes] = await Promise.all(parts.map(async (part) => new Uint8Array(await part.arrayBuffer())));
  const saved = await gatewayMedia(gateway, files).upload(writer, { name: file.name, bytes, sizes });
  if (!saved.ok) return json({ error: saved.error.message }, saved.error.code === 'denied' ? 422 : 502);
  return json({ file: saved.value, files: await mediaFiles(gateway, config.fileRecords, {}).filesOf([saved.value]) });
}

/** The answer of a request that failed; any other error is thrown on. @param {unknown} e */
function failure(e) {
  if (e instanceof GitHubError) return githubFailure(e);
  if (!(e instanceof PageFileError)) throw e;
  return e.code === 'conflict' || e.code === 'exists'
    ? json({ conflict: e.code === 'exists' ? 'exists' : 'changed' }, 409)
    : json({ error: e.message }, e.code === 'refused' ? 422 : 502);
}

const isTimes = (times) =>
  [times?.publishTime, times?.unpublishTime, times?.redirect].every((value) => value == null || typeof value === 'string');

const movesFile = ({ path, content, from }, changes) =>
  typeof content === 'string' &&
  [PAGES, POSTS].some((folder) => path.startsWith(folder) && String(from).startsWith(folder)) &&
  changes.some((each) => each.path === from && each.content === null && isOid(each.oid));

async function save({ changes, message }, pages, router, globals, { cookies, media, env = {} } = {}) {
  const valid =
    Array.isArray(changes) &&
    changes.length > 0 &&
    changes.every(
      (c) =>
        (Object.hasOwn(GLOBALS, c?.path) || isPageFilePath(c?.path) || isCookiePath(c?.path) || isMediaPath(c?.path)) &&
        (c.content === null || typeof c.content === 'string') &&
        (c.oid === null || isOid(c.oid)) &&
        (c.restore === undefined || typeof c.restore === 'string') &&
        (c.from === undefined || movesFile(c, changes)) &&
        isTimes(c) &&
        isTimes(c.times),
    );
  if (!valid || (message !== undefined && typeof message !== 'string')) return json({ error: 'request' }, 400);
  const saved = {};
  const files = [];
  let commit = '';
  const listed = cookies ? changes.filter((c) => isCookiePath(c.path)) : [];
  const uploads = changes.filter((c) => isMediaPath(c.path));
  const single = changes.filter((c) => !listed.includes(c) && !uploads.includes(c));
  let left = uploads;
  const moved = [];
  for (const { from } of single) if (from && pages && (await pages.has(from))) moved.push(from);
  const isGlobal = (c) => Object.hasOwn(GLOBALS, c.path);
  const replaced = new Map();
  const gone = [...moved];
  for (const { path, content, oid } of single) {
    const live = content === null ? pageOf(path, [])?.path : undefined;
    if (live && pages && single.some((c) => c.content !== null && (c.from ?? c.path) === live) && (await pages.has(path))) {
      replaced.set(live, oid);
      gone.push(path);
    }
  }
  const ordered = [
    ...single.filter(isGlobal),
    ...single.filter((c) => !isGlobal(c) && c.content === null && !gone.includes(c.path)),
    ...single.filter((c) => !isGlobal(c) && c.content !== null),
  ];
  const pageChange = ({ path, content, oid, restore, from, publishTime, times }) => {
    const opened = moved.includes(from) ? single.find((c) => c.path === from) : undefined;
    return {
      path,
      text: content,
      oid: opened ? opened.oid : oid,
      restore,
      from: opened?.path,
      waiting: replaced.get(from ?? path),
      publishTime,
      times,
    };
  };
  try {
    if (pages && changes.length > 1) await pages.check(ordered.filter((c) => !isGlobal(c)).map(pageChange));
    if (listed.length) Object.assign(saved, await cookies.save(listed));
    if (media && uploads.length) {
      const answer = await media.save(uploads);
      Object.assign(saved, answer.saved);
      left = answer.left;
    }
    for (const change of ordered) {
      const global = GLOBALS[change.path];
      if (global) {
        const inDatabase = Object.hasOwn(globals, change.path);
        const value = global.parse(change.content);
        if (!value && (inDatabase || router)) throw new PageFileError('refused', global.incomplete);
        if (!inDatabase) {
          files.push(change);
          continue;
        }
        try {
          saved[change.path] = await globals[change.path].save(value, change.oid);
        } catch (e) {
          if (e instanceof PageFileError && e.code === 'git') files.push(change);
          else throw e;
        }
        continue;
      }
      const known = moved.includes(change.from) || replaced.has(change.path) || (pages ? await pages.has(change.path) : false);
      if (!known && (!pages || change.oid !== null || change.content === null)) {
        files.push(change);
        continue;
      }
      try {
        if (change.content === null) await pages.remove({ path: change.path, oid: change.oid });
        else {
          const file = await pages.save(pageChange(change));
          saved[file.path] = file.oid;
        }
      } catch (e) {
        if (e instanceof PageFileError && e.code === 'git') files.push(change);
        else throw e;
      }
    }
  } catch (e) {
    return failure(e);
  }
  if (files.length && !router) return json({ saved, git: [...files, ...left].map((c) => c.path) });
  if (files.length) {
    const texts = files.map(({ path, content, oid }) => ({ path, text: content, oid }));
    const answer = await router.saveText(message?.trim() || `Save ${files.length === 1 ? files[0].path : `${files.length} files`}`, texts);
    if (answer.conflicts) return json({ conflict: answer.conflicts[0].code }, 409);
    await publishUploads(env, texts);
    Object.assign(saved, answer.saved);
    commit = answer.commit;
  }
  return json({ saved, git: left.map((c) => c.path), commit });
}

async function pageStatus(route, { path, oid, publishTime, unpublishTime, redirect }, pages) {
  if (!isPageFilePath(path) || !isTimes({ publishTime, unpublishTime, redirect }) || (redirect && !isPageFilePath(redirect)))
    return json({ error: 'request' }, 400);
  if (route === 'schedule') return json({ times: await pages.schedule({ path, publishTime, unpublishTime, redirect }) });
  return json({ file: await pages.unpublish({ path, oid, redirect }) });
}

async function documents({ type, action, ...input }, gateway, options) {
  const list = Object.hasOwn(LISTS, type) ? LISTS[type](gateway, options) : null;
  if (!list || !Object.hasOwn(list, action)) return json({ error: 'request' }, 400);
  return json(await list[action](input));
}

const READS = ['list', 'open', 'links', 'uses', 'redirects'];

async function repositoryDocuments(input, repository, options) {
  if (!READS.includes(input.action)) await repository.repairCopies();
  const files = batched(repository);
  const answer = await documents(input, withTimes(githubProvider(files, { colors: config.colors })), { ...options, timed: false });
  await files.flush(`Save ${input.type} (${input.action})`);
  return answer;
}

async function history({ path, revision }, held) {
  if (!isPageFilePath(path) && !isCookiePath(path)) return json({ error: 'request' }, 400);
  if (typeof revision === 'string') return json({ text: await held.revisionText(path, revision) });
  return json(await held.history(path));
}

/** Publishes and unpublishes the pages whose time has come. The Worker's run each minute calls it. @param {Record<string, any>} env */
export async function runPageTasks(env) {
  let last = Promise.resolve();
  const start = ({ scheduledTime, data: { operation, id, agent, redirect } }) => {
    const run = last.then(async () => {
      const answer = await openedOn(env).gateway[operation]({ kind: 'account', id: agent }, id, { scheduledTime, redirect });
      if (!answer.ok) throw new Error(answer.error.message);
    });
    last = run.catch(() => {});
    return run;
  };
  await runTasks(env, PAGE_TASKS, start, [], { stops: false });
}

const isLiveFile = ({ path, text }) => [PAGES, POSTS].some((folder) => path.startsWith(folder)) && text !== null && published(text);

/**
 * Publishes the media records of the uploaded files that pages kept as files use, once those files are committed. The commit stands
 * when this fails.
 * @param {Record<string, any>} env @param {{ path: string, text: string | null }[]} files
 */
export async function publishUploads(env, files) {
  const used = usedIdsIn(files.filter(isLiveFile).map(({ text }) => text));
  if (!used.size || !databaseOf(env)) return;
  const { storage, deploy } = openedOn(env);
  const live = [];
  const gateway = gatewayStorage(storage, { onLiveChange: async (ids) => void live.push(...ids) });
  try {
    for (const document of (await lookupBy(gateway, WRITER)(used)).values())
      if (isUpload(document) && document.creativeWorkStatus === 'Draft') must(await gateway.publish(WRITER, document['@id']));
  } catch (e) {
    console.error(`The uploaded files of a saved page could not be published: ${e.message}`);
  }
  if (live.length) await deploy.update(live);
}

/**
 * @param {Record<string, any>} env @param {string} app
 * @returns {import('../lib/gateway/api.mjs').AppTasks}
 */
export const appTasks =
  (env, app) =>
  async (operation, ...args) =>
    databaseOf(env)
      ? openedOn(env).tasks[operation](app, ...args)
      : { ok: false, error: { code: 'failed', message: 'Tasks need the site to have a database.' } };

/** The tasks of the site; nothing when it has no database. @param {Record<string, any>} env */
export const siteTasks = (env) => (databaseOf(env) ? openedOn(env).tasks : null);

/** @param {Record<string, any>} env @param {string} owner @param {(task: import('../lib/gateway/tasks.mjs').Task) => Promise<unknown>} start @param {import('../lib/gateway/tasks.mjs').Schedule[]} [schedules] @param {{ stops?: boolean }} [options] */
export async function runTasks(env, owner, start, schedules, options) {
  if (databaseOf(env)) await openedOn(env).tasks.run(owner, start, schedules, options);
}

/** Keeps what failed for `app`. An error here stops nothing. @param {Record<string, any>} env @param {string | undefined} app @param {import('../lib/gateway/failures.mjs').Failure} failure */
export async function saveFailure(env, app, failure) {
  if (!app || !databaseOf(env)) return;
  await openedOn(env)
    .failures.save(app, failure)
    .catch((error) => console.error(`A failure could not be saved: ${error.message}`));
}

/** @param {Record<string, any>} env */
export const siteFailures = (env) => (databaseOf(env) ? openedOn(env).failures : null);

/** @param {Record<string, any>} env */
export async function deleteOldFailures(env) {
  if (databaseOf(env)) await openedOn(env).failures.deleteOld();
}

/** @param {Record<string, any>} env */
export async function retryDeploy(env) {
  if (databaseOf(env)) await openedOn(env).deploy.retry();
}
