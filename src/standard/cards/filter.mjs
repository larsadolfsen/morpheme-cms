/** @typedef {{ keywords: string[] }} Keyworded */

/**
 * @param {Keyworded[]} entries
 * @returns {string[]}
 */
export const keywordsOf = (entries) => [...new Set(entries.flatMap((entry) => entry.keywords))];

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
  const value = /(?:^#?|&)keywords=([^&]*)/.exec(hash)?.[1] ?? '';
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
