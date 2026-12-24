import { DRAFTS } from '../versions.mjs';

export const PAGES = 'src/content/pages/';
export const POSTS = 'src/content/blog/';
export const FOOTER = 'src/data/footer.json';

/** Whether a path is a page or post file, or the waiting version of one: the files the database can hold. @param {string} path */
export const isPageFilePath = (path) =>
  path.endsWith('.md') &&
  (path.startsWith(PAGES) || path.startsWith(POSTS) || path.startsWith(`${DRAFTS}/pages/`) || path.startsWith(`${DRAFTS}/blog/`));

/** The page file a page or post document is saved as: its address as the file's name. @param {Record<string, any>} document */
export const livePathOf = (document) => {
  const slug = document.url.replace(/^\/|\/$/g, '');
  return `${document['@type'] === 'BlogPosting' ? POSTS : PAGES}${slug === '' ? 'home' : slug}.md`;
};
