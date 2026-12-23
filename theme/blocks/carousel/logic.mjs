export const BASE_SIZES = '(min-width: 600px) 352px, 100vw';
const PAGE = 'min(100vw, 72rem)';
const NARROW = '100vw - 2rem';

const ENTRIES = {
  'multi-browse': [[null, '12.5rem']],
  uncontained: [
    ['(min-width: 840px)', `(${PAGE} - 5rem) / 3`],
    ['(min-width: 616px)', '(100vw - 4rem) / 2'],
    [null, `(${NARROW}) * 0.86`],
  ],
};

export const LAYOUTS = Object.keys(ENTRIES);

/** `sizes` of an image in `layout`; the base value for any other. `crop`: the part of the image shown, as percent of its width: the image is drawn that much wider than its box.
 * @param {string} layout @param {{ crop?: number }} [options] @returns {string} */
export function sizesOf(layout, { crop } = {}) {
  const entries = ENTRIES[layout];
  if (!entries) return BASE_SIZES;
  const scale = crop && crop > 0 && crop < 100 ? Math.round((100 / crop) * 100) / 100 : 1;
  const length = (size) => (scale !== 1 ? `calc(${size} * ${scale})` : /[ ]/.test(size) ? `calc(${size})` : size);
  return entries.map(([media, size]) => `${media ? `${media} ` : ''}${length(size)}`).join(', ');
}

export const EAGER_IMAGES = 3;

/** The loading attributes of a carousel's image: `rank` is its place among the images of a carousel at the top of the page (-1 elsewhere). The first is eager with high priority, as it
 * is the page's largest image and the browser would otherwise find it late; the next ones the first screen shows are eager too; every other is lazy. `decoding` stays async.
 * @param {number} rank @returns {{ loading: 'eager' | 'lazy'; fetchPriority: 'high' | undefined }} */
export const loadingOf = (rank) =>
  rank === 0
    ? { loading: 'eager', fetchPriority: 'high' }
    : { loading: rank > 0 && rank < EAGER_IMAGES ? 'eager' : 'lazy', fetchPriority: undefined };
