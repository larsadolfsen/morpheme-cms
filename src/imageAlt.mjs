import { decorativeOf } from '../lib/crop.mjs';

/**
 * @typedef {{ alt?: string; decorative?: boolean }} AltUse An image in use: its text, and whether it is marked decorative there.
 * @typedef {{ alt?: string; decorative?: boolean }} AltBase What the Library's record of the image holds, copied to each new use.
 * @typedef {{ alt: string; decorative: boolean }} AltResolved `alt` is the empty string for a decorative image and for one without a text.
 */

/**
 * The text an image in use is drawn with: its own, never the Library's.
 * @param {AltUse} use
 * @returns {AltResolved}
 */
export const resolveAlt = ({ alt, decorative }) =>
  decorative ? { alt: '', decorative: true } : { alt: alt?.trim() ?? '', decorative: false };

/**
 * The text an image in a block is drawn with. Its address can hold the decorative mark.
 * @param {string} address
 * @param {string} [alt]
 */
export const altAt = (address, alt) => resolveAlt({ alt, decorative: decorativeOf(address).decorative }).alt;

/**
 * What a new use of an image starts with: the Library's text, or that the image is decorative.
 * @param {AltBase | undefined} library
 * @returns {AltResolved}
 */
export const copiedAlt = (library) => resolveAlt(library ?? {});

/**
 * The alt text and the decorative mark of an image a page uses.
 * @param {Record<string, any>} use
 * @returns {AltResolved}
 */
export const altInUse = (use) => ({ alt: use.description ?? '', decorative: use.decorative ?? false });

/**
 * An image a page uses with everything a save stores of it. Its address comes from its media record when the use has none.
 * @param {Record<string, any>} use
 * @param {Record<string, any>} [record]
 * @returns {Record<string, any>}
 */
export const wholeImage = (use, record) => {
  const { alt, decorative } = altInUse(use);
  return { ...use, contentUrl: use.contentUrl ?? record?.contentUrl, description: alt, decorative };
};

/**
 * An image or a video a page uses, filled in from its media record. An image's alt text and decorative mark are the use's own.
 * @param {Record<string, any>} use
 * @param {Record<string, any>} record
 * @returns {Record<string, any>}
 */
export const filledImage = (use, record) => {
  if (record['@type'] !== 'ImageObject') return { ...record, ...use };
  const { description: _description, decorative: _decorative, ...file } = record;
  return { ...file, ...use };
};

/**
 * What the Library's records hold for an image address: the record whose `src` is the address, without its format, crop and mark
 * (`#…`, lib/crop.mjs). Undefined when there is no record or it has no text.
 * @param {{ record: { src: string; alt?: string; decorative?: boolean } }[]} records
 * @param {string | undefined} address
 * @returns {AltBase | undefined}
 */
export function libraryAltOf(records, address) {
  if (!address) return undefined;
  const src = String(address).split('#')[0];
  const found = records.find((stored) => stored.record.src === src)?.record;
  if (!found || (!found.alt && !found.decorative)) return undefined;
  return { ...(found.alt ? { alt: found.alt } : {}), ...(found.decorative ? { decorative: true } : {}) };
}
