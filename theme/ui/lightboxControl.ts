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
// scroll the page behind.
// A pinch of two fingers (the pointers) or of a touchpad (`wheel` events with `ctrlKey`, which the browser would zoom the page by) zooms the image round the centre of the pinch (M3, Gestures, Pinch: "People can scale surfaces"), from fit
// to the image's own size, never beyond it (zoomLimit): M3 prints no limit, and the 2x of the double tap is that gesture's alone. The centre moves the image as the pan does, kept so its edges leave no gap (pinchPan, lightboxMath.mjs);
// a pinch that ends at fit puts the image back in the middle. The zoom, its limit and the edges that leave no gap are those of the picture the image draws (containFit), not of its box: with `object-fit: contain`
// a portrait image in a wide box is a narrower picture with bars at its sides, and measured by the box it would be "already at its own size". The `+` and `-` keys and the two buttons in the header (M3, Desktop interaction, Zooming & panning:
// "Include dedicated + and - icon buttons"; the keys are the shortcuts it asks for, "Support keyboard shortcuts") take the same step as the double tap, round the middle of the picture at fit and of what is seen when zoomed (steppedZoom),
// with no pan of their own: the zoom keeps the edges that leave no gap. A button is disabled where it has nothing to do (zoomAvailable).
// A zoomed image shows the largest copy of its `srcset` (the copy whose width is the zoom limit, the image's own size), so it is sharp and not the softer copy that fit loaded (M3, Desktop interaction, Zooming & panning,
// prints none; Modern Web Guidance for images: no layout shift and no flash): the copy is fetched and decoded off screen (`decode()`) when the zoom starts, the image keeps the copy it has until then and takes it in
// one step when it is ready, with the same proportions, and back at fit it takes the copy it showed before again, which is already loaded (sharpen and soften). The large copy is kept, as the `<img>` that decoded it, for as long as the Lightbox is open, so each zoom after the first takes it at once and it is asked for once per image; it is dropped when the Lightbox closes.
import { dialog } from '@theme/ui/dialogControl';
import {
  containFit,
  copyWidth,
  countText,
  indexAt,
  isDoubleTap,
  largestCopy,
  moved,
  originPercent,
  panned,
  pinchPan,
  pinchScale,
  reanchored,
  steppedZoom,
  wheelScale,
  zoomAvailable,
  zoomLimit,
} from '@theme/ui/lightboxMath.mjs';
import { heroShown, transitionDocument, transitionHero } from '@theme/ui/transitions';

// The longest the first drawing of the Lightbox waits for its image to be decoded: the transition grows the image from its item, so an image that is not there yet would be a blank (ms).
const IMAGE_WAIT = 200;

// A double tap: the second tap within this time (ms) and this distance (px) of the first. Material 3 prints only "Two quick taps" (Gestures, Double tap), so these are the web's usual double click.
const DOUBLE_TAP_WITHIN = 300;
const DOUBLE_TAP_NEAR = 24;

// A press becomes a pan once the pointer has moved this far (px), so a click on a zoomed image is not a drag (the web's usual few pixels; M3 prints none).
const PAN_FROM = 4;

// A touchpad's pinch (a `wheel` event with `ctrlKey`): the distance in `deltaY` that changes the zoom by the factor e, which is what the web's maps and viewers use (Chromium reports a pinch in pixels, the
// zoom is the exponential of it); a wheel that counts lines (`deltaMode` 1) is this many pixels a line; and the quiet after the last event that ends the pinch (ms). M3 prints none of them.
const WHEEL_PER_FACTOR = 100;
const WHEEL_LINE = 16;
const WHEEL_END = 150;

type Point = { x: number; y: number };
/** A place and a size on the page's window (a DOMRect has them): the box of an image, or the picture inside it. */
type Frame = { left: number; top: number; width: number; height: number };

/** The picture an image draws inside `box` (its box on the window, or one scaled by a zoom: the proportions are the same), as `object-fit: contain` puts it (containFit). */
function pictureOf(image: HTMLImageElement, box: Frame): Frame {
  const fit = containFit(image.naturalWidth, image.naturalHeight, box.width, box.height);
  return { left: box.left + fit.x, top: box.top + fit.y, width: fit.width, height: fit.height };
}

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
  const zoomIn = el.querySelector<HTMLButtonElement>('[data-lightbox-zoom-in]');
  const zoomOut = el.querySelector<HTMLButtonElement>('[data-lightbox-zoom-out]');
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
    syncZoom();
  }

  // The zoom (M3, Gestures, Double tap: "Two quick taps allows people to zoom in and out of content"): the one image zoomed in, if any, by `data-zoomed` (lightbox.css scales it).
  const zoomedImage = () => track.querySelector<HTMLImageElement>('.mo-lightbox__image[data-zoomed]');

  // Where the zoomed image is moved to by a drag (px): the tokens `--mo-comp-lightbox-pan-x` and `-y` (lightbox.css moves it by them).
  let panX = 0;
  let panY = 0;
  // The zoomed image as it is: its box at fit (where its layout puts it, which no zoom or pan moves) and the picture it draws in it (`layout`, which the zoom, the limit and the edges are measured on),
  // the point it grows from (px from the picture's start), how many times it is enlarged and its limit.
  // A zoom starts at fit, so they are taken then; the screen position of the picture's start edge is then `layout + pan + origin * (1 - scale)`.
  let fitBox: Frame = { left: 0, top: 0, width: 0, height: 0 };
  let layout: Frame = fitBox;
  let originX = 0;
  let originY = 0;
  let scale = 1;
  let limit = 1;
  // An image that has been given its largest copy: the srcset it was made with (`own`, which its zoom limit is read from), the copy it showed at fit (`normal`, a srcset of that one), an image that holds that copy (`keep`: while the large copy is shown nothing else uses the normal one, and the browser may then
  // drop it, which would load it again at fit) and whether it shows the largest now.
  const copies = new Map<HTMLImageElement, { own: string; normal: string; keep: HTMLImageElement; sharp: boolean }>();
  // The large copy of each image that has been zoomed, kept as the `<img>` that fetched and decoded it for as long as the Lightbox is open, so zooming in again (or in after a move to another image and back) takes it at once and
  // asks for it no more; `forget` drops them all, with the copies above, when the Lightbox closes (and when it opens, for its new images). Bounded to the images zoomed in this Lightbox.
  const larges = new Map<HTMLImageElement, HTMLImageElement>();
  const forget = () => {
    copies.clear();
    larges.clear();
  };
  const srcsetOf = (image: HTMLImageElement) => copies.get(image)?.own ?? image.srcset;
  // The double tap's zoom of the image that is zoomed (its token), which + and - take as their step.
  let step = 1;
  // The drag that is panning, or a press that may become one.
  let drag: {
    id: number;
    x: number;
    y: number;
    startX: number;
    startY: number;
    image: HTMLImageElement;
    box: Frame;
    view: DOMRect;
    panning: boolean;
  } | null = null;
  // The touches that are down (a pinch is two of them) and the pinch that is going: how far apart its fingers were, how large the image was and where its centre was last.
  const touches = new Map<number, Point>();
  type Grip = ReturnType<typeof grip>;
  let pinch: { ids: [number, number]; held: Grip; span: number; scale: number } | null = null;
  // A touchpad's pinch that is going: held by one point until the wheel has been quiet for `WHEEL_END`.
  let wheel: Grip | null = null;
  let wheelEnd = 0;

  function setPan(image: HTMLElement, x: number, y: number) {
    panX = x;
    panY = y;
    image.style.setProperty('--mo-comp-lightbox-pan-x', `${x}px`);
    image.style.setProperty('--mo-comp-lightbox-pan-y', `${y}px`);
  }

  // A press that may become a pan. The image is let finish zooming first, so its box is the one it will keep.
  function startDrag(id: number, x: number, y: number, image: HTMLImageElement) {
    image.getAnimations().forEach((animation) => animation.finish());
    drag = {
      id,
      x,
      y,
      startX: panX,
      startY: panY,
      image,
      box: pictureOf(image, image.getBoundingClientRect()),
      view: track.getBoundingClientRect(),
      panning: false,
    };
  }

  function endDrag() {
    drag = null;
    delete el.dataset.panning;
  }

  function endPinch() {
    pinch = null;
    wheel = null;
    delete el.dataset.pinching;
  }

  // Back to fit. At once (`instant`) when the picture is about to be taken, as when the Lightbox closes: the shrink into the item then starts from the fitted image.
  function resetZoom(instant = false) {
    const image = zoomedImage();
    if (!image) return;
    if (instant) el.dataset.zoomInstant = '';
    endDrag();
    endPinch();
    clearTimeout(wheelEnd);
    delete image.dataset.zoomed;
    soften(image);
    image.style.removeProperty('--mo-comp-lightbox-zoom-factor');
    setPan(image, 0, 0);
    scale = 1;
    if (instant) {
      void getComputedStyle(image).scale;
      delete el.dataset.zoomInstant;
    }
    syncZoom();
  }

  // A zoomed image takes the largest copy of its srcset, once it is decoded: until then the image keeps the copy it shows (no blank, no jump), and it is left as it is when the copy is the one it shows, when the load fails
  // or when the zoom has ended meanwhile. The srcset it is given is that copy alone, so the browser has no other to choose; its proportions are the image's, so nothing moves. Back at fit it is given the copy it showed
  // before, alone as well: given its whole srcset again the browser, which has the large copy by then, would keep that one.
  async function sharpen(image: HTMLImageElement) {
    const copy = largestCopy(srcsetOf(image));
    if (!copy || copies.get(image)?.sharp) return;
    const address = new URL(copy.src, document.baseURI).href;
    if (image.currentSrc === address) return;
    // The large copy is asked for once per image: a zoom that ended before it arrived, and the next zoom, wait for the same `<img>`.
    let probe = larges.get(image);
    if (!probe) {
      probe = new Image();
      probe.src = address;
      larges.set(image, probe);
    }
    try {
      await probe.decode();
    } catch {
      larges.delete(image);
      return;
    }
    if (!image.isConnected || !image.hasAttribute('data-zoomed') || copies.get(image)?.sharp) return;
    const prior = copies.get(image);
    if (prior) copies.set(image, { ...prior, sharp: true });
    else {
      const own = srcsetOf(image);
      const shown = own
        .split(',')
        .map((candidate) => candidate.trim())
        .find((candidate) => new URL(candidate.split(/\s+/)[0], document.baseURI).href === image.currentSrc);
      const keep = new Image();
      keep.src = image.currentSrc;
      copies.set(image, { own, normal: shown ?? own, keep, sharp: true });
    }
    image.srcset = `${copy.src} ${copy.width}w`;
  }

  // Back at fit the image shows the copy it showed before the zoom.
  function soften(image: HTMLImageElement) {
    const kept = copies.get(image);
    if (!kept?.sharp) return;
    copies.set(image, { ...kept, sharp: false });
    image.srcset = kept.normal;
  }

  // The double tap's zoom: what the image's token says (the same step the + and - buttons take).
  const stepOf = (image: HTMLElement) => parseFloat(getComputedStyle(image).getPropertyValue('--mo-comp-lightbox-zoom-double-tap')) || 1;

  // + and - are disabled where they have nothing to do. A button that has the focus when it is disabled hands it to the other one, or to the track, so the keys keep reaching the dialog.
  function syncZoom() {
    if (!zoomIn || !zoomOut) return;
    const image = heroOf(current);
    const shown = image instanceof HTMLImageElement ? image : null;
    const zoomed = shown !== null && zoomedImage() === shown;
    const available = zoomAvailable(
      zoomed ? scale : 1,
      zoomed ? step : shown ? stepOf(shown) : 1,
      zoomed ? limit : shown ? limitOf(shown) : 1,
    );
    const had = document.activeElement;
    zoomIn.disabled = !available.zoomIn;
    zoomOut.disabled = !available.zoomOut;
    if (had === zoomIn && zoomIn.disabled) (zoomOut.disabled ? track : zoomOut).focus();
    else if (had === zoomOut && zoomOut.disabled) (zoomIn.disabled ? track : zoomIn).focus();
  }

  // How many times the image can be enlarged: its own size, the width in pixels of its largest copy, over the width of the picture it is shown as (its layout box, which a transition's scale does not change, and not the box
  // itself: a portrait image in a wide box is drawn narrower); 1 or less is an image that is not worth zooming.
  const limitOf = (image: HTMLImageElement) =>
    zoomLimit(
      copyWidth(srcsetOf(image), image.naturalWidth),
      containFit(image.naturalWidth, image.naturalHeight, image.clientWidth, image.clientHeight).width * devicePixelRatio,
    );

  // The point the zoom grows from, as a place along each side of the image's box (`transform-origin`), from where it is on the picture.
  function setOrigin(image: HTMLElement) {
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-x', `${((layout.left - fitBox.left + originX) / fitBox.width) * 100}%`);
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-y', `${((layout.top - fitBox.top + originY) / fitBox.height) * 100}%`);
  }

  // The zoom starts: the image at fit grows from the point (x, y), a place on it kept inside it, and sits at the middle.
  function startZoom(image: HTMLImageElement, max: number, x: number, y: number) {
    fitBox = image.getBoundingClientRect();
    layout = pictureOf(image, fitBox);
    limit = max;
    step = stepOf(image);
    scale = 1;
    originX = (originPercent(x, layout.left, layout.width) / 100) * layout.width;
    originY = (originPercent(y, layout.top, layout.height) / 100) * layout.height;
    image.style.setProperty('--mo-comp-lightbox-zoom-limit', String(max));
    setOrigin(image);
    setPan(image, 0, 0);
    image.dataset.zoomed = '';
    void sharpen(image);
  }

  // A double tap or double click: zoomed in, it goes back to fit; at fit, the image grows round the point tapped, never beyond its own size.
  function toggleZoom(image: HTMLElement, x: number, y: number) {
    if (zoomedImage()) return resetZoom();
    if (!(image instanceof HTMLImageElement)) return;
    const max = limitOf(image);
    if (max <= 1) return;
    // The zoom is the double tap's own (`zoom-factor`, lightbox.css); a pinch measures it when it begins.
    startZoom(image, max, x, y);
    // It goes to the double tap's zoom (the token), never beyond its own size.
    scale = Math.min(step, max);
    syncZoom();
  }

  // + or -, the keys and the buttons: one step of the double tap's. From fit, + zooms round the middle of the picture; zoomed, round the middle of what is seen (a pinch that stopped short is taken up to the step);
  // - goes back to fit.
  function zoomBy(direction: 1 | -1) {
    if (leaving || opening) return;
    const image = heroOf(current);
    if (!(image instanceof HTMLImageElement)) return;
    const zoomed = zoomedImage() === image;
    if (direction < 0) return void (zoomed && resetZoom());
    const view = track.getBoundingClientRect();
    if (!zoomed) {
      const picture = pictureOf(image, image.getBoundingClientRect());
      return toggleZoom(image, picture.left + picture.width / 2, picture.top + picture.height / 2);
    }
    const centre = { x: view.left + view.width / 2, y: view.top + view.height / 2 };
    const ready = pinchable(centre);
    if (!ready) return;
    const to = steppedZoom(scale, 1, step, limit);
    if (to > scale) zoomTo(grip(ready, centre), to, centre);
  }

  // A pinch (of fingers or a touchpad) holds the image by one point for as long as it lasts: the image point under the centre of the pinch when it began. The zoom grows from that point and the image follows the centre,
  // so where the image is depends on the zoom and the centre now and not on the way they came. The origin moves to the point first, with the pan that leaves the image where it is, so the pinch does not make it jump.
  function grip(image: HTMLImageElement, centre: Point) {
    const along = (v: number, start: number, size: number) => Math.min(size, Math.max(0, (v - start) / scale));
    const pointX = along(centre.x, layout.left + panX + originX * (1 - scale), layout.width);
    const pointY = along(centre.y, layout.top + panY + originY * (1 - scale), layout.height);
    const pan = { x: reanchored(panX, scale, originX, pointX), y: reanchored(panY, scale, originY, pointY) };
    originX = pointX;
    originY = pointY;
    setPan(image, pan.x, pan.y);
    setOrigin(image);
    return { image, centre, pan, view: track.getBoundingClientRect() };
  }

  // The pinch takes the zoom to `to` (at least fit, at most the limit) with its centre at `centre`; the image is kept so its edges leave no gap in the track.
  function zoomTo(held: Grip, to: number, centre: Point) {
    const { image, view } = held;
    scale = to;
    setPan(
      image,
      pinchPan(
        held.pan.x + centre.x - held.centre.x,
        layout.left + originX,
        originX / layout.width,
        layout.width * scale,
        view.left,
        view.width,
      ),
      pinchPan(
        held.pan.y + centre.y - held.centre.y,
        layout.top + originY,
        originY / layout.height,
        layout.height * scale,
        view.top,
        view.height,
      ),
    );
    image.style.setProperty('--mo-comp-lightbox-zoom-factor', String(scale));
    syncZoom();
  }

  // The image in view that a pinch zooms, ready for it: a zoom that is going is let finish, one that has not begun begins at the centre of the pinch.
  function pinchable(centre: Point) {
    const image = heroOf(current);
    if (!(image instanceof HTMLImageElement)) return null;
    if (zoomedImage() === image) {
      image.getAnimations().forEach((animation) => animation.finish());
      scale = image.getBoundingClientRect().width / fitBox.width;
      return image;
    }
    const max = limitOf(image);
    if (max <= 1) return null;
    startZoom(image, max, centre.x, centre.y);
    return image;
  }

  // The second finger goes down: the pinch begins.
  function beginPinch() {
    const [a, b] = [...touches.keys()];
    const first = touches.get(a)!;
    const second = touches.get(b)!;
    const centre = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    const image = pinchable(centre);
    if (!image) return;
    el.dataset.pinching = '';
    pinch = { ids: [a, b], held: grip(image, centre), span: Math.hypot(first.x - second.x, first.y - second.y), scale };
  }

  function movePinch() {
    if (!pinch) return;
    const first = touches.get(pinch.ids[0]);
    const second = touches.get(pinch.ids[1]);
    if (!first || !second) return;
    const centre = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    zoomTo(pinch.held, pinchScale(pinch.scale, pinch.span, Math.hypot(first.x - second.x, first.y - second.y), limit), centre);
  }

  // A finger leaves: the pinch ends. At fit the image goes back to the middle; zoomed, the finger that stays carries on as a pan.
  function releasePinch(id: number) {
    if (!pinch || !pinch.ids.includes(id)) return;
    const image = pinch.held.image;
    endPinch();
    if (scale <= 1) return resetZoom();
    const [rest] = [...touches.entries()].filter(([other]) => other !== id);
    if (rest) startDrag(rest[0], rest[1].x, rest[1].y, image);
  }

  // A touchpad's pinch: `wheel` with `ctrlKey`, whose distance is in `deltaY` (outward is negative), round the pointer. The browser would zoom the page by it.
  function wheelPinch(e: WheelEvent) {
    e.preventDefault();
    if (leaving || opening) return;
    const centre = { x: e.clientX, y: e.clientY };
    if (!wheel) {
      const image = heroOf(current);
      const zoomed = image !== null && zoomedImage() === image;
      const ready = pinchable(centre);
      if (!ready) return;
      // A pinch in at fit has nothing to zoom out of: the zoom that `pinchable` began is taken back.
      if (!zoomed && e.deltaY >= 0) return resetZoom();
      wheel = grip(ready, centre);
      el.dataset.pinching = '';
    }
    zoomTo(wheel, wheelScale(scale, e.deltaMode === 1 ? e.deltaY * WHEEL_LINE : e.deltaY, WHEEL_PER_FACTOR, limit), centre);
    clearTimeout(wheelEnd);
    wheelEnd = window.setTimeout(() => {
      wheel = null;
      delete el.dataset.pinching;
      if (zoomedImage() && scale <= 1) resetZoom();
    }, WHEEL_END);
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
    forget();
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
        syncZoom();
      },
    );
  }

  // The focus goes to the item the Lightbox closes into: the one of the image in view, which is not the one that opened it after a swipe (its image is the named one, the item is
  // the control around it); where that item has no control of its own, back to what opened it.
  function restoreFocus() {
    const item = sources[current]?.closest<HTMLElement>('a[href], button, [tabindex]') ?? null;
    (item ?? from)?.focus();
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
          restoreFocus();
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
      if (!el.open) {
        track.replaceChildren();
        forget();
      }
    });
    restoreFocus();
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
    // The first finger of a gesture starts the count again, so a finger whose end was never seen is not counted.
    if (e.pointerType === 'touch' && e.isPrimary) touches.clear();
    if (e.pointerType === 'touch') touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // The second finger is a pinch, not a tap or a pan.
    if (e.pointerType === 'touch' && touches.size === 2) {
      pressed = null;
      lastTap = null;
      endDrag();
      beginPinch();
      return;
    }
    if (!e.isPrimary) {
      lastTap = null;
      endDrag();
      return;
    }
    // A press on a zoomed image may become a pan (the primary button of a mouse; a finger or a pen).
    const image = zoomedImage();
    if (!image || (e.pointerType === 'mouse' && e.button !== 0)) return;
    startDrag(e.pointerId, e.clientX, e.clientY, image);
  });
  track.addEventListener('pointermove', (e) => {
    if (touches.has(e.pointerId)) {
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      movePinch();
    }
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
  track.addEventListener('pointercancel', (e) => {
    pressed = null;
    lastTap = null;
    touches.delete(e.pointerId);
    if (pinch?.ids.includes(e.pointerId)) releasePinch(e.pointerId);
    else endDrag();
  });
  track.addEventListener('pointerup', (e) => {
    touches.delete(e.pointerId);
    releasePinch(e.pointerId);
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
  // A touchpad's pinch is a `wheel` with `ctrlKey`: not passive, so the browser's zoom of the page can be stopped.
  track.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) wheelPinch(e);
    },
    { passive: false },
  );
  track.addEventListener('dblclick', (e) => {
    const image = imageAt(e.target);
    if (pointer === 'mouse' && image) toggleZoom(image, e.clientX, e.clientY);
  });
  // An image that is decoded after the Lightbox has drawn it has a size to zoom to only then (a `load` does not bubble).
  track.addEventListener('load', () => syncZoom(), true);
  zoomIn?.addEventListener('click', () => zoomBy(1));
  zoomOut?.addEventListener('click', () => zoomBy(-1));
  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  el.addEventListener('keydown', (e) => {
    const step = rtl() ? -1 : 1;
    if (e.key === 'ArrowLeft') move(-step);
    else if (e.key === 'ArrowRight') move(step);
    else if (e.key === 'Home') slide(0);
    else if (e.key === 'End') slide(total - 1);
    // The keys of the browser's own zoom (Ctrl or Cmd with + or -) and Alt's are not ours.
    else if ((e.key === '+' || e.key === '=') && !(e.ctrlKey || e.metaKey || e.altKey)) zoomBy(1);
    else if (e.key === '-' && !(e.ctrlKey || e.metaKey || e.altKey)) zoomBy(-1);
    else return;
    e.preventDefault();
  });

  return { open, close: controls.close, move, index: () => current };
}
