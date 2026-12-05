// What "Carousel" does in a browser on the site: its row (View.tsx) has `Show all` (or, with a header, the arrow next to it, which
// does the same) that opens the Show all page (theme/ui/pageView.ts: the items in the theme's grid, a page of its own; the phone's Back
// and its back arrow close it), a tap on an image or video that opens the Lightbox, and the arrow keys, which move focus from one item to the next or the one before
// (the items are not tab stops except through their link or first button, and a text-only item itself). Run on every page by the theme's
// Base.astro (blockScripts, packages/editor/site/blockScripts.ts); without such a block it does nothing.
import { closePageView, openPageView } from '@theme/ui/pageView';
import { lightbox, type LightboxControls, type LightboxImage } from '@theme/ui/lightboxControl';
import { scrollFor } from '@theme/ui/carouselLayout';

export default function carouselBlock() {
  // A tap on a plain image or video (no page, not a card) opens the carousel's images and videos full screen, at the one tapped (the Lightbox, as the image grid's); a video plays there, whole, with its own controls.
  const viewers = new WeakMap<HTMLElement, LightboxControls>();
  const imageOf = (el: HTMLElement): LightboxImage => {
    if (el.dataset.carouselVideo)
      return {
        src: '',
        alt: '',
        video: { src: el.dataset.carouselVideo, title: el.dataset.title ?? '', ratio: Number(el.dataset.aspect) || undefined },
        from: el.querySelector<HTMLElement>('.mo-block-carousel__item-media') ?? el,
      };
    const img = el.querySelector<HTMLImageElement>('img')!;
    return {
      src: img.getAttribute('src') ?? img.currentSrc,
      srcset: img.getAttribute('srcset') ?? undefined,
      sizes: img.getAttribute('srcset') ? '100vw' : undefined,
      width: Number(img.getAttribute('width')) || undefined,
      height: Number(img.getAttribute('height')) || undefined,
      alt: img.alt,
      caption: el.dataset.caption || undefined,
      // The item's image is the one the Lightbox grows from and closes into (a container transform).
      from: img,
    };
  };
  const view = (tapped: HTMLElement) => {
    const root = tapped.closest<HTMLElement>('[data-carousel-block]');
    const el = root?.querySelector<HTMLDialogElement>('dialog[data-lightbox]');
    if (!root || !el) return false;
    let viewer = viewers.get(root);
    if (!viewer) viewers.set(root, (viewer = lightbox(el, { count: el.dataset.position ?? '{index} of {total}' })));
    const images = [...root.querySelectorAll<HTMLElement>('[data-carousel-image], [data-carousel-video]')];
    viewer.open(images.map(imageOf), Math.max(0, images.indexOf(tapped)), tapped.closest<HTMLElement>('[data-carousel-item]') ?? tapped);
    return true;
  };
  // Capture phase: a video's facade (Base.astro) would otherwise play the video in the row before this runs.
  document.addEventListener(
    'click',
    (e) => {
      const mouse = e as MouseEvent;
      if (mouse.defaultPrevented || mouse.button !== 0 || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey) return;
      const tapped = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-image], [data-carousel-video]');
      if (tapped && view(tapped)) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const item = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-item]');
    const tapped = item?.querySelector<HTMLElement>('[data-carousel-image], [data-carousel-video]');
    if (item && tapped && e.target === item && view(tapped)) e.preventDefault();
  });

  // `Show all` and the header's arrow open the Show all page (pageView.ts): every item in the theme's grid, a page of its own with the header as its title. Its back arrow goes back.
  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const button = target?.closest<HTMLButtonElement>('[data-carousel-show-all]');
    const root = (button ?? target)?.closest<HTMLElement>('[data-carousel-block]');
    if (!root) return;
    if (button) openPageView(root, button, root.querySelector<HTMLElement>('.mo-top-app-bar__headline'));
    else if (target?.closest('[data-carousel-back]')) closePageView();
  });

  // The thing to focus in a card: its link, its first button, or the card itself when there is nothing in it.
  const targetOf = (item: HTMLElement) => item.querySelector<HTMLElement>('a[href], button') ?? (item.tabIndex === 0 ? item : null);
  document.addEventListener('keydown', (e) => {
    // Up and Down leave the carousel (M3, Accessibility, Keyboard navigation): to the next control after it (`Show all`) or the one before it.
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const root = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-block]');
      if (!root || root.hasAttribute('data-view') || (e.target as Element).closest('[data-carousel-show-all]')) return;
      const tabbable = [
        ...document.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]'),
      ].filter((el) => el.offsetParent !== null);
      // The carousel's own stops are its cards; `Show all` under it is the control Down leaves to. The header's arrow is above the items: Up leaves to it, Down to what follows.
      const showAll = root.querySelector<HTMLElement>('[data-carousel-show-all]');
      const below = showAll && !showAll.hasAttribute('data-carousel-arrow') ? showAll : null;
      const inside = tabbable.filter((el) => root.contains(el) && el !== showAll);
      const after = below && tabbable.includes(below) ? below : tabbable[tabbable.indexOf(inside[inside.length - 1]) + 1];
      const target = e.key === 'ArrowDown' ? after : tabbable[tabbable.indexOf(inside[0]) - 1];
      if (!target) return;
      e.preventDefault();
      target.focus();
      return;
    }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    const item = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-block] [data-carousel-item]');
    // Home and End are for the item itself or its link, not for a field or a button the item holds, which use them in their own way.
    if (!item || ((e.key === 'Home' || e.key === 'End') && e.target !== item && !(e.target as Element).matches('a[href]'))) return;
    const items = [...item.parentElement!.querySelectorAll<HTMLElement>('[data-carousel-item]')];
    // Right goes on, Left goes back (the other way round when the page is right-to-left); Home and End go to the first and the last.
    const rtl = getComputedStyle(item).direction === 'rtl';
    const by = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
    const to = e.key === 'Home' ? items[0] : e.key === 'End' ? items[items.length - 1] : (items[items.indexOf(item) + by] ?? item);
    const next = targetOf(to);
    if (!next) return;
    e.preventDefault();
    // Only the row moves, never the page (no scrollIntoView: it lands the item under the sticky bars and scrolls the page up or down too).
    next.focus({ preventScroll: true });
    const row = to.parentElement!;
    row.scrollTo({ left: scrollFor(row, items.indexOf(to)), behavior: 'auto' });
  });
}
