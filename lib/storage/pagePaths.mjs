import { DRAFTS } from '../versions.mjs';

export const PAGES = 'src/content/pages/';
export const POSTS = 'src/content/blog/';

/** Whether a path is a page or post file, or the waiting version of one: the files the database can hold. @param {string} path */
export const isPageFilePath = (path) =>
  path.endsWith('.md') &&
  (path.startsWith(PAGES) || path.startsWith(POSTS) || path.startsWith(`${DRAFTS}/pages/`) || path.startsWith(`${DRAFTS}/blog/`));
