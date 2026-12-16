import { closePageView, openPageView } from '@theme/ui/pageView';
import { lightbox, type LightboxControls, type LightboxImage } from '@theme/ui/lightboxControl';
import { scrollFor } from '@theme/ui/carouselLayout';

export default function carouselBlock() {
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

  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const button = target?.closest<HTMLButtonElement>('[data-carousel-show-all]');
    const root = (button ?? target)?.closest<HTMLElement>('[data-carousel-block]');
    if (!root) return;
    if (button) openPageView(root, button, root.querySelector<HTMLElement>('.mo-top-app-bar__headline'));
    else if (target?.closest('[data-carousel-back]')) closePageView();
  });

  const targetOf = (item: HTMLElement) => item.querySelector<HTMLElement>('a[href], button') ?? (item.tabIndex === 0 ? item : null);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const root = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-block]');
      if (!root || root.hasAttribute('data-view') || (e.target as Element).closest('[data-carousel-show-all]')) return;
      const tabbable = [
        ...document.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]'),
      ].filter((el) => el.offsetParent !== null);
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
    if (!item || ((e.key === 'Home' || e.key === 'End') && e.target !== item && !(e.target as Element).matches('a[href]'))) return;
    const items = [...item.parentElement!.querySelectorAll<HTMLElement>('[data-carousel-item]')];
    const rtl = getComputedStyle(item).direction === 'rtl';
    const by = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
    const to = e.key === 'Home' ? items[0] : e.key === 'End' ? items[items.length - 1] : (items[items.indexOf(item) + by] ?? item);
    const next = targetOf(to);
    if (!next) return;
    e.preventDefault();
    next.focus({ preventScroll: true });
    const row = to.parentElement!;
    row.scrollTo({ left: scrollFor(row, items.indexOf(to)), behavior: 'auto' });
  });
}
