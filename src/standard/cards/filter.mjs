/** @typedef {{ keywords: string[] }} Keyworded */

const FRAGMENT = /(?:^#?|&)keywords=([^&]*)/;

/** @param {string} hash */
export const isOtherFragment = (hash) => hash.length > 1 && !FRAGMENT.test(hash);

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

/**
 * @template {Keyworded} T
 * @param {T[]} entries
 * @param {string[]} chosen
 * @returns {T[]}
 */
export const matching = (entries, chosen) =>
  chosen.length ? entries.filter((entry) => chosen.every((keyword) => entry.keywords.includes(keyword))) : entries;

/**
 * @param {Keyworded[]} entries
 * @param {string[]} chosen
 * @param {string[]} [all]
 * @returns {string[]}
 */
export function disabledKeywords(entries, chosen, all = keywordsOf(entries)) {
  return all.filter((keyword) => !chosen.includes(keyword) && !matching(entries, [...chosen, keyword]).length);
}

/**
 * @param {string[]} chosen
 * @param {string} keyword
 * @returns {string[]}
 */
export const toggled = (chosen, keyword) => (chosen.includes(keyword) ? chosen.filter((k) => k !== keyword) : [...chosen, keyword]);

/**
 * @param {string} hash
 * @param {string[]} known
 * @returns {string[]}
 */
export function chosenFrom(hash, known) {
  const value = FRAGMENT.exec(hash)?.[1] ?? '';
  const decoded = value.split(',').map((keyword) => {
    try {
      return decodeURIComponent(keyword.trim());
    } catch {
      return '';
    }
  });
  return [...new Set(decoded)].filter((keyword) => keyword && known.includes(keyword));
}

/**
 * @param {string[]} chosen
 * @returns {string}
 */
export const fragmentOf = (chosen) => (chosen.length ? `keywords=${chosen.map(encodeURIComponent).join(',')}` : '');
