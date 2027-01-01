import { startFilter } from '@theme/behaviors/filterable/filterable.script';
import { startCarousel } from '@theme/ui/carousel.script';
import { widen } from '@theme/ui/carouselLayout';

/** Starts what the site's own scripts start, for the blocks in a part of a drawn page, where no script runs. */
export function startBlocks(root: HTMLElement) {
  root.ownerDocument.documentElement.classList.add('mo-js');
  for (const el of [root, ...root.querySelectorAll<HTMLElement>('[data-carousel], [data-filterable]')]) {
    if (el.dataset.carousel !== undefined) startCarousel(el);
    if (el.dataset.filterable !== undefined) startFilter(el);
  }
  for (const img of root.querySelectorAll<HTMLImageElement>(
    '[data-carousel-layout="multi-aspect-ratio"] .mo-carousel-item__media > img:not([width])',
  )) {
    img.addEventListener('load', () => widen(img), { once: true });
    img.loading = 'eager';
    if (img.complete) widen(img);
  }
}
