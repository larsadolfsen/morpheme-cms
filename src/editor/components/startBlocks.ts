/** Starts what the site's own scripts start, for the blocks in a part of a drawn page, where no script runs. */
export function startBlocks(root: HTMLElement) {
  root.ownerDocument.documentElement.classList.add('mo-js');
  const found = (selector: string) => [root, ...root.querySelectorAll<HTMLElement>(selector)].filter((el) => el.matches(selector));
  const carousels = found('[data-carousel]');
  const filters = found('[data-filterable]');
  const start = (blocks: HTMLElement[], run: (block: HTMLElement) => void) => root.ownerDocument.defaultView && blocks.forEach(run);
  if (carousels.length) void import('@theme/ui/carousel.script').then(({ startCarousel }) => start(carousels, startCarousel));
  if (filters.length) void import('@theme/behaviors/filterable/filterable.script').then(({ startFilter }) => start(filters, startFilter));
}
