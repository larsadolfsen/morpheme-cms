export const SKELETON_DELAY = 200;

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
  const clock = host ?? win;
  const handled = new WeakSet();
  const knowsTransitions = Boolean(win.CSS?.supports?.('selector(:active-view-transition)'));
  const transitionRuns = () => knowsTransitions && doc.documentElement.matches(':active-view-transition');
  const timers = new Set();
  let stopped = false;

  const frameOfImage = (img) => img.closest('.mo-image-frame');
  const waiting = (img) => !img.complete && img.naturalWidth === 0;

  function fail(frame) {
    frame.classList.remove('mo-is-loading', 'mo-is-loaded');
    frame.classList.add('mo-is-failed');
  }

  function mark(img, frame) {
    const loaded = () => frame.classList.replace('mo-is-loading', 'mo-is-loaded');
    try {
      img.addEventListener('load', loaded, { once: true });
      frame.classList.add('mo-is-loading');
      inPhase(frame);
    } catch {
      img.removeEventListener('load', loaded);
      frame.classList.remove('mo-is-loading');
    }
  }

  function check(img) {
    if (stopped) return;
    const frame = frameOfImage(img);
    if (!frame || frame.classList.contains('mo-is-failed') || !waiting(img)) return;
    for (const element of [img, frame]) {
      const name = win.getComputedStyle(element).viewTransitionName;
      if (name && name !== 'none') return;
    }
    if (transitionRuns()) return again(img);
    mark(img, frame);
  }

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

/** The script a built page runs: this module's two functions as they are, called at once (lib/imageLoadingBuild.mjs adds it to every built page, pages/pageSecurity.mjs to a drawn one).
 * @returns {string} */
export function imageLoadingScript() {
  return `${inPhase}\n${startImageLoading}\nstartImageLoading({delay:${SKELETON_DELAY}})`;
}

/** A page with the script at the end of its body, or the page as it is when it has no frame or already has the script.
 * @param {string} html @param {string} script */
export function withImageLoading(html, script) {
  if (!html.includes(FRAME) || html.includes(`<script>${script}</script>`)) return html;
  return /<\/body\s*>/i.test(html) ? html.replace(/<\/body\s*>/i, () => `<script>${script}</script></body>`) : html;
}
