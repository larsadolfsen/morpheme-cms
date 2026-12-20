import { FIXED_ROWS } from './storage.mjs';

export const PAGES_TAG = 'morpheme-pages';
export const PAGE_MAX_AGE = 3600;

const GLOBALS = new Set(FIXED_ROWS.map(([id]) => id));

/**
 * The cache tags to clear once these rows are published. A page carries the tag of each row it reads, and every page carries
 * `PAGES_TAG`, so a global (the header, the menus, the footer, the site) clears every page that draws it.
 * @param {string[]} ids
 */
export function tagsToClear(ids) {
  return ids.some((id) => GLOBALS.has(id)) ? [...new Set([...ids, PAGES_TAG])] : ids;
}
