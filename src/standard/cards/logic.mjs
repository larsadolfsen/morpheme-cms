export const OPENS = ['none', 'lightbox', 'gallery', 'link'];

const THEME_DEFAULT = 'lightbox';

/**
 * @param {unknown} setting
 * @returns {'none' | 'lightbox' | 'link'}
 */
export function opensOf(setting) {
  const way = OPENS.find((o) => o === setting) ?? THEME_DEFAULT;
  return way === 'gallery' ? 'lightbox' : way;
}

/**
 * @param {unknown} value
 * @returns {string[]}
 */
export const keywordList = (value) =>
  (typeof value === 'string' ? value.split(',') : Array.isArray(value) ? value : [])
    .filter((keyword) => typeof keyword === 'string')
    .map((keyword) => keyword.trim())
    .filter(Boolean);

/**
 * @param {{ keywords?: string[] }[]} entries
 * @returns {string[]}
 */
export const keywordsOf = (entries) => [...new Set(entries.flatMap((entry) => entry.keywords ?? []))];
