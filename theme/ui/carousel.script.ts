// What a carousel (Carousel.tsx) does on the site: its page indicator is shown, follows the scroll position and jumps
// to an item, and a multi-browse or hero carousel's items grow and shrink as they pass (carouselLayout in
// carouselLayout.ts). Run on every page by the theme's Base.astro (blockScripts, packages/editor/site/blockScripts.ts); without a carousel
// on the page it does nothing.
import { carouselLayout, scrollFor, shownItem, trackMoving } from '@theme/ui/carouselLayout';

export default function carousel() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((carousel) => {
    // The indicator is optional: a carousel without one (the Cards block's) has no dots to show or follow.
    const indicator = carousel.querySelector<HTMLElement>('[data-carousel-indicator]');
    const row = carousel.querySelector<HTMLElement>('[data-carousel-items]')!;
    const dots = [...carousel.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')];
    if (indicator) indicator.hidden = false;
    let stop: (() => void) | undefined = carouselLayout(carousel);
    trackMoving(carousel);
    // While the block is a page of its own (the Carousel's Show all page, `data-view`: its items in a grid, not a row), the row's shape is not worked out: it is as it was at the start when the page closes.
    const block = carousel.closest<HTMLElement>('[data-carousel-block]');
    if (block)
      new MutationObserver(() => {
        stop?.();
        stop = block.hasAttribute('data-view') ? undefined : carouselLayout(carousel);
      }).observe(block, { attributes: true, attributeFilter: ['data-view'] });

    const go = (i: number) => row.scrollTo({ left: scrollFor(row, i), behavior: reduce ? 'auto' : 'smooth' });
    const update = () => {
      if (!dots.length) return;
      const active = shownItem(row);
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === active)));
    };

    row.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    addEventListener('resize', update, { passive: true });
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    update();
  });
}
