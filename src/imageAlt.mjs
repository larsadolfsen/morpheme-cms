/**
 * @typedef {{ alt?: string; decorative?: boolean }} AltUse An image in use: its own text, and whether it is marked decorative there.
 * @typedef {{ alt?: string; decorative?: boolean }} AltBase What the Library's record of the image holds.
 * @typedef {{ alt: string; decorative: boolean; from: 'use' | 'library' | 'none' }} AltResolved `alt` is what to draw (the empty string for a decorative image or none); `from` says where it came from.
 */

/**
 * The text an image in use is drawn with.
 * @param {AltUse} use
 * @param {AltBase | undefined} [base]
 * @returns {AltResolved}
 */
export function resolveAlt(use, base) {
  if (use.decorative) return { alt: '', decorative: true, from: 'use' };
  const own = use.alt?.trim();
  if (own) return { alt: own, decorative: false, from: 'use' };
  if (base?.decorative) return { alt: '', decorative: true, from: 'library' };
  const library = base?.alt?.trim();
  if (library) return { alt: library, decorative: false, from: 'library' };
  return { alt: '', decorative: false, from: 'none' };
}

/**
 * The alt text and the decorative mark of an image a page uses: its own, else its media record's.
 * @param {Record<string, any>} use
 * @param {Record<string, any>} [record]
 * @returns {{ alt: string, decorative: boolean }}
 */
export const altInUse = (use, record) => ({
  alt: use.description ?? record?.description ?? '',
  decorative: use.decorative ?? record?.decorative ?? false,
});

/**
 * An image a page uses with everything it shows, so a save stores all of it, also what came from its media record.
 * @param {Record<string, any>} use
 * @param {Record<string, any>} [record]
 * @returns {Record<string, any>}
 */
export const wholeImage = (use, record) => {
  const { alt, decorative } = altInUse(use, record);
  return { ...use, contentUrl: use.contentUrl ?? record?.contentUrl, description: alt, decorative };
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

/**
 * The Library's text to show greyed in an alt text field of a use, or undefined: only while the field is empty and the image has a text
 * (a decorative image has none to show).
 * @param {AltBase | undefined} library
 * @param {string} typed What the use's field holds now.
 * @returns {string | undefined}
 */
export const shownLibraryAlt = (library, typed) =>
  !typed.trim() && !library?.decorative && library?.alt?.trim() ? library.alt.trim() : undefined;

/**
 * The Library's text for an image as the `alt` part of an image view: its text, or "" when the Library marks it decorative, else nothing,
 * so a use's own text spread after it replaces it.
 * @param {AltBase | undefined} library
 * @returns {{ alt?: string }}
 */
export const libraryAltPart = (library) => (library?.decorative ? { alt: '' } : library?.alt?.trim() ? { alt: library.alt.trim() } : {});
