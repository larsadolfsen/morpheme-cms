import { APP_HOOKS } from './appHooks.mjs';

/**
 * @param {unknown} v
 * @returns {v is string}
 */
export const isText = (v) => typeof v === 'string' && v.trim() !== '';

/**
 * @param {unknown} v
 * @returns {boolean}
 */
export const isPath = (v) => isText(v) && v.split('/').every((part) => /^[^\\:*?"<>|\p{C}]*[^\\:*?"<>|\p{C}. ]$/u.test(part));

export const ITEM_ID = /^(app|theme|icons)_[0-9a-f]{16}$/;
export const HANDLE = /^[a-z0-9][a-z0-9-]{0,39}\/[a-z0-9][a-z0-9-]{0,39}$/;
export const STANDARD = 'saturn';
export const RECORD = 'store.json';

/**
 * @param {unknown} id
 * @param {'app' | 'theme' | 'icons'} kind
 * @returns {id is string}
 */
export const isItemId = (id, kind) => typeof id === 'string' && ITEM_ID.test(id) && id.startsWith(`${kind}_`);
const hasId = (x, kind) => isItemId(x?.id, kind);
const hasHandle = (x) => HANDLE.test(x?.handle ?? '');

/**
 * True when a site's own folder name looks like a store id of this kind (it starts with `app_`, `theme_` or `icons_`) but is not one.
 * @param {string} name
 * @param {'app' | 'theme' | 'icons'} kind
 * @returns {boolean}
 */
export const strayStoreId = (name, kind) => /^(app|theme|icons)_/.test(name) && !isItemId(name, kind);

const isAdd = (v) => isText(v?.label) && isText(v?.icon);
const lowerCase = (path) => path.normalize().toUpperCase().toLowerCase();
const isGoodFile = (f) => isText(f?.oid) && isPath(f?.path) && lowerCase(f.path) !== RECORD;
const hasFiles = (x) =>
  Array.isArray(x.files) &&
  x.files.length > 0 &&
  x.files.every(isGoodFile) &&
  new Set(x.files.map((f) => lowerCase(f.path))).size === x.files.length;

const APP_NAMES = [
  'app.json',
  'index.ts',
  'editor.ts',
  'texts.ts',
  'texts.json',
  'worker.js',
  'build.mjs',
  'after-build.ts',
  'hooks',
  ...APP_HOOKS.map((hook) => `hooks/${hook}.ts`),
  'slots',
  'blocks',
];
const isAppName = (f) =>
  APP_NAMES.every((name) => {
    const start = f.path.split('/').slice(0, name.split('/').length).join('/');
    return start === name || lowerCase(start) !== name;
  });

/**
 * @param {any} x
 * @param {number | readonly number[]} api The contract, or the contracts the editor reads.
 * @returns {boolean}
 */
export function validApp(x, api) {
  const apis = [api].flat();
  return (
    hasId(x, 'app') &&
    hasHandle(x) &&
    isText(x.version) &&
    apis.includes(x.api) &&
    [x.label, x.publisher, x.icon, x.hint].every(isText) &&
    hasFiles(x) &&
    x.files.every(isAppName) &&
    ['blocks', 'lists', 'kinds'].every((k) => Array.isArray(x.adds?.[k]) && x.adds[k].every(isAdd))
  );
}

/**
 * @param {any} x
 * @param {number} api
 * @returns {boolean}
 */
export function validTheme(x, api) {
  return hasId(x, 'theme') && hasHandle(x) && x.api === api && [x.version, x.name, x.author, x.icon].every(isText) && hasFiles(x);
}

/**
 * An icon pack of the store's catalog: SVG files and text, no code (docs/icon-pack-contract.md). A pack may lack icons, so the entry
 * does not list the names it covers; `samples` are five inline SVGs the editor draws without a second request.
 * @param {any} x
 * @param {number | readonly number[]} api The contract, or the contracts the editor reads.
 * @returns {boolean}
 */
export function validIconPack(x, api) {
  const apis = [api].flat();
  return (
    hasId(x, 'icons') &&
    hasHandle(x) &&
    apis.includes(x.api) &&
    [x.version, x.name, x.author, x.license].every(isText) &&
    hasFiles(x) &&
    x.files.some((f) => f.path === 'pack.json')
  );
}
