import { carouselLayout, scrollFor, shownItem, trackSteps, widen } from '@theme/ui/carouselLayout';
import { closePageView, openPageView } from '@theme/ui/pageView';

/** Lays out one carousel, and shows its dots and arrows. */
export function startCarousel(carousel: HTMLElement) {
  const view = carousel.ownerDocument.defaultView!;
  const reduce = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const indicator = carousel.querySelector<HTMLElement>('[data-carousel-indicator]');
  const row = carousel.querySelector<HTMLElement>('[data-carousel-items]')!;
  const dots = [...carousel.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')];
  if (indicator) indicator.hidden = false;
  let stop: (() => void) | undefined = carouselLayout(carousel);
  trackSteps(carousel);
  if (carousel.dataset.carouselLayout === 'multi-aspect-ratio')
    for (const img of carousel.querySelectorAll<HTMLImageElement>('.mo-carousel-item__media > img:not([width])')) {
      if (img.complete) widen(img);
      else img.addEventListener('load', () => widen(img), { once: true });
    }
  const frame = carousel.closest<HTMLElement>('[data-carousel-frame]');
  if (frame)
    new MutationObserver(() => {
      stop?.();
      stop = frame.hasAttribute('data-view') ? undefined : carouselLayout(carousel);
    }).observe(frame, { attributes: true, attributeFilter: ['data-view'] });

  const go = (i: number) => row.scrollTo({ left: scrollFor(row, i), behavior: reduce ? 'auto' : 'smooth' });
  const update = () => {
    if (!dots.length) return;
    const active = shownItem(row);
    dots.forEach((d, n) => d.setAttribute('aria-current', String(n === active)));
  };

  row.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  view.addEventListener('resize', update, { passive: true });
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  update();
}

export default function carousel() {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach(startCarousel);

  document.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const button = target?.closest<HTMLButtonElement>('[data-carousel-show-all]');
    const root = (button ?? target)?.closest<HTMLElement>('[data-carousel-frame]');
    if (!root) return;
    if (button) openPageView(root, button, root.querySelector<HTMLElement>('.mo-app-bar__headline'));
    else if (target?.closest('[data-carousel-back]')) closePageView();
  });

  const targetOf = (item: HTMLElement) => item.querySelector<HTMLElement>('a[href], button') ?? (item.tabIndex === 0 ? item : null);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const root = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-frame]');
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
    const item = (e.target as Element | null)?.closest<HTMLElement>('[data-carousel-frame] [data-carousel-item]');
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
