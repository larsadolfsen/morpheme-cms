import fs from 'node:fs';
import path from 'node:path';
import { APP_HOOKS } from './appHooks.mjs';
import { shotFile } from './appShots.mjs';
import { CATEGORIES } from './storeCategories.mjs';
import { identifierOf } from './appId.mjs';
import { isCookieCategory } from './cookieCategories.mjs';
import { sourcesProblems } from './cspSources.mjs';
import { mediaProviderProblems } from './mediaProviders.mjs';
import { secretFields } from './appDefinition.mjs';
import { isRange } from './range.mjs';
import { NAME_LENGTH, periodOf } from './gateway/tasks.mjs';

/** @typedef {'pages' | 'pages.text' | 'cookies' | 'apps' | 'csp.allowed'} ReadScope
 * @typedef {import('./cookieCategories.mjs').CookieCategory} CookieCategory
 * @typedef {{ server: string, auth: 'oauth' | 'token' | 'none', tools: string[] }} McpDecl
 * @typedef {{ name: string, provider: string, purpose: string, duration: string, category: CookieCategory, when?: { setting: string } }} AppCookieDecl
 * @typedef {{ identifier?: string, name: string, description: string, morpheme: string, mcp?: McpDecl, hosts?: string[], mediaProviders?: import('./mediaProviders.mjs').MediaProviderDecl[], publisher: string, license: string, thirdParty?: { name: string, license: string, url: string }[],
 *   permissions?: import('./gateway/storage.mjs').Permission[], tasks?: import('./gateway/tasks.mjs').Schedule[], icon: string, applicationCategory?: string, keywords?: string[], version: string,
 *   releaseNotes?: Record<string, string>, screenshot?: { contentUrl: string, caption: string, shows: string, values?: Record<string, unknown> }[],
 *   settings?: { fields: { name: string, [key: string]: unknown }[], values: Record<string, unknown>, example?: Record<string, unknown> },
 *   lists?: unknown[], kinds?: Record<string, unknown>, cookies?: AppCookieDecl[], csp?: Record<string, string[]>,
 *   reads?: ReadScope[], hooks?: (typeof import('./appHooks.mjs').APP_HOOKS)[number][], afterBuild?: boolean }} AppManifest */

/** What an app may read of the site's data. @type {readonly ReadScope[]} */
export const READ_SCOPES = Object.freeze(['pages', 'pages.text', 'cookies', 'apps', 'csp.allowed']);

const KEYS = [
  'identifier',
  'name',
  'description',
  'morpheme',
  'mcp',
  'mediaProviders',
  'hosts',
  'permissions',
  'tasks',
  'publisher',
  'license',
  'thirdParty',
  'icon',
  'applicationCategory',
  'keywords',
  'version',
  'releaseNotes',
  'screenshot',
  'settings',
  'lists',
  'kinds',
  'cookies',
  'csp',
  'reads',
  'hooks',
  'afterBuild',
];
const PERMITTED_OPERATIONS = { storage: ['get', 'list', 'save'], media: ['upload'] };
const SHORTEST_PERIOD = periodOf('PT5M');
const HOST_NAME = /^([a-z0-9-]+\.)+[a-z][a-z0-9-]*$/;
const MCP_AUTH = ['oauth', 'token', 'none'];
const TOOL_NAME = /^[a-z0-9_-]+$/;
const REQUIRED = ['name', 'description', 'morpheme', 'publisher', 'license', 'icon', 'version'];
const STRINGS = ['name', 'description', 'publisher', 'license', 'icon'];
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?(\+[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
/** @param {unknown} v @returns {v is string} */
const isText = (v) => typeof v === 'string' && v.trim() !== '';
/** @param {unknown} v @returns {v is string[]} */
const isTexts = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
/** @param {unknown} v @returns {v is Record<string, string>} */
const isTextMap = (v) => isObject(v) && Object.values(v).every((x) => typeof x === 'string');

/** The settings fields of a manifest, by name, when they are valid. @param {Record<string, unknown>} manifest @returns {Record<string, unknown>[]} */
function fieldsOf(manifest) {
  const fields = isObject(manifest.settings) ? manifest.settings.fields : undefined;
  return Array.isArray(fields) ? fields.filter(isObject) : [];
}

/** The problems of the `mcp` key: the server, how the owner connects and the tools the app may call.
 * @param {Record<string, unknown>} manifest @param {Record<string, unknown>[]} fields */
function mcpProblems(manifest, fields) {
  const mcp = manifest.mcp;
  if (!isObject(mcp)) return ['The key "mcp" must be an object with "server", "auth" and "tools".'];
  /** @type {string[]} */
  const problems = [];
  for (const key of Object.keys(mcp))
    if (!['server', 'auth', 'tools'].includes(key)) problems.push(`The key "mcp" has the unknown key "${key}".`);

  let url = null;
  try {
    url = isText(mcp.server) ? new URL(mcp.server) : null;
  } catch {}
  if (!url || url.protocol !== 'https:')
    problems.push('The key "mcp" server must be an https address such as "https://mcp.example.com/mcp".');
  else {
    if (url.port) problems.push('The key "mcp" server must have no port.');
    if (url.username || url.password) problems.push('The key "mcp" server must have no user info.');
    if (/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) || url.hostname.startsWith('['))
      problems.push('The key "mcp" server must be a name, not an IP address.');
  }

  if (!MCP_AUTH.includes(/** @type {string} */ (mcp.auth))) problems.push('The key "mcp" auth must be "oauth", "token" or "none".');
  else if (mcp.auth === 'token' && !fields.some((f) => f.name === 'token' && f.secret === true)) {
    problems.push('The key "mcp" auth "token" needs a secret settings field named "token" ({ "name": "token", "secret": true }).');
  }

  if (!(Array.isArray(mcp.tools) && mcp.tools.length > 0))
    problems.push('The key "mcp" must have a list "tools" with at least one tool name.');
  else {
    const seen = new Set();
    for (const tool of mcp.tools) {
      if (typeof tool !== 'string' || !TOOL_NAME.test(tool)) problems.push(`The key "mcp" tool "${String(tool)}" must match ${TOOL_NAME}.`);
      else if (seen.has(tool)) problems.push(`The key "mcp" lists the tool "${tool}" more than once.`);
      else seen.add(tool);
    }
  }
  return problems;
}

/** @param {unknown} entry */
const isPermission = (entry) =>
  isObject(entry) &&
  Object.keys(entry).every((key) => ['contract', 'type', 'operations'].includes(key)) &&
  (entry.contract === 'storage'
    ? typeof entry.type === 'string' && /^\w+$/.test(entry.type)
    : entry.contract === 'media' && !('type' in entry)) &&
  isTexts(entry.operations) &&
  entry.operations.length > 0 &&
  entry.operations.every((operation) => PERMITTED_OPERATIONS[entry.contract].includes(operation));

export const OLDER_APP =
  'The key "api" is from an older version of app.json. An app now has "name", "description" and "morpheme" instead of "label", "hint" and "api".';

/** The problems of the `tasks` key: what the app runs on a schedule. @param {unknown} tasks @param {string[]} files */
function taskProblems(tasks, files) {
  const isSchedule = (task) =>
    isObject(task) &&
    Object.keys(task).every((key) => ['name', 'repeatFrequency'].includes(key)) &&
    isText(task.name) &&
    task.name.length <= NAME_LENGTH &&
    periodOf(task.repeatFrequency) >= SHORTEST_PERIOD;
  if (!(Array.isArray(tasks) && tasks.every(isSchedule)))
    return [
      'The key "tasks" must be a list such as [{ "name": "sync", "repeatFrequency": "PT1H" }]. The shortest schedule is "PT5M", and weeks, days, hours and minutes work, like "P1D".',
    ];
  const names = tasks.map(({ name }) => name);
  const twice = names.find((name, i) => names.indexOf(name) !== i);
  const problems = twice === undefined ? [] : [`The key "tasks" has more than one task named "${twice}".`];
  if (tasks.length && !files.includes('worker.js'))
    problems.push('The key "tasks" needs a `task` function, but the file worker.js is missing.');
  return problems;
}

/** The problems of an app.json, each one English sentence naming the key; none when it is valid.
 * @param {unknown} manifest The parsed app.json.
 * @param {string[]} files The paths of the files in the app's folder, relative, with `/`.
 * @returns {string[]} */
export function manifestProblems(manifest, files) {
  if (!isObject(manifest)) return ['app.json must be a JSON object.'];
  if ('api' in manifest) return [OLDER_APP];
  /** @type {string[]} */
  const problems = [];
  for (const key of Object.keys(manifest)) if (!KEYS.includes(key)) problems.push(`The key "${key}" is not known.`);
  for (const key of REQUIRED) if (!(key in manifest)) problems.push(`The key "${key}" is missing.`);

  if ('morpheme' in manifest && !(isText(manifest.morpheme) && isRange(manifest.morpheme)))
    problems.push('The key "morpheme" must be a semver range such as "^1.0.0".');
  for (const key of STRINGS) {
    if (key in manifest && !isText(manifest[key])) problems.push(`The key "${key}" must be a non-empty string.`);
  }
  if ('version' in manifest && !(typeof manifest.version === 'string' && SEMVER.test(manifest.version))) {
    problems.push('The key "version" must be a semantic version such as "1.0.0".');
  }
  if ('applicationCategory' in manifest && !CATEGORIES.includes(/** @type {any} */ (manifest.applicationCategory))) {
    problems.push(`The key "applicationCategory" must be one of ${CATEGORIES.join(', ')}.`);
  }
  if ('keywords' in manifest && !isTexts(manifest.keywords)) problems.push('The key "keywords" must be a list of strings.');
  if (
    'releaseNotes' in manifest &&
    !(isTextMap(manifest.releaseNotes) && Object.keys(manifest.releaseNotes).every((v) => SEMVER.test(v)))
  ) {
    problems.push('The key "releaseNotes" must map versions such as "1.0.0" to strings.');
  }
  if ('thirdParty' in manifest) {
    const list = manifest.thirdParty;
    const ok = Array.isArray(list) && list.every((x) => isObject(x) && isText(x.name) && isText(x.license) && isText(x.url));
    if (!ok) problems.push('The key "thirdParty" must be a list of objects with the strings name, license and url.');
  }
  if ('screenshot' in manifest) {
    const list = manifest.screenshot;
    if (!(Array.isArray(list) && list.every((x) => isObject(x) && isText(x.contentUrl) && isText(x.caption) && isText(x.shows)))) {
      problems.push('The key "screenshot" must be a list of objects with the strings contentUrl, caption and shows.');
    } else {
      for (const [i, { contentUrl, shows, values }] of list.entries()) {
        const file = shotFile(i, shows);
        if (contentUrl !== file) problems.push(`The "contentUrl" of screenshot ${i + 1} must be "${file}", not "${contentUrl}".`);
        if (values !== undefined && !isObject(values)) problems.push(`The "values" of screenshot ${i + 1} must be an object of settings.`);
      }
    }
  }
  if ('lists' in manifest && !Array.isArray(manifest.lists)) problems.push('The key "lists" must be a list.');
  if ('kinds' in manifest && !isObject(manifest.kinds)) problems.push('The key "kinds" must be an object.');
  if ('csp' in manifest) problems.push(...sourcesProblems(manifest.csp, 'The key "csp"'));
  if ('reads' in manifest) {
    const reads = manifest.reads;
    if (!Array.isArray(reads)) problems.push('The key "reads" must be a list of read scopes.');
    else {
      const unknown = reads.filter((r) => !READ_SCOPES.includes(r));
      if (unknown.length) problems.push(`The key "reads" has unknown scopes: ${unknown.map(String).join(', ')}.`);
    }
  }

  /** @type {Set<string> | null} The names of the settings fields, when settings are valid. */
  let fieldNames = null;
  if ('settings' in manifest) {
    const settings = manifest.settings;
    const extra = isObject(settings) ? Object.keys(settings).filter((k) => !['fields', 'values', 'example'].includes(k)) : [];
    const ok =
      isObject(settings) &&
      Array.isArray(settings.fields) &&
      settings.fields.every((f) => isObject(f) && isText(f.name) && isText(f.type)) &&
      isObject(settings.values) &&
      (!('example' in settings) || isObject(settings.example)) &&
      extra.length === 0;
    if (!ok)
      problems.push('The key "settings" must be an object with a list "fields", an object "values" and optionally an object "example".');
    else {
      fieldNames = new Set(settings.fields.map((f) => f.name));
      for (const { name } of secretFields(settings.fields))
        if (!/^[\w-]+$/.test(name)) problems.push(`The secret setting "${name}" may hold only letters, digits, _ and -.`);
    }
  }

  if ('mcp' in manifest) problems.push(...mcpProblems(manifest, fieldsOf(manifest)));
  if ('mediaProviders' in manifest) problems.push(...mediaProviderProblems(manifest));
  if ('permissions' in manifest && !(Array.isArray(manifest.permissions) && manifest.permissions.every(isPermission)))
    problems.push(
      'The key "permissions" must be a list such as [{ "contract": "storage", "type": "Event", "operations": ["get", "list"] }]. Only "storage" with "get", "list" and "save", and "media" with "upload" and no type, work in this version of Morpheme.',
    );
  if ('tasks' in manifest) problems.push(...taskProblems(manifest.tasks, files));
  if ('hosts' in manifest) {
    const { hosts } = manifest;
    if (!(isTexts(hosts) && hosts.every((host) => HOST_NAME.test(host))))
      problems.push('The key "hosts" must be a list of host names such as "api.example.com".');
  }

  if ('cookies' in manifest) {
    const cookies = manifest.cookies;
    if (!Array.isArray(cookies)) problems.push('The key "cookies" must be a list.');
    else {
      const seen = new Set();
      cookies.forEach((c, i) => {
        const at = `The key "cookies" entry ${i + 1}`;
        if (!isObject(c)) return problems.push(`${at} must be an object.`);
        for (const key of ['name', 'provider', 'purpose', 'duration']) {
          if (!isText(c[key])) problems.push(`${at} must have a non-empty string "${key}".`);
        }
        if (!isCookieCategory(c.category)) problems.push(`${at} must have a "category" that is one of the cookie categories.`);
        if (typeof c.name === 'string') {
          if (seen.has(c.name)) problems.push(`The key "cookies" has the name "${c.name}" more than once.`);
          seen.add(c.name);
        }
        if ('when' in c) {
          const when = c.when;
          if (!(isObject(when) && isText(when.setting) && Object.keys(when).length === 1)) {
            problems.push(`${at} must have a "when" of the form { "setting": "<field name>" }.`);
          } else if (!fieldNames?.has(when.setting)) {
            problems.push(`${at} has a "when" that names the setting "${when.setting}", which is not a field in "settings".`);
          }
        }
      });
    }
  }

  /** @type {string[]} */
  const known = [];
  if ('hooks' in manifest) {
    const hooks = manifest.hooks;
    if (!isTexts(hooks)) problems.push('The key "hooks" must be a list of strings.');
    else
      for (const hook of hooks) {
        if (!APP_HOOKS.includes(/** @type {any} */ (hook))) problems.push(`The key "hooks" has the unknown hook "${hook}".`);
        else if (!files.includes(`hooks/${hook}.ts`))
          problems.push(`The key "hooks" lists "${hook}", but the file hooks/${hook}.ts is missing.`);
        else known.push(hook);
      }
  }
  const listed = Array.isArray(manifest.hooks) ? manifest.hooks : [];
  for (const file of files.filter((f) => f.startsWith('hooks/'))) {
    const name = file.slice('hooks/'.length).replace(/\.ts$/, '');
    if (!file.endsWith('.ts') || !APP_HOOKS.includes(/** @type {any} */ (name))) {
      problems.push(`The file ${file} is not a known hook.`);
    } else if (!listed.includes(name)) problems.push(`The file ${file} exists, but the key "hooks" does not list "${name}".`);
  }

  if ('afterBuild' in manifest && typeof manifest.afterBuild !== 'boolean') problems.push('The key "afterBuild" must be true or false.');
  else {
    const has = files.includes('after-build.ts');
    if (manifest.afterBuild === true && !has) problems.push('The key "afterBuild" is true, but the file after-build.ts is missing.');
    if (manifest.afterBuild !== true && has) problems.push('The file after-build.ts exists, but the key "afterBuild" is not true.');
  }
  return problems;
}

/** The files in a folder, recursively, as relative paths with `/`. @param {string} dir @param {string} [prefix] @returns {string[]} */
function filesIn(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const rel = prefix + entry.name;
    return entry.isDirectory() ? filesIn(path.join(dir, entry.name), `${rel}/`) : [rel];
  });
}

/** Reads and checks the app.json of an app's folder. `manifest` is null without an app.json, and also when the file
 * has problems, so no caller runs an invalid app.
 * @param {string} dir @returns {{ manifest: AppManifest | null, problems: string[] }} */
export function readManifest(dir) {
  const file = path.join(dir, 'app.json');
  if (!fs.existsSync(file)) return { manifest: null, problems: [] };
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    return { manifest: null, problems: [`app.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}.`] };
  }
  const problems = manifestProblems(parsed, filesIn(dir));
  return problems.length ? { manifest: null, problems } : { manifest: parsed, problems };
}

export { cookiesFor } from './appCookies.mjs';

/** An app's settings as the build gives them to its code: those app.json starts with, over which the settings saved in
 * the editor (src/data/apps/<id>.json, by the app's permanent ID) are laid.
 * @param {string} root The site's folder. @param {string} folder @param {AppManifest} manifest @returns {Record<string, unknown>} */
export function settingsFor(root, folder, manifest) {
  let saved = {};
  const identifier = identifierOf(folder, manifest);
  if (identifier)
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(root, 'src/data/apps', `${identifier}.json`), 'utf8'));
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) saved = parsed;
    } catch {}
  return { ...manifest.settings?.values, ...saved };
}
