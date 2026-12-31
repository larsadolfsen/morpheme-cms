import { DRAFTS } from '../versions.mjs';

export const PAGES = 'src/content/pages/';
export const POSTS = 'src/content/blog/';
export const FOOTER = 'src/data/footer.json';
export const SITE = 'src/data/site.json';
export const HEADERS = 'src/data/headers/';
export const MENUS = 'src/data/menus/';
const PROMOTIONS = 'src/data/promotions/';
/** The file of a promotion on a site without a database. @param {string} id */
export const promotionPath = (id) => `${PROMOTIONS}${id}.json`;
/** Whether a path is the file of a promotion. @param {string | undefined} path */
export const isPromotionPath = (path) => !!path?.startsWith(PROMOTIONS);
export const COOKIES = 'src/data/cookie-list';
/** Whether a path is an uploaded file, which the site's file storage keeps and not the repository. @param {unknown} path */
export const isUploadPath = (path) => typeof path === 'string' && path.startsWith('public/media/');
/** An id that can be a file's name. */
export const SAFE_ID = /^[A-Za-z0-9_-]+$/;

/** Where the waiting version of a data file is kept. @param {string} path */
export const draftOf = (path) => `${DRAFTS}/${path.replace(/^src\//, '')}`;

/** The data file a path is, or is the waiting version of. @param {string} path */
export const liveOf = (path) => (path.startsWith(`${DRAFTS}/`) ? `src/${path.slice(DRAFTS.length + 1)}` : path);

/**
 * Whether a path is a data file that holds documents, or the waiting version of one: the headers, the menus, the promotions, the
 * footer, the colors and the site's pointers.
 *
 * @param {string} path @param {string} [colors] the path of the site's colors file
 */
export const isDataFilePath = (path, colors) => {
  const live = liveOf(path);
  if (live === FOOTER || live === SITE || live === colors) return true;
  return [HEADERS, MENUS, PROMOTIONS].some(
    (folder) => live.startsWith(folder) && live.endsWith('.json') && SAFE_ID.test(live.slice(folder.length, -'.json'.length)),
  );
};

const NOT_DOCUMENTS = new Set(['apps', 'categories', 'cookie-list', 'files', 'headers', 'menus', 'popups', 'promotions', 'testimonials']);

/**
 * The folder of a type's documents, the type in the plural like `src/data/local-businesses/`, or nothing when the type's name
 * can't be a folder or the folder holds something else.
 *
 * @param {string} type
 */
export const documentFolder = (type) => {
  if (!/^[A-Z][A-Za-z0-9]{0,63}$/.test(type)) return undefined;
  const name = type.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  const plural = /[^aeiou]y$/.test(name) ? `${name.slice(0, -1)}ies` : /(s|x|z|ch|sh)$/.test(name) ? `${name}es` : `${name}s`;
  return NOT_DOCUMENTS.has(plural) ? undefined : `src/data/${plural}/`;
};

/** Whether a path may be a document's file in a type's folder, or its waiting version. @param {string} path */
export const isDocumentPath = (path) => {
  const folder = liveOf(path).match(/^src\/data\/([^/]+)\/[^/]+\.json$/)?.[1];
  return !!folder && !NOT_DOCUMENTS.has(folder);
};

/** Whether a path is a page or post file, or the waiting version of one: the files the database can hold. @param {string} path */
export const isPageFilePath = (path) =>
  path.endsWith('.md') &&
  (path.startsWith(PAGES) || path.startsWith(POSTS) || path.startsWith(`${DRAFTS}/pages/`) || path.startsWith(`${DRAFTS}/blog/`));

/** The page file a page or post document is saved as: its address as the file's name. @param {Record<string, any>} document */
export const livePathOf = (document) => {
  const slug = document.url.replace(/^\/|\/$/g, '');
  return `${document['@type'] === 'BlogPosting' ? POSTS : PAGES}${slug === '' ? 'home' : slug}.md`;
};

/** @param {unknown} path @param {string} folder @returns {boolean} */
export const isJsonIn = (path, folder) =>
  typeof path === 'string' && path.slice(0, path.lastIndexOf('/')) === folder && path.endsWith('.json') && !path.endsWith('/.json');
