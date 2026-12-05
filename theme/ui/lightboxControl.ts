// What a lightbox (Lightbox.tsx in its <dialog>) does in a browser, for the script that opens it (a block's: the image grid's script.ts):
// lightbox(el, { count }) gives it open(images, index, opener), close(), move(delta) and the index it shows. open() fills the track with the images (an <li> with a
// <figure>: the image in its own proportions, its caption under it), opens the dialog (native <dialog>: dialogControl.ts: the focus moves into it and
// is trapped, Escape and the close button close it, the scrim and the page behind it are the dialog's) and puts the image `index` in view at once; the
// track snaps, so a swipe and a trackpad scroll one image at a time, as the browser does it. Previous, Next, Left and Right (the other way on a right-to-left page),
// Home and End are a lateral move (M3, Lateral: transitionDocument, transitions.ts: `lateral-next` and `lateral-previous`): the track is put at the image at once inside a view transition, in which the
// old state slides out and the new one in on a spring (transitions.css), or fades with reduced motion. Home and End go to the first and the last; the count
// (the site's text, "3 of 12") is written where the image changes, which is announced politely. close() puts the focus back on what opened it.
// Opening it pushes one history entry with no address change, so Back closes it; closing it any other way goes back over that entry. It needs no library, no inline script and no address outside the site.
// It opens and closes as a container transform (M3, Transition patterns: "seamlessly transform an element to show more detail"): an image carries `from`, the element of the page it
// opens from (the tapped item's image) and closes into, and transitionHero (transitions.ts) moves the one into the other; the page's change, the dialog's own enter and exit
// (dialog.css) and the image's enter (lightbox.css) are off while it runs (transitions.css). It closes into the item of the image in view, which is not the tapped one after a swipe;
// without a `from` that is shown, or with reduced motion, it is the plain fade.
// A double tap or double click on an image toggles its zoom (M3, Gestures: "Two quick taps allows people to zoom in and out of content"): at fit it grows to twice its size, never beyond its own size,
// round the point tapped, and zoomed in it goes back to fit (lightbox.css scales an image marked `data-zoomed`). A move to another image (the buttons, the keys, a swipe) and closing put the zoom back to fit, closing
// at once so the shrink into the item starts from the fitted image. A drag of a finger, a pen or a mouse pans the zoomed image (M3, Desktop interaction, Zooming & panning: "People should be able to swipe, scroll, or click and drag
// to pan zoomed-in content"), kept so its edges leave no gap inside the track (panned, lightboxMath.mjs); the track's own scroll is off while an image is zoomed (lightbox.css), so a drag pans and does not swipe to the next image or
// scroll the page behind. Pinch, the `+` and `-` keys and buttons and the largest copy are later steps of docs/superpowers/plans/2026-12-02-0-19-9.md, batch 9.
import { dialog } from '@theme/ui/dialogControl';
import { copyWidth, countText, indexAt, isDoubleTap, moved, originPercent, panned, zoomLimit } from '@theme/ui/lightboxMath.mjs';
import { heroShown, transitionDocument, transitionHero } from '@theme/ui/transitions';

// The longest the first drawing of the Lightbox waits for its image to be decoded: the transition grows the image from its item, so an image that is not there yet would be a blank (ms).
const IMAGE_WAIT = 200;

// A double tap: the second tap within this time (ms) and this distance (px) of the first. Material 3 prints only "Two quick taps" (Gestures, Double tap), so these are the web's usual double click.
const DOUBLE_TAP_WITHIN = 300;
const DOUBLE_TAP_NEAR = 24;

// A press becomes a pan once the pointer has moved this far (px), so a click on a zoomed image is not a drag (the web's usual few pixels; M3 prints none).
const PAN_FROM = 4;

/** An image of the lightbox: its address, the srcset and sizes that make the browser fetch the large copy (never the 160 px one), its own
 * proportions (`width` and `height`), its text and its caption (shown under it). */
export type LightboxImage = {
  src: string;
  srcset?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  /** A video instead of an image: the address that plays it (autoplay is added when it is the one in view), its title and its width / height (16:9 unless set). */
  video?: { src: string; title: string; ratio?: number };
  /** The element of the page this image opens from and closes into (the container transform's partner: the item's image, or its media for a video). */
  from?: HTMLElement | null;
};

export type LightboxControls = {
  open: (images: LightboxImage[], index: number, opener?: HTMLElement | null) => void;
  close: () => void;
  move: (delta: number) => void;
  index: () => number;
};

export function lightbox(el: HTMLDialogElement, texts: { count: string }): LightboxControls {
  let leaving = false;
  const controls = dialog(el, leave);
  const track = el.querySelector<HTMLElement>('[data-lightbox-track]')!;
  const previous = el.querySelector<HTMLButtonElement>('[data-lightbox-previous]');
  const next = el.querySelector<HTMLButtonElement>('[data-lightbox-next]');
  const count = el.querySelector<HTMLElement>('[data-lightbox-count]');
  let total = 0;
  let current = 0;
  // The image the track is moving to: `current` once the move has been drawn, so two quick presses of Next count two.
  let target = 0;
  let from: HTMLElement | null = null;
  let sources: (HTMLElement | null)[] = [];
  let opening = false;
  const rtl = () => getComputedStyle(el).direction === 'rtl';
  // One image's step along the track: its width and the gap to the next (a phone has a 16 dp gap).
  const stride = () => track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);

  // The count, and the buttons at the first and the last image.
  function show(index: number) {
    // Moving to another image (Previous, Next, a key, a swipe) puts the zoom back to fit.
    if (index !== current) resetZoom();
    current = target = index;
    if (count) count.textContent = countText(texts.count, index, total);
    if (previous) previous.disabled = index <= 0;
    if (next) next.disabled = index >= total - 1;
    play(index);
  }

  // The zoom (M3, Gestures, Double tap: "Two quick taps allows people to zoom in and out of content"): the one image zoomed in, if any, by `data-zoomed` (lightbox.css scales it).
  const zoomedImage = () => track.querySelector<HTMLElement>('.mo-lightbox__image[data-zoomed]');

  // Where the zoomed image is moved to by a drag (px): the tokens `--mo-comp-lightbox-pan-x` and `-y` (lightbox.css moves it by them).
  let panX = 0;
  let panY = 0;
  // The drag that is panning, or a press that may become one.
  let drag: {
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    image: HTMLElement;
    box: DOMRect;
    view: DOMRect;
    panning: boolean;
  } | null = null;

  function setPan(image: HTMLElement, x: number, y: number) {
    panX = x;
    panY = y;
    image.style.setProperty('--mo-comp-lightbox-pan-x', `${x}px`);
    image.style.setProperty('--mo-comp-lightbox-pan-y', `${y}px`);
  }

  function endDrag() {
    drag = null;
    delete el.dataset.panning;
  }

  // Back to fit. At once (`instant`) when the picture is about to be taken, as when the Lightbox closes: the shrink into the item then starts from the fitted image.
  function resetZoom(instant = false) {
    const image = zoomedImage();
    if (!image) return;
    if (instant) el.dataset.zoomInstant = '';
    endDrag();
    delete image.dataset.zoomed;
    setPan(image, 0, 0);
    if (instant) {
      void getComputedStyle(image).scale;
      delete el.dataset.zoomInstant;
    }
  }

  // A double tap or double click: zoomed in, it goes back to fit; at fit, the image grows round the point tapped, never beyond its own size.
  function toggleZoom(image: HTMLElement, x: number, y: number) {
    if (zoomedImage()) return resetZoom();
    if (!(image instanceof HTMLImageElement)) return;
    const limit = zoomLimit(copyWidth(image.srcset, image.naturalWidth), image.clientWidth * devicePixelRatio);
    if (limit <= 1) return;
    const box = image.getBoundingClientRect();
    image.style.setProperty('--mo-comp-lightbox-zoom-limit', String(limit));
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-x', `${originPercent(x, box.left, box.width)}%`);
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-y', `${originPercent(y, box.top, box.height)}%`);
    setPan(image, 0, 0);
    image.dataset.zoomed = '';
  }

  // The image `index` in view at once: by scrolling the track to it.
  function go(index: number) {
    const at = moved(index, 0, total);
    track.scrollTo({ left: (rtl() ? -1 : 1) * at * stride(), behavior: 'auto' });
    show(at);
  }

  // The image `index` in view by a lateral move: towards the next one or the previous one, the count and the buttons changing as it is drawn.
  function slide(index: number) {
    const at = moved(index, 0, total);
    if (at === target) return;
    const towards = at > target ? 'next' : 'previous';
    target = at;
    transitionDocument(towards === 'next' ? 'lateral-next' : 'lateral-previous', () => go(at));
  }

  function move(delta: number) {
    slide(target + delta);
  }

  // A video plays only while it is the one in view: its address is set then and taken away when the track moves on (so a swipe stops it).
  function play(index: number) {
    const slides = [...track.children];
    track.querySelectorAll<HTMLIFrameElement>('iframe[data-src]').forEach((frame) => {
      if (slides.indexOf(frame.closest('li')!) !== index) frame.removeAttribute('src');
      else if (!frame.getAttribute('src')) {
        const url = new URL(frame.dataset.src!, location.href);
        url.searchParams.set('autoplay', '1');
        frame.src = url.href;
      }
    });
  }

  function videoItem(image: LightboxImage) {
    const li = document.createElement('li');
    li.className = 'mo-lightbox__item';
    const box = document.createElement('div');
    box.className = 'mo-lightbox__video';
    box.style.setProperty('--mo-comp-lightbox-ratio', String(image.video!.ratio || 16 / 9));
    const frame = document.createElement('iframe');
    frame.className = 'mo-lightbox__frame';
    frame.dataset.src = image.video!.src;
    frame.title = image.video!.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    box.append(frame);
    li.append(box);
    return li;
  }

  function item(image: LightboxImage, i: number) {
    if (image.video) return videoItem(image);
    const li = document.createElement('li');
    li.className = 'mo-lightbox__item';
    const figure = document.createElement('figure');
    figure.className = 'mo-lightbox__figure';
    const img = document.createElement('img');
    img.className = 'mo-lightbox__image';
    img.src = image.src;
    if (image.srcset) img.srcset = image.srcset;
    if (image.sizes) img.sizes = image.sizes;
    if (image.width) img.width = image.width;
    if (image.height) img.height = image.height;
    img.alt = image.alt;
    img.decoding = 'async';
    img.loading = i === current ? 'eager' : 'lazy';
    figure.append(img);
    if (image.caption) {
      const caption = document.createElement('figcaption');
      caption.className = 'mo-lightbox__caption';
      caption.textContent = image.caption;
      figure.append(caption);
    }
    li.append(figure);
    return li;
  }

  // What the image in view is on the dialog's side of the move: its image, or its video's box.
  const heroOf = (index: number) => track.children[index]?.querySelector<HTMLElement>('.mo-lightbox__image, .mo-lightbox__video') ?? null;

  // An image that is still loading is waited for a moment before the dialog is drawn.
  async function ready(hero: HTMLElement | null) {
    if (hero instanceof HTMLImageElement && !hero.complete)
      await Promise.race([hero.decode().catch(() => {}), new Promise((done) => setTimeout(done, IMAGE_WAIT))]);
  }

  function open(images: LightboxImage[], index: number, opener?: HTMLElement | null) {
    if (el.open || opening || !images.length) return;
    opening = true;
    from = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    sources = images.map((image) => image.from ?? null);
    total = images.length;
    current = moved(index, 0, total);
    transitionHero(
      sources[current],
      () => heroOf(current),
      async () => {
        try {
          track.replaceChildren(...images.map(item));
          show(current);
          controls.open();
          go(current);
          // One history entry, the address unchanged, so the phone's and the browser's Back close it (below).
          history.pushState({ moLightbox: true }, '');
        } finally {
          opening = false;
        }
        await ready(heroOf(current));
      },
    );
  }

  // Closing (the close button, Escape, Back, close()): the image in view shrinks into its item, and the dialog goes when the page changes.
  function leave(close: () => void) {
    if (leaving || opening) return;
    leaving = true;
    resetZoom(true);
    const at = current;
    // The old image is named only when the item it shrinks into is shown now too: an item off screen gets the plain fade, with no image left to fade out on its own.
    transitionHero(
      heroShown(sources[at]) ? heroOf(at) : null,
      () => sources[at],
      () => {
        try {
          close();
          from?.focus();
        } finally {
          leaving = false;
        }
      },
    );
  }

  // However it closes (the close button, Escape, close()): the focus goes back to what opened it at once, and the track is emptied once the dialog has
  // left (its exit, dialog.css), unless it was opened again meanwhile.
  el.addEventListener('close', () => {
    void Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
      if (!el.open) track.replaceChildren();
    });
    from?.focus();
    from = null;
    // Closed by its own button or Escape: its history entry goes too, so none is left behind.
    if (history.state?.moLightbox) history.back();
  });
  // Back (the phone's or the browser's) closes it: the entry is already gone, so the close above leaves the history alone.
  window.addEventListener('popstate', () => {
    if (el.open && !history.state?.moLightbox) controls.close();
  });

  // The image the track shows as it is swiped or scrolled.
  let frame = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const at = indexAt(track.scrollLeft, stride(), total);
      if (at !== current) show(at);
    });
  });
  // A double click of a mouse is the browser's `dblclick`; a touch or a pen has none that can be trusted, so its taps are counted here: a press and a release that did not move
  // (a swipe ends in `pointercancel`, which the scroll takes over), and a second one near the first and soon after it.
  const imageAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('.mo-lightbox__image') : null);
  let pointer = 'mouse';
  let pressed: { x: number; y: number } | null = null;
  let lastTap: { time: number; x: number; y: number } | null = null;
  track.addEventListener('pointerdown', (e) => {
    pointer = e.pointerType;
    pressed = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
    if (!e.isPrimary) {
      lastTap = null;
      endDrag();
      return;
    }
    // A press on a zoomed image may become a pan (the primary button of a mouse; a finger or a pen). The image is let finish zooming first, so its box is the one it will keep.
    const image = zoomedImage();
    if (!image || (e.pointerType === 'mouse' && e.button !== 0)) return;
    image.getAnimations().forEach((animation) => animation.finish());
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      startX: panX,
      startY: panY,
      image,
      box: image.getBoundingClientRect(),
      view: track.getBoundingClientRect(),
      panning: false,
    };
  });
  track.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.panning) {
      if (Math.hypot(dx, dy) < PAN_FROM) return;
      // From now on the press is a pan: not a tap, no transition on the move, and the pointer stays with the track however far it goes.
      drag.panning = true;
      pressed = null;
      lastTap = null;
      el.dataset.panning = '';
      track.setPointerCapture(e.pointerId);
    }
    const { box, view } = drag;
    // `box` is the image with the pan it had when the press started: take that off to get where it is with none.
    setPan(
      drag.image,
      panned(drag.startX, dx, box.left - drag.startX, box.width, view.left, view.width),
      panned(drag.startY, dy, box.top - drag.startY, box.height, view.top, view.height),
    );
  });
  // A touch is first captured by the image it landed on; taking it for the track ends that one (the event bubbles up to here), which is no end of the pan.
  track.addEventListener('lostpointercapture', (e) => {
    if (e.target === track && drag?.id === e.pointerId) endDrag();
  });
  // The browser's own drag of an image (a mouse press and move on it) would cancel the pointer: not while it is zoomed.
  track.addEventListener('dragstart', (e) => {
    if (zoomedImage()) e.preventDefault();
  });
  track.addEventListener('pointercancel', () => {
    pressed = null;
    lastTap = null;
    endDrag();
  });
  track.addEventListener('pointerup', (e) => {
    if (drag?.id === e.pointerId) endDrag();
    if (e.pointerType === 'mouse' || !pressed) return;
    const start = pressed;
    pressed = null;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > DOUBLE_TAP_NEAR) return void (lastTap = null);
    const tap = { time: e.timeStamp, x: e.clientX, y: e.clientY };
    const image = imageAt(e.target);
    if (image && isDoubleTap(lastTap, tap, DOUBLE_TAP_WITHIN, DOUBLE_TAP_NEAR)) {
      lastTap = null;
      toggleZoom(image, tap.x, tap.y);
    } else lastTap = image ? tap : null;
  });
  track.addEventListener('dblclick', (e) => {
    const image = imageAt(e.target);
    if (pointer === 'mouse' && image) toggleZoom(image, e.clientX, e.clientY);
  });
  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  el.addEventListener('keydown', (e) => {
    const step = rtl() ? -1 : 1;
    if (e.key === 'ArrowLeft') move(-step);
    else if (e.key === 'ArrowRight') move(step);
    else if (e.key === 'Home') slide(0);
    else if (e.key === 'End') slide(total - 1);
    else return;
    e.preventDefault();
  });

  return { open, close: controls.close, move, index: () => current };
}
