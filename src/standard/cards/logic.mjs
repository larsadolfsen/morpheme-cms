import { ratioOf, splitPicture } from '../../../lib/crop.mjs';

export const DEFAULT_RATIO = '3:2';

export const ASPECTS = ['9:16', '2:3', '3:4', '4:5', '1:1', '4:3', '3:2', '16:9'];

export const DEFAULT_ASPECT = '1:1';
export const aspectProp = (aspect, fallback = DEFAULT_ASPECT) => (ASPECTS.includes(aspect) ? aspect : fallback);

export const VIDEO_ASPECT = '16:9';

export const ratioProp = (props) => (ratioOf(props.ratio) ? String(props.ratio) : DEFAULT_RATIO);

export function cutOf(address, ratio) {
  const { src, format, crop } = splitPicture(address);
  return { src, ...(crop && format === ratio ? { crop } : {}) };
}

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
