import { FIXED_ROWS } from './storage.mjs';

export const PAGES_TAG = 'morpheme-pages';
export const LISTS_TAG = 'morpheme-lists';
export const PAGE_MAX_AGE = 3600;
export const PURGE_TAGS_MAX = 100;

const GLOBALS = new Set(FIXED_ROWS.map(([id]) => id));

/**
 * The cache tags to clear once these rows change on the frontend. Every drawn page carries `PAGES_TAG` and `LISTS_TAG`, because each
 * reads other rows (menus, breadcrumbs, lists), so every change to what's live clears them all; a page from a row also carries the
 * tag of each row of its own text. A Worker's purge takes
 * 100 tags in a request and five requests a minute, so more tags than that clear every page by `PAGES_TAG` alone.
 * @param {string[]} ids
 */
export function tagsToClear(ids) {
  return capped([...new Set([...ids, LISTS_TAG, ...(ids.some((id) => GLOBALS.has(id)) ? [PAGES_TAG] : [])])]);
}

/** @param {string[]} tags */
export const capped = (tags) => (tags.length > PURGE_TAGS_MAX ? [PAGES_TAG] : tags);
