import { carouselLayout, scrollFor, shownItem } from '@theme/ui/carouselLayout';
import { dialog } from '@theme/ui/dialogControl';
import {
  containFit,
  copyWidth,
  countText,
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

const IMAGE_WAIT = 200;

const DOUBLE_TAP_WITHIN = 300;
const DOUBLE_TAP_NEAR = 24;

const PAN_FROM = 4;

const WHEEL_PER_FACTOR = 100;
const WHEEL_LINE = 16;
const WHEEL_END = 150;

type Point = { x: number; y: number };
type Frame = { left: number; top: number; width: number; height: number };

function pictureOf(image: HTMLImageElement, box: Frame): Frame {
  const fit = containFit(image.naturalWidth, image.naturalHeight, box.width, box.height);
  return { left: box.left + fit.x, top: box.top + fit.y, width: fit.width, height: fit.height };
}

export type LightboxImage = {
  src: string;
  srcset?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  video?: { src: string; title: string; ratio?: number };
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
  let target = 0;
  let from: HTMLElement | null = null;
  let sources: (HTMLElement | null)[] = [];
  let opening = false;
  const rtl = () => getComputedStyle(el).direction === 'rtl';
  const stage = el.querySelector<HTMLElement>('.mo-lightbox__stage')!;
  let stopLayout = () => {};

  function show(index: number) {
    if (index !== current) resetZoom();
    current = target = index;
    if (count) count.textContent = countText(texts.count, index, total);
    if (previous) previous.disabled = index <= 0;
    if (next) next.disabled = index >= total - 1;
    play(index);
    syncZoom();
  }

  const zoomedImage = () => track.querySelector<HTMLImageElement>('.mo-lightbox__image[data-zoomed]');

  let panX = 0;
  let panY = 0;
  let fitBox: Frame = { left: 0, top: 0, width: 0, height: 0 };
  let layout: Frame = fitBox;
  let originX = 0;
  let originY = 0;
  let scale = 1;
  let limit = 1;
  const copies = new Map<HTMLImageElement, { own: string; normal: string; keep: HTMLImageElement; sharp: boolean }>();
  const larges = new Map<HTMLImageElement, HTMLImageElement>();
  const forget = () => {
    copies.clear();
    larges.clear();
  };
  const srcsetOf = (image: HTMLImageElement) => copies.get(image)?.own ?? image.srcset;
  let step = 1;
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
  const touches = new Map<number, Point>();
  type Grip = ReturnType<typeof grip>;
  let pinch: { ids: [number, number]; held: Grip; span: number; scale: number } | null = null;
  let wheel: Grip | null = null;
  let wheelEnd = 0;

  function setPan(image: HTMLElement, x: number, y: number) {
    panX = x;
    panY = y;
    image.style.setProperty('--mo-comp-lightbox-pan-x', `${x}px`);
    image.style.setProperty('--mo-comp-lightbox-pan-y', `${y}px`);
  }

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
      view: viewOf(),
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

  async function sharpen(image: HTMLImageElement) {
    const copy = largestCopy(srcsetOf(image));
    if (!copy || copies.get(image)?.sharp) return;
    const address = new URL(copy.src, document.baseURI).href;
    if (image.currentSrc === address) return;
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

  function soften(image: HTMLImageElement) {
    const kept = copies.get(image);
    if (!kept?.sharp) return;
    copies.set(image, { ...kept, sharp: false });
    image.srcset = kept.normal;
  }

  const stepOf = (image: HTMLElement) => parseFloat(getComputedStyle(image).getPropertyValue('--mo-comp-lightbox-zoom-double-tap')) || 1;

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

  const limitOf = (image: HTMLImageElement) =>
    zoomLimit(
      copyWidth(srcsetOf(image), image.naturalWidth),
      containFit(image.naturalWidth, image.naturalHeight, image.clientWidth, image.clientHeight).width * devicePixelRatio,
    );

  function setOrigin(image: HTMLElement) {
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-x', `${((layout.left - fitBox.left + originX) / fitBox.width) * 100}%`);
    image.style.setProperty('--mo-comp-lightbox-zoom-origin-y', `${((layout.top - fitBox.top + originY) / fitBox.height) * 100}%`);
  }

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

  function toggleZoom(image: HTMLElement, x: number, y: number) {
    if (zoomedImage()) return resetZoom();
    if (!(image instanceof HTMLImageElement)) return;
    const max = limitOf(image);
    if (max <= 1) return;
    startZoom(image, max, x, y);
    scale = Math.min(step, max);
    syncZoom();
  }

  function zoomBy(direction: 1 | -1) {
    if (leaving || opening) return;
    const image = heroOf(current);
    if (!(image instanceof HTMLImageElement)) return;
    const zoomed = zoomedImage() === image;
    if (direction < 0) return void (zoomed && resetZoom());
    const view = viewOf();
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

  function grip(image: HTMLImageElement, centre: Point) {
    const along = (v: number, start: number, size: number) => Math.min(size, Math.max(0, (v - start) / scale));
    const pointX = along(centre.x, layout.left + panX + originX * (1 - scale), layout.width);
    const pointY = along(centre.y, layout.top + panY + originY * (1 - scale), layout.height);
    const pan = { x: reanchored(panX, scale, originX, pointX), y: reanchored(panY, scale, originY, pointY) };
    originX = pointX;
    originY = pointY;
    setPan(image, pan.x, pan.y);
    setOrigin(image);
    return { image, centre, pan, view: viewOf() };
  }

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

  function releasePinch(id: number) {
    if (!pinch || !pinch.ids.includes(id)) return;
    const image = pinch.held.image;
    endPinch();
    if (scale <= 1) return resetZoom();
    const [rest] = [...touches.entries()].filter(([other]) => other !== id);
    if (rest) startDrag(rest[0], rest[1].x, rest[1].y, image);
  }

  function wheelPinch(e: WheelEvent) {
    e.preventDefault();
    if (leaving || opening) return;
    const centre = { x: e.clientX, y: e.clientY };
    if (!wheel) {
      const image = heroOf(current);
      const zoomed = image !== null && zoomedImage() === image;
      const ready = pinchable(centre);
      if (!ready) return;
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

  function go(index: number) {
    const at = moved(index, 0, total);
    track.scrollTo({ left: scrollFor(track, at), behavior: 'auto' });
    show(at);
  }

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

  function carouselItem() {
    const li = document.createElement('li');
    li.className = 'mo-lightbox__item mo-carousel__item';
    li.dataset.carouselItem = '';
    const mask = document.createElement('div');
    mask.className = 'mo-carousel__item-mask';
    mask.dataset.carouselMask = '';
    const ring = document.createElement('span');
    ring.className = 'mo-carousel__item-ring';
    ring.dataset.carouselRing = '';
    ring.setAttribute('aria-hidden', 'true');
    li.append(mask, ring);
    return li;
  }

  function videoItem(image: LightboxImage) {
    const li = carouselItem();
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
    li.firstElementChild!.append(box);
    return li;
  }

  function item(image: LightboxImage, i: number) {
    if (image.video) return videoItem(image);
    const li = carouselItem();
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
    li.firstElementChild!.append(figure);
    return li;
  }

  const viewOf = () => (heroOf(current)?.closest('.mo-carousel__item') ?? track).getBoundingClientRect();

  const heroOf = (index: number) => track.children[index]?.querySelector<HTMLElement>('.mo-lightbox__image, .mo-lightbox__video') ?? null;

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
          stage.dataset.carousel = '';
          stage.dataset.carouselLayout = 'full-screen';
          track.dataset.carouselItems = '';
          stopLayout();
          stopLayout = carouselLayout(stage);
          go(current);
          history.pushState({ moLightbox: true }, '');
        } finally {
          opening = false;
        }
        await ready(heroOf(current));
        syncZoom();
      },
    );
  }

  function leave(close: () => void) {
    if (leaving || opening) return;
    leaving = true;
    resetZoom(true);
    const at = current;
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

  el.addEventListener('close', () => {
    void Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(() => {
      if (!el.open) {
        stopLayout();
        stopLayout = () => {};
        delete stage.dataset.carousel;
        delete stage.dataset.carouselLayout;
        delete track.dataset.carouselItems;
        track.replaceChildren();
        forget();
      }
    });
    from?.focus();
    from = null;
    if (history.state?.moLightbox) history.back();
  });
  window.addEventListener('popstate', () => {
    if (el.open && !history.state?.moLightbox) controls.close();
  });

  let frame = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const at = shownItem(track);
      if (at !== current) show(at);
    });
  });
  const imageAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('.mo-lightbox__image') : null);
  let pointer = 'mouse';
  let pressed: { x: number; y: number } | null = null;
  let lastTap: { time: number; x: number; y: number } | null = null;
  track.addEventListener('pointerdown', (e) => {
    pointer = e.pointerType;
    pressed = e.isPrimary ? { x: e.clientX, y: e.clientY } : null;
    if (e.pointerType === 'touch' && e.isPrimary) touches.clear();
    if (e.pointerType === 'touch') touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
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
      drag.panning = true;
      pressed = null;
      lastTap = null;
      el.dataset.panning = '';
      track.setPointerCapture(e.pointerId);
    }
    const { box, view } = drag;
    setPan(
      drag.image,
      panned(drag.startX, dx, box.left - drag.startX, box.width, view.left, view.width),
      panned(drag.startY, dy, box.top - drag.startY, box.height, view.top, view.height),
    );
  });
  track.addEventListener('lostpointercapture', (e) => {
    if (e.target === track && drag?.id === e.pointerId) endDrag();
  });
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
    else if ((e.key === '+' || e.key === '=') && !(e.ctrlKey || e.metaKey || e.altKey)) zoomBy(1);
    else if (e.key === '-' && !(e.ctrlKey || e.metaKey || e.altKey)) zoomBy(-1);
    else return;
    e.preventDefault();
  });

  return { open, close: controls.close, move, index: () => current };
}
