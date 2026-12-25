import { DRAFTS } from '../versions.mjs';

export const PAGES = 'src/content/pages/';
export const POSTS = 'src/content/blog/';
export const FOOTER = 'src/data/footer.json';
export const SITE = 'src/data/site.json';
export const HEADERS = 'src/data/headers/';
export const MENUS = 'src/data/menus/';
/** An id that can be a file's name. */
export const SAFE_ID = /^[A-Za-z0-9_-]+$/;

/** Where the waiting version of a data file is kept. @param {string} path */
export const draftOf = (path) => `${DRAFTS}/${path.replace(/^src\//, '')}`;

/** The data file a path is, or is the waiting version of. @param {string} path */
export const liveOf = (path) => (path.startsWith(`${DRAFTS}/`) ? `src/${path.slice(DRAFTS.length + 1)}` : path);

/**
 * Whether a path is a data file that holds documents, or the waiting version of one: the headers, the menus, the footer, the
 * colors and the site's pointers.
 *
 * @param {string} path @param {string} [colors] the path of the site's colors file
 */
export const isDataFilePath = (path, colors) => {
  const live = liveOf(path);
  if (live === FOOTER || live === SITE || live === colors) return true;
  return [HEADERS, MENUS].some(
    (folder) => live.startsWith(folder) && live.endsWith('.json') && SAFE_ID.test(live.slice(folder.length, -'.json'.length)),
  );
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
