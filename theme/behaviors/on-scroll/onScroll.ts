declare class ScrollTimeline extends AnimationTimeline {
  constructor(options: { source: Element });
}

function compress(bar: HTMLElement, start: number, saved: number, margin: number) {
  const full = bar.getBoundingClientRect().height;
  const range = {
    timeline: new ScrollTimeline({ source: document.documentElement }),
    rangeStart: `${start}px`,
    rangeEnd: `${start + saved}px`,
  };
  const size = (height: number, end: number) => ({ height: `${height}px`, minHeight: `${height}px`, marginBlockEnd: `${end}px` });
  const animations = [bar.animate([size(full, margin), size(full - saved, margin + saved)], { ...range, fill: 'both' })];
  const center = bar.querySelector<HTMLElement>(':scope > .mo-app-bar__center');
  if (center) {
    const spare = Math.max(0, saved - center.offsetHeight);
    animations.push(
      center.animate(
        [
          { opacity: 1, clipPath: 'inset(0px 0px 0px)' },
          { clipPath: 'inset(0px 0px 0px)', offset: spare / saved },
          { opacity: 0, clipPath: `inset(${saved - spare}px 0px 0px)` },
        ],
        { ...range, fill: 'backwards' },
      ),
    );
  }
  return animations;
}

const STICKY = ".mo-app-bar[data-scroll-behavior='Sticky']";

function before(element: Element, selector = '*') {
  const found: HTMLElement[] = [];
  for (let other = element.previousElementSibling; other; other = other.previousElementSibling)
    if (other.matches(selector)) found.push(other as HTMLElement);
  return found;
}

const stickyAbove = (element: Element) => before(element, STICKY).reduce((height, bar) => height + bar.offsetHeight, 0);

/** How far down the bars above an element reach while they all show. */
export const barsAbove = (element: Element) =>
  Math.max(
    0,
    ...before(element, `${STICKY}, .mo-app-bar[data-scroll-behavior='HideOnScroll']`).map((bar) => stickyAbove(bar) + bar.offsetHeight),
  );

/** Keeps `--mo-comp-app-bar-stack-offset` on an element at the height that `above` measures. */
export function stackUnder(element: HTMLElement, above = stickyAbove) {
  const stack = () => element.style.setProperty('--mo-comp-app-bar-stack-offset', `${above(element)}px`);
  const sizes = new ResizeObserver(stack);
  for (const other of before(element)) sizes.observe(other);
  return { stack, sizes };
}

export default function trackOnScroll(bar: HTMLElement) {
  let start = 0;
  let width = innerWidth;
  let folding: { end: number; margin: number; animations: Animation[] } | undefined;
  const unfold = () => {
    for (const animation of folding?.animations ?? []) animation.cancel();
    folding = undefined;
    bar.removeAttribute('data-folding');
    if (!bar.style.marginBlockEnd) return;
    bar.removeAttribute('data-collapsed');
    bar.style.marginBlockEnd = '';
  };
  const fold = () => {
    if (!bar.matches('.mo-app-bar--medium-flexible, .mo-app-bar--large-flexible')) return;
    if (!folding) {
      if (bar.hasAttribute('data-collapsed')) return;
      const style = getComputedStyle(bar);
      const saved = parseFloat(style.gridTemplateRows.split(' ')[1] ?? '');
      if (!(saved > 0)) return;
      const margin = parseFloat(style.marginBlockEnd) || 0;
      const smooth = typeof ScrollTimeline === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      folding = { end: start + saved, margin: margin + saved, animations: smooth ? compress(bar, start, saved, margin) : [] };
      bar.toggleAttribute('data-folding', smooth);
    }
    const folded = scrollY >= folding.end || (!folding.animations.length && bar.hasAttribute('data-collapsed'));
    bar.toggleAttribute('data-collapsed', folded);
    bar.style.marginBlockEnd = folded ? `${folding.margin}px` : '';
  };
  const { stack, sizes } = stackUnder(bar);
  const update = () => {
    stack();
    const { position, top: inset } = getComputedStyle(bar);
    const top = parseFloat(inset) || 0;
    const rect = bar.getBoundingClientRect();
    const stuck = scrollY > 0 && (position === 'sticky' || position === 'fixed') && rect.top <= top + 1;
    bar.toggleAttribute('data-stuck', stuck);
    if (stuck) return fold();
    start = Math.max(0, rect.top + scrollY - top);
    unfold();
  };
  const resize = () => {
    if (innerWidth !== width) unfold();
    width = innerWidth;
    update();
  };
  update();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', resize, { passive: true });
  return () => {
    sizes.disconnect();
    removeEventListener('scroll', update);
    removeEventListener('resize', resize);
    unfold();
    bar.style.removeProperty('--mo-comp-app-bar-stack-offset');
  };
}
