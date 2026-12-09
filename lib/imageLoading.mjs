// Images that load under the skeleton (docs/superpowers/specs/2026-12-08-loading-states-design.md, section 3, items 1 to 8).
//
// Every image the CMS draws is drawn inside a frame, `<span class="mo-image-frame">` (`frameOf`, `frameHtml`): the frame shows the
// theme's skeleton while the image loads and the image fades in on top of it (theme/styles/ui/skeleton.css). The script of this module
// (`startImageLoading`, plain DOM, no framework) marks a frame `mo-is-loading` only when its image has not arrived 200 ms after coming
// into view, `mo-is-loaded` when it has, and `mo-is-failed` on every failure, fast or slow. Nothing is hidden before the script marks it, so an image
// the script never reaches draws as it arrives. The build adds the script to every built page (`imageLoadingScript`, used by
// lib/imageLoadingBuild.mjs) and the editor's page preview calls `startImageLoading` on its frame (src/pagePreview.tsx).
//
// The script's code is taken from this file as text (`Function.prototype.toString`) and runs on a page alone: `startImageLoading` and
// `inPhase` use nothing from the module around them.

/** How long an image may load before its skeleton shows, in milliseconds. Material 3 prints this wait for its loading and progress
 * indicators ("Short (between 200ms and 5s)": m3.material.io/components/loading-indicator/guidelines and
 * /components/progress-indicators/guidelines), and we apply it to the skeleton (spec section 1): a load below 200 ms shows nothing.
 * The CMS's, not a theme's. */
export const SKELETON_DELAY = 200;

/** The frame's class, and the three it carries while its image loads, has loaded and has failed. */
export const FRAME = 'mo-image-frame';

/** The frame of an image: its classes (the image's own class too, so a rule on it styles the frame) and its `aspect-ratio`.
 * `sized: false` is a part sized by its own tokens (the theme's Avatar, Chip and List): a frame with no `aspect-ratio`. Without a size
 * and not `sized: false` there is no frame (`undefined`: an image with no known size draws as it did).
 * @param {{ className?: string, width?: number | string, height?: number | string, aspect?: string, sized?: boolean }} [options]
 *   `aspect`: the frame's `aspect-ratio` when it is not the image's (a format an image is cut to, crop.mjs).
 * @returns {{ className: string, aspectRatio?: string } | undefined} */
export function frameOf({ className, width, height, aspect, sized = true } = {}) {
  const classes = [FRAME, className].filter(Boolean).join(' ');
  if (!sized) return { className: classes };
  if (aspect) return { className: classes, aspectRatio: aspect };
  const w = Number(width);
  const h = Number(height);
  return w > 0 && h > 0 ? { className: classes, aspectRatio: `${w} / ${h}` } : undefined;
}

/** The same as the attributes of an element written as text (the Markdown images, the video's still, the editor's preview): the frame
 * around `html` (an `<img>`, or the `<picture>` that holds it), or `html` itself when the image has no frame.
 * @param {string} html @param {Parameters<typeof frameOf>[0] & { style?: string }} [options] `style`: more inline style, as text. */
export function frameHtml(html, { style, ...options } = {}) {
  const frame = frameOf(options);
  if (!frame) return html;
  const css = [frame.aspectRatio && `aspect-ratio: ${frame.aspectRatio}`, style].filter(Boolean).join('; ');
  return `<span class="${frame.className}"${css ? ` style="${css}"` : ''}>${html}</span>`;
}

/** Puts an element's pulse in phase with the page's: its animation stands where the document's timeline would have it, so every
 * frame (and every skeleton region of the editor) shows the band at the same place, with no animation on the root (which would
 * work the whole page's style out again on every frame). Nothing to do without a running pulse (reduced motion).
 * @param {HTMLElement} element */
export function inPhase(element) {
  const window = element.ownerDocument.defaultView;
  const time = element.ownerDocument.timeline?.currentTime;
  const first = window?.getComputedStyle(element).animationDuration.split(',')[0].trim() ?? '';
  const duration = parseFloat(first) * (first.endsWith('ms') ? 1 : 1000);
  if (typeof time === 'number' && duration > 0) element.style.animationDelay = `${-(time % duration)}ms`;
}

/** Watches the images in frames of a document (the page's, or the editor preview's own), now and as they are added, and marks each
 * frame while its image loads (spec section 3, items 2 to 4). Returns a function that stops it.
 * @param {{ document?: Document, delay: number, host?: Window }} options `delay` is `SKELETON_DELAY`: passed in, so the function stays self-contained in the page's script. `host`: the window whose timers and mutation observer are used, the document's own when none (the editor passes its window for the Preview's frame, which runs no script). */
export function startImageLoading({ document: doc = document, delay, host } = {}) {
  const win = doc.defaultView;
  // The timers and the mutation observer are the host's: a frame without scripts (the editor's Preview) never runs a callback of its own window.
  const clock = host ?? win;
  const handled = new WeakSet();
  // The support is read once: `matches()` throws for a selector the browser does not know, and a frame marked before it threw would stay hidden.
  const knowsTransitions = Boolean(win.CSS?.supports?.('selector(:active-view-transition)'));
  const transitionRuns = () => knowsTransitions && doc.documentElement.matches(':active-view-transition');
  const timers = new Set();
  let stopped = false;

  const frameOfImage = (img) => img.closest('.mo-image-frame');
  // Only before its first pixel: it has arrived or failed (`complete`), or shows something already (`naturalWidth`).
  const waiting = (img) => !img.complete && img.naturalWidth === 0;

  // A failed image has the class at once, whenever it fails: before its clock runs out, after the skeleton shows, or before the script ran.
  function fail(frame) {
    frame.classList.remove('mo-is-loading', 'mo-is-loaded');
    frame.classList.add('mo-is-failed');
  }

  function mark(img, frame) {
    const loaded = () => frame.classList.replace('mo-is-loading', 'mo-is-loaded');
    // Marked and listening in one step: if anything throws, the frame is not left hidden.
    try {
      img.addEventListener('load', loaded, { once: true });
      frame.classList.add('mo-is-loading');
      inPhase(frame);
    } catch {
      img.removeEventListener('load', loaded);
      frame.classList.remove('mo-is-loading');
    }
  }

  // The 200 ms have passed: mark the image if it is still waiting for its first pixel, never one that moves in a view transition.
  function check(img) {
    if (stopped) return;
    const frame = frameOfImage(img);
    if (!frame || frame.classList.contains('mo-is-failed') || !waiting(img)) return;
    // An element that has a view transition name (the arriving #mo-hero) is the one the visitor watches move: never marked.
    for (const element of [img, frame]) {
      const name = win.getComputedStyle(element).viewTransitionName;
      if (name && name !== 'none') return;
    }
    if (transitionRuns()) return again(img);
    mark(img, frame);
  }

  // A view transition runs (the page's arrival, the Lightbox, the editor's): look again when it ends, under the same rule.
  function again(img) {
    const timer = clock.setTimeout(() => {
      timers.delete(timer);
      check(img);
    }, 50);
    timers.add(timer);
  }

  function start(img) {
    const timer = clock.setTimeout(() => {
      timers.delete(timer);
      check(img);
    }, delay);
    timers.add(timer);
  }

  // Each image's clock starts when it first comes into view, or when the script runs for one already in view.
  const view = win.IntersectionObserver
    ? new win.IntersectionObserver((entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            view.unobserve(entry.target);
            start(entry.target);
          }
      })
    : null;

  function watch(img) {
    const frame = frameOfImage(img);
    if (handled.has(img) || !frame) return;
    // Already failed when the script runs: marked, never with the skeleton.
    if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.getAttribute('src'))) {
      handled.add(img);
      return fail(frame);
    }
    if (!waiting(img)) return;
    handled.add(img);
    img.addEventListener('error', () => fail(frame), { once: true });
    if (view) view.observe(img);
    else start(img);
  }

  const watchAll = (root) => {
    if (root.nodeType !== 1) return;
    if (root.localName === 'img') watch(root);
    else root.querySelectorAll?.('img').forEach(watch);
  };

  watchAll(doc.documentElement);
  const added = clock.MutationObserver
    ? new clock.MutationObserver((records) => {
        for (const record of records) record.addedNodes.forEach(watchAll);
      })
    : null;
  added?.observe(doc.documentElement, { childList: true, subtree: true });

  return () => {
    stopped = true;
    view?.disconnect();
    added?.disconnect();
    timers.forEach((timer) => clock.clearTimeout(timer));
  };
}

/** The script a built page runs: this module's two functions as they are, called at once (lib/imageLoadingBuild.mjs adds it to every page).
 * @returns {string} */
export function imageLoadingScript() {
  return `${inPhase}\n${startImageLoading}\nstartImageLoading({delay:${SKELETON_DELAY}})`;
}
