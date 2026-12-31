import { SIZES } from '../../../lib/breakpoints.mjs';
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

/** @typedef {'Top' | 'Leading' | 'Trailing'} MediaPlacement */

const PLACEMENTS = /** @type {const} */ (['Top', 'Leading', 'Trailing']);

/**
 * @param {Record<string, any>} props
 * @returns {{ mediaPlacement?: MediaPlacement, mediaPlacementFrom?: { large?: MediaPlacement, extraLarge?: MediaPlacement } }}
 */
export function mediaPlacementOf(props) {
  /** @param {import('../../../lib/breakpoints.mjs').Breakpoint} size */
  const at = (size) =>
    SIZES.slice(0, SIZES.indexOf(size) + 1)
      .map((name) => props.breakpoints?.[name]?.mediaPlacement)
      .findLast((placement) => PLACEMENTS.includes(placement)) ??
    PLACEMENTS.find((placement) => placement === props.mediaPlacement) ??
    'Top';
  const [expanded, large, extraLarge] = [at('expanded'), at('large'), at('extraLarge')];
  const from = { ...(large === expanded ? {} : { large }), ...(extraLarge === large ? {} : { extraLarge }) };
  return {
    ...(expanded === 'Top' ? {} : { mediaPlacement: expanded }),
    ...(Object.keys(from).length ? { mediaPlacementFrom: from } : {}),
  };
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
