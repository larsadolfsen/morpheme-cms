/** The alt text and the decorative mark an image has where a page uses it: its own, else its media record's.
 * @param {Record<string, any>} use @param {Record<string, any>} [record] @returns {{ alt: string, decorative: boolean }} */
export const altOf = (use, record) => ({
  alt: use.description ?? record?.description ?? '',
  decorative: use.decorative ?? record?.decorative ?? false,
});

/** An image in use with another alt text or decorative mark, each stored only where it differs from the media record's.
 * @param {Record<string, any>} use @param {Record<string, any> | undefined} record
 * @param {{ alt?: string, decorative?: boolean }} changed @returns {Record<string, any>} */
export function withAlt({ description, decorative, ...use }, record, changed) {
  const now = { ...altOf({ description, decorative }, record), ...changed };
  const base = altOf({}, record);
  return {
    ...use,
    ...(now.alt !== base.alt && { description: now.alt }),
    ...(now.decorative !== base.decorative && { decorative: now.decorative }),
  };
}
