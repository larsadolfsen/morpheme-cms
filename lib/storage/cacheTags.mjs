import { FIXED_ROWS } from './storage.mjs';

export const PAGES_TAG = 'morpheme-pages';
export const LISTS_TAG = 'morpheme-lists';
export const PAGE_MAX_AGE = 3600;
export const PURGE_TAGS_MAX = 100;
export const PAGE_TAGS_MAX = 900;

const GLOBALS = new Set(FIXED_ROWS.map(([id]) => id));

/** The tag of one address, for a page that looked it up, found or not. @param {string} path */
export const addressTag = (path) => `at:${encodeURIComponent(path)}`;

/**
 * The cache tags of a drawn page: `PAGES_TAG` and what it read. Cloudflare purges by no more than 1,000 tags of a response, so a
 * page that read more than that is cleared by every change instead.
 * @param {string[]} read
 */
export function pageTags(read) {
  const tags = [...new Set([PAGES_TAG, ...read])];
  return tags.length > PAGE_TAGS_MAX ? [PAGES_TAG, LISTS_TAG] : tags;
}

/**
 * The cache tags to clear once these rows change on the frontend: their `@id`s, their addresses, `LISTS_TAG` for every page
 * that looked through pages or posts, and `PAGES_TAG` for a global or a promotion. A Worker's purge takes 100 tags in a request and five
 * requests a minute, so more tags than that clear every page by `PAGES_TAG` alone.
 * @param {string[]} ids
 * @param {string[]} [addresses] the current, published and previous addresses of the pages and posts among them
 * @param {Set<string>} [promotions] the `@id`s of the site's promotions
 */
export function tagsToClear(ids, addresses = [], promotions = new Set()) {
  const every = ids.some((id) => GLOBALS.has(id) || promotions.has(id)) ? [PAGES_TAG] : [];
  return capped([...new Set([...ids, ...addresses.map(addressTag), LISTS_TAG, ...every])]);
}

/** @param {string[]} tags */
export const capped = (tags) => (tags.length > PURGE_TAGS_MAX ? [PAGES_TAG] : tags);
