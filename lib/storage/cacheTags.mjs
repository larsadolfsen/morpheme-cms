import { FIXED_ROWS } from './storage.mjs';

export const PAGES_TAG = 'morpheme-pages';
export const PAGE_MAX_AGE = 3600;
export const PURGE_TAGS_MAX = 100;

const GLOBALS = new Set(FIXED_ROWS.map(([id]) => id));

/**
 * The cache tags to clear once these rows are published. A page carries the tag of each row it reads, and every page carries
 * `PAGES_TAG`, so a global (the header, the menus, the footer, the site) clears every page that draws it. A Worker's purge takes
 * 100 tags in a request and five requests a minute, so more tags than that clear every page by `PAGES_TAG` alone.
 * @param {string[]} ids
 */
export function tagsToClear(ids) {
  return capped(ids.some((id) => GLOBALS.has(id)) ? [...new Set([...ids, PAGES_TAG])] : ids);
}

/** The tags a purge request takes: more than `PURGE_TAGS_MAX` clear every page by the one tag they all carry. @param {string[]} tags */
export const capped = (tags) => (tags.length > PURGE_TAGS_MAX ? [PAGES_TAG] : tags);
