// The arithmetic of the Lightbox (Lightbox.tsx, lightboxControl.ts), as pure functions so node --test can run them: which image the swipe track shows,
// the next index and the count that is announced.

/**
 * The index of the image a swipe track shows: its scroll position over the width of one image, rounded, kept among the images. The track of a
 * right-to-left page scrolls into negative positions: only the distance counts.
 * @param {number} scrollLeft
 * @param {number} width The width of the track (one image's width).
 * @param {number} total
 * @returns {number}
 */
export function indexAt(scrollLeft, width, total) {
  if (!(width > 0) || !(total > 0)) return 0;
  return Math.min(total - 1, Math.max(0, Math.round(Math.abs(scrollLeft) / width)));
}

/**
 * The index `delta` images on, kept among the images (the first has no image before it, the last none after it).
 * @param {number} index
 * @param {number} delta
 * @param {number} total
 * @returns {number}
 */
export const moved = (index, delta, total) => Math.min(Math.max(total - 1, 0), Math.max(0, index + delta));

/**
 * The count that is announced ("3 of 12"): the site's text with `{index}` and `{total}` where the numbers go; the index counts from 1.
 * @param {string} template
 * @param {number} index From 0.
 * @param {number} total
 * @returns {string}
 */
export const countText = (template, index, total) => template.replaceAll('{index}', String(index + 1)).replaceAll('{total}', String(total));

/**
 * Whether a tap is the second of a double tap: a quick tap near the one before it. Material 3 prints no times or distances ("Two quick taps", Gestures), so the
 * limits are the caller's.
 * @param {{ time: number, x: number, y: number } | null | undefined} previous The tap before, if any.
 * @param {{ time: number, x: number, y: number }} tap
 * @param {number} within The longest time between the two taps (ms).
 * @param {number} near The longest distance between the two taps (px).
 * @returns {boolean}
 */
export function isDoubleTap(previous, tap, within, near) {
  if (!previous) return false;
  return tap.time - previous.time <= within && Math.hypot(tap.x - previous.x, tap.y - previous.y) <= near;
}

/**
 * Where a point is along one side of an image, as a percentage of that side, kept inside the image: the zoom's fixed point (`transform-origin`), so
 * the point tapped stays under the finger as the image grows.
 * @param {number} point The position along the side (px, in the page's window).
 * @param {number} start Where the image's side starts (px, in the page's window).
 * @param {number} size The image's side (px).
 * @returns {number}
 */
export function originPercent(point, start, size) {
  if (!(size > 0)) return 50;
  return Math.min(100, Math.max(0, ((point - start) / size) * 100));
}

/**
 * How many times larger than it is shown an image can be drawn without going beyond its own size ("Zoom goes from fit to the image's own size, never
 * beyond it"): its width in pixels over the width it is shown at. Less than 1 never happens: a shown image is not zoomed out.
 * @param {number} naturalWidth
 * @param {number} shownWidth
 * @returns {number}
 */
/** The width in pixels of the largest copy of an image: the widest `w` of its srcset, or its natural width when it has none. (A srcset's `naturalWidth`
 * is in CSS pixels at the density the browser picked, so it is not the file's width.) */
export function copyWidth(srcset, naturalWidth) {
  const widths = String(srcset ?? '')
    .split(',')
    .map((candidate) => /\s(\d+)w\s*$/.exec(candidate.trim()))
    .filter(Boolean)
    .map((match) => Number(match[1]));
  return widths.length ? Math.max(...widths) : naturalWidth;
}

export function zoomLimit(naturalWidth, shownWidth) {
  if (!(naturalWidth > 0) || !(shownWidth > 0)) return 1;
  return Math.max(1, naturalWidth / shownWidth);
}
