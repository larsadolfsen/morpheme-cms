// What a lightbox (Lightbox.tsx in its <dialog>) does in a browser, for the script that opens it (a block's: the image grid's script.ts):
// lightbox(el, { count }) gives it open(images, index, opener), close(), move(delta) and the index it shows. open() fills the track with the images (an <li> with a
// <figure>: the image in its own proportions, its caption under it), opens the dialog (native <dialog>: dialogControl.ts: the focus moves into it and
// is trapped, Escape and the close button close it, the scrim and the page behind it are the dialog's) and puts the image `index` in view at once; the
// track snaps, so a swipe, a trackpad and the arrow keys scroll one image at a time, and the Previous and Next buttons scroll by one image's width (at
// once with reduced motion). Left and Right move (the other way on a right-to-left page), Home and End go to the first and the last; the count
// (the site's text, "3 of 12") is written where the image changes, which is announced politely. close() puts the focus back on what opened it.
// Opening it pushes one history entry with no address change, so Back closes it; closing it any other way goes back over that entry. It needs no library, no inline script and no address outside the site.
import { dialog } from '@theme/ui/dialogControl';
import { countText, indexAt, moved } from '@theme/ui/lightboxMath.mjs';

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
};

export type LightboxControls = {
  open: (images: LightboxImage[], index: number, opener?: HTMLElement | null) => void;
  close: () => void;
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
  // One image's step along the track: its width and the gap to the next (a phone has a 16 dp gap).
  const stride = () => track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0);

  // The count, and the buttons at the first and the last image.
  function show(index: number) {
    current = index;
    if (count) count.textContent = countText(texts.count, index, total);
    if (previous) previous.disabled = index <= 0;
    if (next) next.disabled = index >= total - 1;
    play(index);
  }

  // The image `index` in view: by scrolling the track to it.
  function go(index: number, behavior: ScrollBehavior) {
    const at = moved(index, 0, total);
    track.scrollTo({ left: (rtl() ? -1 : 1) * at * stride(), behavior });
    show(at);
  }

  function move(delta: number) {
    go(moved(current, delta, total), smooth());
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

  function open(images: LightboxImage[], index: number, opener?: HTMLElement | null) {
    if (el.open || !images.length) return;
    from = opener ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    total = images.length;
    current = moved(index, 0, total);
    track.replaceChildren(...images.map(item));
    show(current);
    controls.open();
    go(current, 'auto');
    // One history entry, the address unchanged, so the phone's and the browser's Back close it (below).
    history.pushState({ moLightbox: true }, '');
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
