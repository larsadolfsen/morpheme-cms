import { carouselLayout, scrollFor, shownItem, trackSteps } from '@theme/ui/carouselLayout';

export default function carousel() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((carousel) => {
    const indicator = carousel.querySelector<HTMLElement>('[data-carousel-indicator]');
    const row = carousel.querySelector<HTMLElement>('[data-carousel-items]')!;
    const dots = [...carousel.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')];
    if (indicator) indicator.hidden = false;
    let stop: (() => void) | undefined = carouselLayout(carousel);
    trackSteps(carousel);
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
