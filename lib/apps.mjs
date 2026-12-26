import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { addOnce, buildProblems, writeProblems } from './appProblems.mjs';
import { secretFields } from './appDefinition.mjs';
import { identifierOf } from './appId.mjs';
import { readManifest } from './appManifest.mjs';
import { activeOf, readAppsFile } from './appsFile.mjs';
import { hostsOf } from './mediaProviders.mjs';
import { serverCodeProblems } from './serverCode.mjs';
import { isItemId, strayStoreId } from './storeEntries.mjs';

export const APP_FILES = '_apps';

const APPS = 'src/apps';
const INSTALLED = 'src/data/apps.json';
const SETTINGS = 'src/data/apps';
const WORKERS = 'worker/apps.js';
const APP_CODE_FLAGS = ['nodejs_compat_do_not_populate_process_env', 'disallow_eval_during_startup'];

/** The ids of the apps, all of them (the folders in src/apps/). Stops on a folder that starts with `app_` or `theme_` but
 * is not a store id of an app. @param {string} root */
export const appIds = (root) => {
  const ids = existsSync(join(root, APPS))
    ? readdirSync(join(root, APPS), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort()
    : [];
  const stray = ids.find((id) => strayStoreId(id, 'app'));
  if (stray)
    throw new Error(
      `${APPS}/${stray}: the folder name looks like a store id but is not one. A store app id is app_ and 16 lowercase hex characters; rename the folder.`,
    );
  return ids;
};

/** What is wrong with the permanent IDs of the apps, as sentences: the apps of the site's own without one, and those with the ID of another app.
 * @param {string} root @returns {{ missing: Record<string, string>, shared: string[] }} `missing` by folder */
export function appIdProblems(root) {
  /** @type {{ missing: Record<string, string>, shared: string[] }} */
  const problems = { missing: {}, shared: [] };
  const folders = appIds(root);
  const owner = new Map(folders.filter((folder) => isItemId(folder, 'app')).map((folder) => [folder, folder]));
  for (const folder of folders.filter((name) => !owner.has(name))) {
    let identifier;
    try {
      identifier = JSON.parse(readFileSync(join(root, APPS, folder, 'app.json'), 'utf8')).identifier;
    } catch {}
    const id = `app_${randomBytes(8).toString('hex')}`;
    const fresh = `"identifier": "${id}"`;
    const move = existsSync(join(root, SETTINGS, `${folder}.json`)) ? `, and rename ${SETTINGS}/${folder}.json to ${id}.json` : '';
    if (!isItemId(identifier, 'app'))
      problems.missing[folder] =
        `${APPS}/${folder}/app.json: The app has no permanent ID, which is app_ and 16 hex characters. Add this new one: ${fresh}${move}`;
    else if (owner.has(identifier))
      problems.shared.push(
        `${APPS}/${folder}/app.json: The app has the same ID as ${APPS}/${owner.get(identifier)}. Give ${owner.get(identifier) === identifier ? 'this app' : 'the newer of the two'} this new one: ${fresh}`,
      );
    else owner.set(identifier, folder);
  }
  return problems;
}

/** The state of src/data/apps.json: the apps installed and those turned off. @param {string} root */
function appsState(root) {
  try {
    return readAppsFile(readFileSync(join(root, INSTALLED), 'utf8'));
  } catch {
    return readAppsFile(undefined);
  }
}

/** The ids of the apps installed, also those turned off. @param {string} root @returns {string[]} */
export const installedApps = (root) => appsState(root).installed;

/** The ids of the apps installed and not turned off: those that run. @param {string} root @returns {string[]} */
export const activeApps = (root) => activeOf(appsState(root));

/** The `mcp` of each app whose app.json has one, by the app's id (data: the Worker reads no files). @param {string} root */
function mcpOf(root) {
  /** @type {Record<string, unknown>} */
  const found = {};
  for (const id of appIds(root)) {
    try {
      const manifest = JSON.parse(readFileSync(join(root, APPS, id, 'app.json'), 'utf8'));
      if (manifest && typeof manifest === 'object' && manifest.mcp) found[id] = manifest.mcp;
    } catch {}
  }
  return found;
}

/** The permanent ID of each app that has one, by its folder name. @param {string} root */
function identifiersOf(root) {
  /** @type {Record<string, string>} */
  const found = {};
  for (const id of appIds(root)) {
    let manifest;
    try {
      manifest = JSON.parse(readFileSync(join(root, APPS, id, 'app.json'), 'utf8'));
    } catch {}
    const identifier = identifierOf(id, manifest);
    if (identifier) found[id] = identifier;
  }
  return found;
}

/** The media providers of each app whose app.json has them, with the hosts it lists in `csp` (data: the Worker reads no files), by the app's id.
 * @param {string} root */
function mediaOf(root) {
  /** @type {Record<string, unknown>} */
  const found = {};
  for (const id of appIds(root)) {
    try {
      const manifest = JSON.parse(readFileSync(join(root, APPS, id, 'app.json'), 'utf8'));
      if (manifest && typeof manifest === 'object' && Array.isArray(manifest.mediaProviders) && manifest.mediaProviders.length)
        found[id] = { providers: manifest.mediaProviders, hosts: hostsOf(manifest.csp) };
    } catch {}
  }
  return found;
}

/** @param {string} root @param {(manifest: import('./appManifest.mjs').AppManifest) => unknown[] | undefined} pick */
function listsOf(root, pick) {
  /** @type {Record<string, unknown[]>} */
  const found = {};
  for (const id of appIds(root)) {
    const manifest = readManifest(join(root, APPS, id)).manifest;
    const list = manifest && pick(manifest);
    if (list?.length) found[id] = list;
  }
  return found;
}

/** @param {string} root */
const workerIds = (root) => appIds(root).filter((id) => existsSync(join(root, APPS, id, 'worker.js')));

/** worker/apps.js as it must be: an import of each app's worker.js, installed or not (the Worker answers only for
 * those installed), and of its texts.ts, for its notifications on the phone in the editor's other languages
 * (packages/editor/worker/push.js). @param {string} root @param {string[]} [leftOut] apps a build leaves out */
export function appWorkersFile(root, leftOut = []) {
  const ids = workerIds(root).filter((id) => !leftOut.includes(id));
  const name = (id) => id.replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const texts = ids.filter((id) => existsSync(join(root, APPS, id, 'texts.ts')));
  const hosts = listsOf(root, (manifest) => manifest.hosts);
  const secrets = listsOf(root, (manifest) => secretFields(manifest.settings?.fields).map((field) => field.name));
  const permissions = listsOf(root, (manifest) => manifest.permissions);
  const schedules = listsOf(root, (manifest) => manifest.tasks);
  const identifiers = identifiersOf(root);
  const key = (id) => (/^[A-Za-z_$][\w$]*$/.test(id) ? id : `'${id}'`);
  const entry = (id, value) => (value === id ? id : `${key(id)}: ${value}`);
  const object = (entries) => (entries.length ? `{ ${entries.join(', ')} }` : '{}');
  return [
    '// Written by packages/editor/lib/apps.mjs (writeAppWorkers): the part of the Worker of each app',
    "// that has one (src/apps/<app>/worker.js), and its texts. Don't edit it; `npx morpheme app-workers` writes it again.",
    ...ids.map((id) => `import ${name(id)} from '../${APPS}/${id}/worker.js';`),
    ...texts.map((id) => `import { texts as ${name(id)}Texts } from '../${APPS}/${id}/texts.ts';`),
    '',
    `export const appWorkers = ${object(ids.map((id) => entry(id, name(id))))};`,
    '',
    `export const appTexts = ${object(texts.map((id) => entry(id, `${name(id)}Texts`)))};`,
    '',
    '// The MCP server of each connector (`mcp` in its app.json), for worker/mcp-client.js.',
    `export const appMcp = ${JSON.stringify(mcpOf(root))};`,
    '',
    '// The media providers of each app (`mediaProviders` in its app.json) and its hosts, for worker/media-providers.js.',
    `export const appMedia = ${JSON.stringify(mediaOf(root))};`,
    '',
    ...(Object.keys(hosts).length ? [`export const appHosts = ${JSON.stringify(hosts)};`, ''] : []),
    ...(Object.keys(secrets).length ? [`export const appSecrets = ${JSON.stringify(secrets)};`, ''] : []),
    ...(Object.keys(identifiers).length ? [`export const appIdentifiers = ${JSON.stringify(identifiers)};`, ''] : []),
    ...(Object.keys(schedules).length ? [`export const appSchedules = ${JSON.stringify(schedules)};`, ''] : []),
    ...(Object.keys(permissions).length ? [`export const appPermissions = ${JSON.stringify(permissions)};`, ''] : []),
  ].join('\n');
}

/** The text with its line endings as \n, as git on Windows may check it out with \r\n. @param {string} text */
const lf = (text) => text.replace(/\r\n/g, '\n');

/** Writes worker/apps.js when it is not as it must be; true when it wrote it. @param {string} root @param {string[]} [leftOut] */
export function writeAppWorkers(root, leftOut) {
  const file = join(root, WORKERS);
  const text = appWorkersFile(root, leftOut);
  if (existsSync(file) && lf(readFileSync(file, 'utf8')) === text) return false;
  writeFileSync(file, text);
  return true;
}

/** What is wrong with worker/apps.js (npm run check:content), as sentences. @param {string} root @param {string[]} [leftOut] */
export function appWorkersProblems(root, leftOut) {
  const file = join(root, WORKERS);
  const problems =
    existsSync(file) && lf(readFileSync(file, 'utf8')) === appWorkersFile(root, leftOut)
      ? []
      : [`${WORKERS} does not match the apps' worker.js. Run npx morpheme app-workers and commit the file.`];
  const config = ['wrangler.jsonc', 'wrangler.json', 'wrangler.toml'].find((f) => existsSync(join(root, f)));
  if (config && workerIds(root).length) {
    const text = readFileSync(join(root, config), 'utf8');
    const missing = APP_CODE_FLAGS.filter((flag) => !text.includes(flag));
    if (missing.length)
      problems.push(`${config}: add ${missing.join(' and ')} to compatibility_flags, so an app cannot read the website's secrets.`);
  }
  return problems;
}

/** The apps whose server code can't go into the Worker, each with why. @param {string} root */
export const leftOutApps = (root) =>
  Object.fromEntries(
    appIds(root)
      .map((id) => /** @type {const} */ ([id, serverCodeProblems(join(root, APPS, id))]))
      .filter(([, problems]) => problems.length),
  );

/** The last commit of the site's git repository, as the after-build step of a contract 4 app gets it: its id and its
 * time (ISO). Both are empty strings when git cannot say (no repository, no git, no commit yet).
 * @param {string} root @returns {{ commit: string, committed: string }} */
export function buildInfo(root) {
  try {
    const [commit = '', committed = ''] = execFileSync('git', ['log', '-1', '--format=%H%n%cI'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .trim()
      .split('\n');
    return { commit, committed };
  } catch {
    return { commit: '', committed: '' };
  }
}

/** The Astro integration that runs each installed app's build step after the site is built (packages/editor/astro.mjs):
 * the after-build step of a contract 4 app (app.json, `afterBuild`) in the build sandbox (lib/afterBuild.mjs), and the
 * build.mjs of an older app as it is. Then it writes dist/_apps/_problems.json once, with the problems of this step and
 * of the hooks (the build's one collector, buildProblems), also when there are none.
 * @param {string} root @returns {import('astro').AstroIntegration} */
export function appBuilds(root) {
  return {
    name: 'app-builds',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const built = fileURLToPath(dir);
        const problems = buildProblems();
        const build = buildInfo(root);
        const leftOut = leftOutApps(root);
        for (const id of installedApps(root))
          for (const { file, line, message } of leftOut[id] ?? []) {
            const where = line ? `${file}, line ${line}` : file;
            addOnce(problems, { app: id, place: 'server', error: 'server', message: `Left out of the website. ${where}: ${message}` });
          }
        for (const id of activeApps(root)) {
          const folder = join(root, APPS, id);
          if (existsSync(join(folder, 'app.json'))) {
            const { runAfterBuild } = await import('./afterBuild.mjs');
            await runAfterBuild({ root, dist: built, appId: id, build, problems });
            continue;
          }
          const step = join(folder, 'build.mjs');
          if (!existsSync(step)) continue;
          const out = join(built, APP_FILES, id);
          mkdirSync(out, { recursive: true });
          const { default: run } = await import(pathToFileURL(step).href);
          await run({ dir: built, out, root, logger: logger.fork(id) });
        }
        writeProblems(built, problems.list());
      },
    },
  };
}

export const APP_FOLDERS = 'virtual:app-folders';

/** Each app's files, by their paths in its folder, and its csp.json, by its id.
 * @param {string} root @returns {Record<string, { files: string[], csp?: Record<string, string[]> }>} */
export function appFolders(root) {
  return Object.fromEntries(
    appIds(root).map((id) => {
      const folder = join(root, APPS, id);
      const files = readdirSync(folder, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) =>
          join(e.parentPath, e.name)
            .slice(folder.length + 1)
            .split(sep)
            .join('/'),
        )
        .sort();
      let csp;
      try {
        csp = JSON.parse(readFileSync(join(folder, 'csp.json'), 'utf8'));
      } catch {}
      return [id, csp ? { files, csp } : { files }];
    }),
  );
}

export const OLD_PAGE_COLORS = 'virtual:old-page-colors';

const PLAIN_ID = /^[A-Za-z0-9_-]+$/;

const jsString = (s) => JSON.stringify(s).replace(/[<>\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);

/** The source of OLD_PAGE_COLORS: `{ <id>: () => import('/src/apps/<id>/hooks/page-colors.ts') }`. A folder whose name
 * is not a plain id gets no loader.
 * @param {string} root @returns {string} */
export function oldPageColorsModule(root) {
  const loaders = appIds(root)
    .filter((id) => PLAIN_ID.test(id))
    .filter((id) => existsSync(join(root, APPS, id, 'hooks/page-colors.ts')) && !existsSync(join(root, APPS, id, 'app.json')))
    .map((id) => `${jsString(id)}: () => import(${jsString(`/${APPS}/${id}/hooks/page-colors.ts`)})`);
  return `export default { ${loaders.join(', ')} };`;
}

/** The Vite plugin that gives the editor APP_FOLDERS and the site OLD_PAGE_COLORS (packages/editor/astro.mjs, and the
 * scripts that load the editor).
 * @param {string} root @returns {import('vite').Plugin} */
export function appFoldersPlugin(root) {
  const folders = `\0${APP_FOLDERS}`;
  const colors = `\0${OLD_PAGE_COLORS}`;
  return {
    name: 'app-folders',
    resolveId: (source) => (source === APP_FOLDERS ? folders : source === OLD_PAGE_COLORS ? colors : null),
    load: (source) =>
      source === folders ? `export default ${JSON.stringify(appFolders(root))};` : source === colors ? oldPageColorsModule(root) : null,
  };
}
