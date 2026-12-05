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
 * The picture an image draws inside its box with `object-fit: contain` (and the default `object-position`, the middle): the largest size of its own proportions that fits the box,
 * centred in it. A box of another proportion than the image (a portrait image in a box as wide as the window) has bars at its sides or above and below, so the picture is smaller than
 * the box on one axis; the zoom's limit, the point it grows from and the edges that leave no gap are the picture's, not the box's. An image that has not loaded has no size: the picture is the box.
 * @param {number} naturalWidth The image's own width, or any width of its proportions (px).
 * @param {number} naturalHeight The image's own height, in the same unit as its width.
 * @param {number} boxWidth The box's width (px).
 * @param {number} boxHeight The box's height (px).
 * @returns {{ x: number, y: number, width: number, height: number }} The picture's start from the box's (`x`, `y`) and its size (px).
 */
export function containFit(naturalWidth, naturalHeight, boxWidth, boxHeight) {
  if (!(naturalWidth > 0) || !(naturalHeight > 0)) return { x: 0, y: 0, width: boxWidth, height: boxHeight };
  const fit = Math.min(boxWidth / naturalWidth, boxHeight / naturalHeight);
  const width = naturalWidth * fit;
  const height = naturalHeight * fit;
  return { x: (boxWidth - width) / 2, y: (boxHeight - height) / 2, width, height };
}

/** The largest copy of an image: the address and width in pixels (the widest `w`) of the candidate of its srcset that is widest, or null when the srcset has no width candidate. (A srcset's `naturalWidth`
 * is in CSS pixels at the density the browser picked, so it is not the file's width.)
 * @param {string | undefined} srcset
 * @returns {{ src: string, width: number } | null}
 */
export function largestCopy(srcset) {
  let largest = null;
  for (const candidate of String(srcset ?? '').split(',')) {
    const match = /^(\S+)\s+(\d+)w$/.exec(candidate.trim());
    if (match && (!largest || Number(match[2]) > largest.width)) largest = { src: match[1], width: Number(match[2]) };
  }
  return largest;
}

/** The width in pixels of the largest copy of an image: that of `largestCopy`, or its natural width when the srcset has none. */
export function copyWidth(srcset, naturalWidth) {
  return largestCopy(srcset)?.width ?? naturalWidth;
}

/**
 * How many times larger than it is shown an image can be drawn without going beyond its own size ("Zoom goes from fit to the image's own size, never
 * beyond it"): its width in pixels over the width it is shown at. Less than 1 never happens: a shown image is not zoomed out.
 * @param {number} naturalWidth
 * @param {number} shownWidth
 * @returns {number}
 */
export function zoomLimit(naturalWidth, shownWidth) {
  if (!(naturalWidth > 0) || !(shownWidth > 0)) return 1;
  return Math.max(1, naturalWidth / shownWidth);
}

/**
 * Where a zoomed image sits along one axis after a drag: where it was (`start`, the pan in px) moved by the drag (`delta`), kept so the image's edges leave no gap
 * inside the viewport (M3, Zooming & panning: "People should be able to swipe, scroll, or click and drag to pan zoomed-in content"; it prints no limit, so the image
 * stops at its edge as every viewer does). An image that is not larger than the viewport on this axis has nothing to pan: it stays at 0. An image that left a gap
 * before the drag (the zoom round a point near the edge of a small image) is never pushed further from the viewport's edges, so it does not jump when the drag starts.
 * @param {number} start The pan (px) when the drag started.
 * @param {number} delta The distance the pointer moved (px).
 * @param {number} base Where the zoomed image's side starts with no pan (px, in the page's window).
 * @param {number} size The zoomed image's side (px).
 * @param {number} viewStart Where the viewport's side starts (px, in the page's window).
 * @param {number} viewSize The viewport's side (px).
 * @returns {number} The pan (px).
 */
export function panned(start, delta, base, size, viewStart, viewSize) {
  if (!(size > viewSize)) return 0;
  // The pans that leave the image's start edge at or before the viewport's start (the greatest) and its end edge at or after the viewport's end (the least).
  const most = viewStart - base;
  const least = viewStart + viewSize - (base + size);
  return Math.min(Math.max(start + delta, Math.min(least, start)), Math.max(most, start));
}

/**
 * The zoom a pinch has reached: the zoom it started at, times how much the two fingers (or the two points of a touchpad) have moved apart, kept from fit (1) to
 * `limit` (the image's own size, `zoomLimit`). Material 3 prints no limit for a pinch ("People can scale surfaces", Gestures, Pinch), so the image's own size is the
 * one the double tap uses, only without that gesture's 2x cap. The zoom is measured from where the pinch began, so a pinch held past the limit comes back as soon as
 * the fingers do not go further.
 * @param {number} start The zoom when the pinch began (1 at fit).
 * @param {number} startSpan The distance between the two points when the pinch began (px).
 * @param {number} span The distance between them now (px).
 * @param {number} limit
 * @returns {number}
 */
export function pinchScale(start, startSpan, span, limit) {
  const to = startSpan > 0 ? start * (span / startSpan) : start;
  return Math.min(Math.max(1, limit), Math.max(1, to));
}

/**
 * The zoom a touchpad's pinch has reached. A two-finger pinch on a touchpad reaches a page as `wheel` events with `ctrlKey` set and the distance in `deltaY`
 * (negative is outward): the zoom changes by a constant factor per pixel, so equal moves of the fingers give equal ratios in both directions. Kept from fit to `limit`.
 * @param {number} scale The zoom now.
 * @param {number} delta The wheel's `deltaY`, in pixels.
 * @param {number} perFactor The distance (px) that changes the zoom by the factor e (about 2.7).
 * @param {number} limit
 * @returns {number}
 */
export function wheelScale(scale, delta, perFactor, limit) {
  return Math.min(Math.max(1, limit), Math.max(1, scale * Math.exp(-delta / perFactor)));
}

/**
 * The pan (px) an image needs to keep the same place when the point its zoom grows from moves (`transform-origin`): the image's start edge is
 * `layout + pan + origin * (1 - scale)`, so moving the origin from `from` to `to` (px from the image's own start, in its layout box) changes the pan by `(from - to) * (1 - scale)`.
 * @param {number} pan The pan with the old origin (px).
 * @param {number} scale The zoom (1 is fit).
 * @param {number} from The old origin (px from the image's start).
 * @param {number} to The new origin (px from the image's start).
 * @returns {number} The pan with the new origin (px).
 */
export const reanchored = (pan, scale, from, to) => pan + (from - to) * (1 - scale);

/**
 * Where a zoomed image sits along one axis during a pinch: the pan it is asked for (`wanted`: the pan it had, moved by the centre of the pinch), kept so the image leaves no gap in
 * the viewport (larger than the viewport it covers it, so its start edge is at or before the viewport's start and its end edge at or after the viewport's end; smaller
 * than the viewport it stays inside it). `panned` is for a drag, where the image keeps its size: it never pulls a gap closed, which a shrinking pinch opens, so the pinch has this clamp.
 * @param {number} wanted The pan asked for (px).
 * @param {number} pivot Where the point the zoom grows from is in the page's window with no pan (px).
 * @param {number} fraction The point the zoom grows from, as a fraction of the image's side (0 to 1).
 * @param {number} size The zoomed image's side (px).
 * @param {number} viewStart Where the viewport's side starts (px, in the page's window).
 * @param {number} viewSize The viewport's side (px).
 * @returns {number} The pan (px).
 */
export function pinchPan(wanted, pivot, fraction, size, viewStart, viewSize) {
  // The image's start edge is `pivot + pan - fraction * size`, its end edge that plus `size`: the pans that put them at the viewport's edges.
  const atStart = viewStart + fraction * size - pivot;
  const atEnd = viewStart + viewSize - (1 - fraction) * size - pivot;
  return Math.min(Math.max(wanted, Math.min(atStart, atEnd)), Math.max(atStart, atEnd));
}

/**
 * The zoom a press of + or - reaches. The step is the double tap's: fit (1) and `step` times fit, never beyond the image's own size (`limit`, `zoomLimit`), so + goes from fit to the
 * smaller of `step` and `limit` and - goes back to fit. Material 3 prints no step size ("Include dedicated + and - icon buttons", Desktop interaction, Zooming & panning). A pinch can leave
 * the image between fit and the step or past it: + takes it up to the step and never down from beyond it, - always goes to fit.
 * @param {number} scale The zoom now (1 is fit).
 * @param {1 | -1} direction 1 for +, -1 for -.
 * @param {number} step The double tap's zoom.
 * @param {number} limit
 * @returns {number}
 */
export function steppedZoom(scale, direction, step, limit) {
  if (direction < 0) return 1;
  return Math.max(scale, Math.min(step, Math.max(1, limit)));
}

/**
 * Whether + and - have anything to do at this zoom: + until the zoom is at the step (or the image's own size, when that is smaller), - while the zoom is above fit. The buttons are disabled
 * where they have not.
 * @param {number} scale The zoom now (1 is fit).
 * @param {number} step The double tap's zoom.
 * @param {number} limit
 * @returns {{ zoomIn: boolean, zoomOut: boolean }}
 */
export function zoomAvailable(scale, step, limit) {
  const to = steppedZoom(scale, 1, step, limit);
  return { zoomIn: to - scale > 1e-3, zoomOut: scale - 1 > 1e-3 };
}
