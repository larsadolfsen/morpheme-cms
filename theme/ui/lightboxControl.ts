import { dialog } from '@theme/ui/dialogControl';
import { countText, indexAt, moved } from '@theme/ui/lightboxMath.mjs';

export type LightboxImage = {
  src: string;
  srcset?: string;
  sizes?: string;
  width?: number;
  height?: number;
  alt: string;
  caption?: string;
  video?: { src: string; title: string; ratio?: number };
};

export type LightboxControls = {
  open: (images: LightboxImage[], index: number, opener?: HTMLElement | null) => void;
  close: () => Promise<void>;
  move: (delta: number) => void;
  index: () => number;
};

export function lightbox(el: HTMLDialogElement, texts: { count: string }): LightboxControls {
  const controls = dialog(el);
  const track = el.querySelector<HTMLElement>('[data-lightbox-track]')!;
  const previous = el.querySelector<HTMLButtonElement>('[data-lightbox-previous]');
  const next = el.querySelector<HTMLButtonElement>('[data-lightbox-next]');
  const count = el.querySelector<HTMLElement>('[data-lightbox-count]');
  let total = 0;
  let current = 0;
  let from: HTMLElement | null = null;
  const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const rtl = () => getComputedStyle(el).direction === 'rtl';
  const stride = () => track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);

  function show(index: number) {
    current = index;
    if (count) count.textContent = countText(texts.count, index, total);
    if (previous) previous.disabled = index <= 0;
    if (next) next.disabled = index >= total - 1;
    play(index);
  }

  function go(index: number, behavior: ScrollBehavior) {
    const at = moved(index, 0, total);
    track.scrollTo({ left: (rtl() ? -1 : 1) * at * stride(), behavior });
    show(at);
  }

  function move(delta: number) {
    go(moved(current, delta, total), smooth());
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

  function open(images: LightboxImage[], index: number, opener?: HTMLElement | null) {
    if (el.open || !images.length) return;
    from = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    total = images.length;
    current = moved(index, 0, total);
    track.replaceChildren(...images.map(item));
    show(current);
    controls.open();
    go(current, 'auto');
    history.pushState({ moLightbox: true }, '');
  }

  el.addEventListener('close', () => {
    track.replaceChildren();
    from?.focus();
    from = null;
    if (history.state?.moLightbox) history.back();
  });
  window.addEventListener('popstate', () => {
    if (el.open && !history.state?.moLightbox) void controls.close();
  });

  let frame = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const at = indexAt(track.scrollLeft, stride(), total);
      if (at !== current) show(at);
    });
  });
  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  el.addEventListener('keydown', (e) => {
    const step = rtl() ? -1 : 1;
    if (e.key === 'ArrowLeft') move(-step);
    else if (e.key === 'ArrowRight') move(step);
    else if (e.key === 'Home') go(0, smooth());
    else if (e.key === 'End') go(total - 1, smooth());
    else return;
    e.preventDefault();
  });

  return { open, close: controls.close, move, index: () => current };
}
