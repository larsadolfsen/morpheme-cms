/** @typedef {{ keywords: string[] }} Keyworded An entry of the block, with the `keywords` of its image. */

/**
 * The keywords the entries have, each once, in the order they first come.
 * @param {Keyworded[]} entries
 * @returns {string[]}
 */
export const keywordsOf = (entries) => [...new Set(entries.flatMap((entry) => entry.keywords))];

/**
 * The entries that have all of the chosen keywords (all of them when none is chosen).
 * @template {Keyworded} T
 * @param {T[]} entries
 * @param {string[]} chosen
 * @returns {T[]}
 */
export const matching = (entries, chosen) =>
  chosen.length ? entries.filter((entry) => chosen.every((keyword) => entry.keywords.includes(keyword))) : entries;

/**
 * The keywords a visitor cannot add to the chosen ones, because no entry would be left: shown disabled, so a tap can never empty the block.
 * A chosen keyword is never disabled (it can always be taken off).
 * @param {Keyworded[]} entries
 * @param {string[]} chosen
 * @param {string[]} [all] The keywords in the filter; the entries' own by default.
 * @returns {string[]}
 */
export function disabledKeywords(entries, chosen, all = keywordsOf(entries)) {
  return all.filter((keyword) => !chosen.includes(keyword) && !matching(entries, [...chosen, keyword]).length);
}

/**
 * The chosen keywords with `keyword` taken off when it is chosen, else added at the end.
 * @param {string[]} chosen
 * @param {string} keyword
 * @returns {string[]}
 */
export const toggled = (chosen, keyword) => (chosen.includes(keyword) ? chosen.filter((k) => k !== keyword) : [...chosen, keyword]);

/**
 * The keywords in a page address's fragment (`#keywords=sea,food`), the known ones only, each once, in the order they are written.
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
 * The fragment for the chosen keywords: "keywords=sea,food", or '' for none (so the address has no fragment).
 * @param {string[]} chosen
 * @returns {string}
 */
export const fragmentOf = (chosen) => (chosen.length ? `keywords=${chosen.map(encodeURIComponent).join(',')}` : '');
