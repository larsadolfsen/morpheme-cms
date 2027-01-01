import { keptSamples } from '@theme/ui/carouselKeyframes.mjs';

export type CarouselLayout = 'multi-browse' | 'uncontained' | 'multi-aspect-ratio' | 'hero' | 'full-screen';
export type CarouselAlignment = 'start' | 'center';

export const aspectRange = { min: 9 / 16, max: 16 / 9 } as const;

export const aspectOf = (aspect?: number) =>
  typeof aspect === 'number' && Number.isFinite(aspect) && aspect > 0 ? Math.min(aspectRange.max, Math.max(aspectRange.min, aspect)) : 1;

/** Gives a photo's item the shape of the photo. */
export const widen = (img: HTMLImageElement) => {
  const { naturalWidth, naturalHeight } = img;
  if (!naturalWidth || !naturalHeight) return;
  const item = img.closest<HTMLElement>('[data-carousel-item]');
  item?.style.setProperty('--mo-comp-carousel-item-aspect', String(aspectOf(naturalWidth / naturalHeight)));
  const row = item?.closest<HTMLElement>('[data-carousel-items]');
  if (row)
    row.style.setProperty(
      '--mo-comp-carousel-widest',
      String(
        Math.max(
          1,
          ...[...row.querySelectorAll<HTMLElement>('[data-carousel-item]')].map(
            (li) => Number(li.style.getPropertyValue('--mo-comp-carousel-item-aspect')) || 1,
          ),
        ),
      ),
    );
};

export const keylineLayouts: CarouselLayout[] = ['multi-browse', 'hero'];

export const scriptedLayouts: CarouselLayout[] = [...keylineLayouts, 'full-screen'];

export const FULL_SCREEN_AS_HERO = '(min-width: 52.5rem), (orientation: landscape)';

declare class ScrollTimeline extends AnimationTimeline {
  constructor(options: { source: Element; axis?: 'block' | 'inline' | 'x' | 'y' });
}

type Keyline = { loc: number; size: number };
type State = { lines: Keyline[]; offsets: number[]; focal: number };

export function lengthOf(el: HTMLElement, name: string, fallback: number) {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(value);
  if (Number.isNaN(n)) return fallback;
  if (value.endsWith('rem')) return n * parseFloat(getComputedStyle(el.ownerDocument.documentElement).fontSize);
  return n;
}

export function arrangement(
  layout: CarouselLayout,
  alignment: CarouselAlignment,
  count: number,
  width: number,
  gap: number,
  { large, smallMin, smallMax, height }: { large: number; smallMin: number; smallMax: number; height: number },
): number[] {
  const even = (n: number) => Array<number>(n).fill((width - (n - 1) * gap) / n);
  if (layout === 'hero') {
    const smalls = Math.min(alignment === 'center' ? 2 : 1, count - 1);
    if (smalls < 1) return even(count);
    if (smalls < (alignment === 'center' ? 2 : 1)) {
      const l = width - smallMax - gap;
      return [l, smallMax];
    }
    let n = 1;
    const sizeOf = (k: number) => (width - smalls * smallMax - (k + smalls - 1) * gap) / k;
    while (alignment !== 'center' && sizeOf(n) > 2 * height && n + smalls < count) n++;
    const l = sizeOf(n);
    const larges = Array<number>(n).fill(l);
    return alignment === 'center' ? [smallMax, ...larges, smallMax] : [...larges, smallMax];
  }
  let best: { sizes: number[]; cost: number } | undefined;
  for (const medium of [1, 0]) {
    for (let n = 1; n + medium + 1 <= count; n++)
      for (const small of [smallMax, smallMin]) {
        const l = (width - small - (n + medium) * gap - (medium * small) / 2) / (n + medium / 2);
        if (l < small * 2) continue;
        const cost = Math.abs(l - large);
        if (!best || cost < best.cost) best = { sizes: [...Array<number>(n).fill(l), ...(medium ? [(l + small) / 2] : []), small], cost };
      }
    if (best) break;
  }
  return best?.sizes ?? even(Math.max(1, count));
}

const SUBPIXEL_TOLERANCE_PX = 2;

function stateOf(
  sizes: number[],
  width: number,
  gap: number,
  large: number,
  anchor: 'first' | 'last',
  reach = { before: 0, after: 0 },
  out = 0,
): State {
  const lines: Keyline[] = [
    { loc: -2 * gap - out - reach.before, size: 0 },
    { loc: -gap - out - reach.before / 2, size: reach.before },
  ];
  let x = 0;
  for (const size of sizes) {
    lines.push({ loc: x + size / 2, size });
    x += size + gap;
  }
  lines.push({ loc: x + out + reach.after / 2, size: reach.after });
  lines.push({ loc: x + out + reach.after + gap, size: 0 });
  const at = (i: number) => Math.abs(lines[i].size - large) < 0.5;
  const focal = anchor === 'first' ? lines.findIndex((_, i) => at(i)) : lines.findLastIndex((_, i) => at(i));
  const step = large + gap;
  return { lines, offsets: lines.map((_, i) => lines[focal].loc + (i - focal) * step), focal };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: State, b: State, t: number): State => ({
  lines: a.lines.map((l, i) => ({ loc: lerp(l.loc, b.lines[i].loc, t), size: lerp(l.size, b.lines[i].size, t) })),
  offsets: a.offsets.map((o, i) => lerp(o, b.offsets[i], t)),
  focal: a.focal,
});

export function carouselLayout(root: HTMLElement): () => void {
  const declared = (root.dataset.carouselLayout ?? 'uncontained') as CarouselLayout;
  if (declared !== 'full-screen') return runLayout(root, declared);
  const query = root.ownerDocument.defaultView!.matchMedia(FULL_SCREEN_AS_HERO);
  let stop = () => {};
  const sync = () => {
    stop();
    if (!query.matches) return void (stop = () => {});
    root.classList.replace('mo-is-full-screen', 'mo-is-hero');
    const run = runLayout(root, 'hero');
    stop = () => {
      run();
      root.classList.replace('mo-is-hero', 'mo-is-full-screen');
    };
  };
  query.addEventListener('change', sync);
  sync();
  return () => {
    query.removeEventListener('change', sync);
    stop();
  };
}

function runLayout(root: HTMLElement, layout: CarouselLayout): () => void {
  const alignment = (root.dataset.carouselAlignment ?? 'start') as CarouselAlignment;
  const row = root.querySelector<HTMLElement>('[data-carousel-items]');
  if (!row || !keylineLayouts.includes(layout)) return () => {};
  const reduce = root.ownerDocument.defaultView!.matchMedia('(prefers-reduced-motion: reduce)');
  const scrollDriven = typeof ScrollTimeline === 'function';
  const items = [...row.querySelectorAll<HTMLElement>('[data-carousel-item]')];
  const masks = items.map((item) => item.querySelector<HTMLElement>('[data-carousel-mask]'));
  const rings = items.map((item) => item.querySelector<HTMLElement>('[data-carousel-ring]'));
  let start: State, normal: State, end: State, large: number;
  let beforeEnd: State | undefined;
  let grown: number[] = [];
  let lead = 0;
  let extra = 0;
  let stride = 0;
  let toStart = 0;
  let toEnd = 0;
  let at: number[] = [];
  let max = 0;
  let dir: 1 | -1 = 1;
  const scrolled = () => dir * row!.scrollLeft;
  const written: { shift: number; inset: number; mask: number }[] = items.map(() => ({ shift: NaN, inset: NaN, mask: NaN }));
  const FAST = 24;
  let last = 0;
  let settle = 0;

  function measure() {
    const style = getComputedStyle(row!);
    dir = style.direction === 'rtl' ? -1 : 1;
    row!.style.paddingInlineEnd = '';
    const pad = parseFloat(style.paddingInlineStart) || 0;
    const padEnd = parseFloat(style.paddingInlineEnd) || 0;
    const width = row!.clientWidth - pad - padEnd;
    const gap = parseFloat(style.columnGap) || 0;
    const sizes = arrangement(layout, alignment, items.length, width, gap, {
      large: lengthOf(root, '--mo-comp-carousel-large-item-width', 200),
      smallMin: lengthOf(root, '--mo-comp-carousel-small-item-min-width', 40),
      smallMax: lengthOf(root, '--mo-comp-carousel-small-item-max-width', 56),
      height: row!.clientHeight,
    });
    large = Math.max(...sizes);
    row!.style.setProperty('--mo-comp-carousel-item-width', `${large}px`);
    rests.delete(row!);
    const reach = { before: pad, after: padEnd };
    const out =
      Math.max(0, Math.min(pad, lengthOf(root, '--mo-comp-carousel-rest-strip', 16)) - gap) + (pad > 0 ? SUBPIXEL_TOLERANCE_PX : 0);
    normal = stateOf(sizes, width, gap, large, 'first', reach, out);
    start =
      alignment === 'center'
        ? { ...normal, offsets: normal.offsets.map((o) => o + large / 2 - normal.offsets[2]) }
        : stateOf(
            [...sizes].sort((a, b) => b - a),
            width,
            gap,
            large,
            'first',
            reach,
            out,
          );
    end = stateOf(
      [...sizes].sort((a, b) => a - b),
      width,
      gap,
      large,
      'last',
      reach,
      out,
    );
    lead = normal.lines[normal.focal].loc - large / 2;
    row!.style.scrollPaddingInlineStart = `${lead + pad}px`;
    toStart = start.offsets[0] - normal.offsets[0];
    toEnd = normal.offsets[0] - end.offsets[0];
    const first = items[0] ? startEdge(items[0], dir) : 0;
    at = items.map((item) => dir * (startEdge(item, dir) - first));
    max = row!.scrollWidth - row!.clientWidth;
    extra = 0;
    beforeEnd = undefined;
    grown = items.map(() => 0);
    stride = large + gap;
    if (layout === 'multi-browse' && !reduce.matches && max > 0 && items.length > 1) {
      const next = at.map((a) => a - lead).find((x) => x >= max - 1);
      if (next !== undefined && next > max) {
        extra = next - max;
        row!.style.paddingInlineEnd = `${padEnd + extra}px`;
        max += extra;
      }
      end = { ...end, offsets: end.offsets.map((o) => o - extra) };
      toEnd = Math.min(toEnd, stride);
      const k = at.findIndex((a) => Math.abs(a - lead - (max - toEnd)) < 1);
      const q = items.length - 1 - k;
      const small = lengthOf(root, '--mo-comp-carousel-small-item-max-width', 56);
      const wide = q > 0 ? (width - 2 * small - (q + 1) * gap) / q : 0;
      if (k > 0 && items.length - k < sizes.length && wide >= large && max - 2 * toEnd >= toStart) {
        const lines = stateOf([small, ...Array<number>(q).fill(wide), small], width, gap, wide, 'first', reach, out).lines;
        if (lines.length === normal.lines.length) {
          beforeEnd = { lines, offsets: normal.offsets.map((o) => o - stride), focal: normal.focal + 1 };
          const grow = 4 * Math.ceil((wide - large) / 8);
          for (let i = k; i < items.length - 1; i++) grown[i] = grow;
        }
      }
    }
    items.forEach((item, i) => {
      if (grown[i] > 0) item.style.setProperty('--mo-comp-carousel-mask-grow', `${grown[i]}px`);
      else item.style.removeProperty('--mo-comp-carousel-mask-grow');
    });
    written.forEach((w) => (w.shift = w.inset = w.mask = NaN));
    drive();
    update();
  }

  let driven = false;
  let animations: Animation[] = [];
  function undrive() {
    animations.forEach((a) => a.cancel());
    animations = [];
    driven = false;
    root.removeAttribute('data-carousel-driven');
  }
  function drive() {
    undrive();
    if (!scrollDriven || reduce.matches || max <= 0) return;
    const timeline = new ScrollTimeline({ source: row!, axis: 'inline' });
    const radius = (el: HTMLElement) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const radii = masks.map((m) => (m ? radius(m) : 0));
    const samples: { shift: number; inset: number; fade: number }[][] = [];
    const STEP = 2;
    const count = Math.max(2, Math.ceil(max / STEP) + 1);
    for (let n = 0; n < count; n++) samples.push(shapesAt((n / (count - 1)) * max));
    const keep = (values: number[][]) => keptSamples(values, 0.05);
    const options = { timeline, fill: 'both' as FillMode, easing: 'linear' };
    const frames = (values: number[][], make: (v: number[]) => Keyframe): Keyframe[] =>
      keep(values).map((n) => ({ offset: n / (count - 1), ...make(values[n]) }));
    items.forEach((item, i) => {
      const mask = masks[i];
      if (!mask) return;
      const shape = samples.map((frame) => frame[i]);
      animations.push(
        mask.animate(
          frames(
            shape.map((f) => [f.shift]),
            ([shift]) => ({ transform: `translateX(${dir * shift}px)` }),
          ),
          options,
        ),
        ...(rings[i]
          ? [
              rings[i]!.animate(
                frames(
                  shape.map((f) => [f.shift]),
                  ([shift]) => ({ transform: `translateX(${dir * shift}px)` }),
                ),
                options,
              ),
              rings[i]!.animate(
                frames(
                  shape.map((f) => [f.inset]),
                  ([inset]) => ({ marginInline: `${inset - grown[i]}px` }),
                ),
                options,
              ),
            ]
          : []),
        mask.animate(
          frames(
            shape.map((f) => [f.inset]),
            ([inset]) => ({ clipPath: `inset(0px ${inset}px 0px ${inset}px round ${radii[i]}px)` }),
          ),
          options,
        ),
      );
      item.querySelectorAll<HTMLElement>('[data-carousel-fade]').forEach((el) => {
        const [from, steep] = el.dataset.carouselFade!.split(/\s+/).map(Number);
        animations.push(
          el.animate(
            frames(
              shape.map((f) => [Math.max(0, Math.min(1, 1 - (f.fade - from) * steep))]),
              ([opacity]) => ({ opacity: String(opacity) }),
            ),
            options,
          ),
        );
      });
      item.querySelectorAll<HTMLElement>('[data-carousel-inset]').forEach((el) => {
        animations.push(
          el.animate(
            frames(
              shape.map((f) => [f.inset]),
              ([inset]) => ({ paddingInline: `calc(${el.dataset.carouselInset} + ${inset}px)` }),
            ),
            options,
          ),
        );
      });
    });
    driven = true;
    root.setAttribute('data-carousel-driven', 'scroll');
    items.forEach((item, i) => {
      item.style.removeProperty('--mo-comp-carousel-mask');
      masks[i]?.style.removeProperty('transform');
      masks[i]?.style.removeProperty('--mo-comp-carousel-mask-inset');
      rings[i]?.style.removeProperty('transform');
      rings[i]?.style.removeProperty('margin-inline');
    });
    written.forEach((w) => (w.shift = w.inset = w.mask = NaN));
  }

  function ring(i: number) {
    const el = rings[i];
    const mask = masks[i];
    if (!el || !mask) return;
    el.style.transform = mask.style.transform;
    el.style.marginInline = `${(parseFloat(mask.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0) - grown[i]}px`;
  }

  function settleDriven() {
    const shapes = shapesAt(scrolled());
    items.forEach((item, i) => {
      const mask = masks[i];
      const w = written[i];
      if (!mask) return;
      if (shapes[i].shift !== w.shift) mask.style.transform = `translateX(${dir * (w.shift = shapes[i].shift)}px)`;
      if (shapes[i].inset !== w.inset) mask.style.setProperty('--mo-comp-carousel-mask-inset', `${(w.inset = shapes[i].inset)}px`);
      ring(i);
      if (shapes[i].fade !== w.mask) item.style.setProperty('--mo-comp-carousel-mask', String((w.mask = shapes[i].fade)));
    });
  }

  function update() {
    if (driven && !reduce.matches) return void settleDriven();
    if (reduce.matches) {
      items.forEach((item, i) => {
        masks[i]?.style.removeProperty('transform');
        masks[i]?.style.setProperty('--mo-comp-carousel-mask-inset', `${grown[i] ?? 0}px`);
        ring(i);
        item.style.setProperty('--mo-comp-carousel-mask', '0');
      });
      return;
    }
    const s = scrolled();
    const fast = Math.abs(s - last) > FAST;
    last = s;
    clearTimeout(settle);
    if (fast) settle = window.setTimeout(update, 80);
    const shapes = shapesAt(s);
    items.forEach((item, i) => {
      const mask = masks[i];
      if (!mask) return;
      const { shift, inset, fade } = shapes[i];
      const w = written[i];
      if (shift !== w.shift) mask.style.transform = `translateX(${dir * (w.shift = shift)}px)`;
      if (inset !== w.inset) mask.style.setProperty('--mo-comp-carousel-mask-inset', `${(w.inset = inset)}px`);
      ring(i);
      if (!fast && fade !== w.mask) item.style.setProperty('--mo-comp-carousel-mask', String((w.mask = fade)));
    });
  }

  function shapesAt(s: number) {
    let state = start;
    if (max > 0) {
      const k = Math.min(1, max / (toStart + toEnd || 1));
      const a = toStart * k;
      const b = toEnd * k;
      state =
        s < a
          ? mix(start, normal, s / a)
          : s > max - b
            ? mix(beforeEnd ?? normal, end, (s - (max - b)) / b)
            : beforeEnd && s > max - 2 * b
              ? mix(normal, beforeEnd, (s - (max - 2 * b)) / b)
              : normal;
    }
    const { lines, offsets } = state;
    return items.map((_, i) => {
      const c = at[i] + large / 2 - s;
      let loc: number;
      let size: number;
      const last = lines.length - 1;
      if (c <= offsets[0]) [loc, size] = [lines[0].loc + c - offsets[0], lines[0].size];
      else if (c >= offsets[last]) [loc, size] = [lines[last].loc + c - offsets[last], lines[last].size];
      else {
        const j = offsets.findIndex((o, n) => c >= o && c <= offsets[n + 1]);
        const t = (c - offsets[j]) / (offsets[j + 1] - offsets[j]);
        loc = lerp(lines[j].loc, lines[j + 1].loc, t);
        size = lerp(lines[j].size, lines[j + 1].size, t);
      }
      return {
        shift: Math.round((loc - c) * 100) / 100,
        inset: Math.round(Math.max(0, (large + 2 * (grown[i] ?? 0) - size) / 2) * 100) / 100,
        fade: Math.round(Math.max(0, Math.min(1, 1 - size / large)) * 1000) / 1000,
      };
    });
  }

  let frame = 0;
  const onScroll = () => {
    if (driven) {
      clearTimeout(settle);
      settle = window.setTimeout(settleDriven, 150);
      return;
    }
    if (!frame) frame = requestAnimationFrame(() => ((frame = 0), update()));
  };
  const onReduce = () => (measure(), drive(), update());
  row.addEventListener('scroll', onScroll, { passive: true });
  reduce.addEventListener('change', onReduce);
  const onFocus = (e: FocusEvent) => {
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLElement>('[data-carousel-item]');
    if (!item || !target.matches(':focus-visible')) return;
    item.scrollIntoView({ block: 'nearest', inline: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
  };
  row.addEventListener('focusin', onFocus);
  const resized = new ResizeObserver(() => measure());
  resized.observe(row);
  measure();
  root.setAttribute('data-carousel-ready', '');

  return () => {
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    row.removeEventListener('scroll', onScroll);
    row.removeEventListener('focusin', onFocus);
    reduce.removeEventListener('change', onReduce);
    resized.disconnect();
    undrive();
    root.removeAttribute('data-carousel-ready');
    row.style.removeProperty('--mo-comp-carousel-item-width');
    row.style.scrollPaddingInlineStart = '';
    row.style.paddingInlineEnd = '';
    items.forEach((item, i) => {
      item.style.removeProperty('--mo-comp-carousel-mask');
      item.style.removeProperty('--mo-comp-carousel-mask-grow');
      masks[i]?.style.removeProperty('transform');
      masks[i]?.style.removeProperty('--mo-comp-carousel-mask-inset');
      rings[i]?.style.removeProperty('transform');
      rings[i]?.style.removeProperty('margin-inline');
    });
  };
}

function startEdge(item: HTMLElement, dir: 1 | -1) {
  return dir === 1 ? item.offsetLeft : item.offsetLeft + item.offsetWidth;
}

function restOf(row: HTMLElement) {
  const style = getComputedStyle(row);
  const dir: 1 | -1 = style.direction === 'rtl' ? -1 : 1;
  const items = [...row.querySelectorAll<HTMLElement>('[data-carousel-item]')];
  return {
    items,
    lead: (parseFloat(style.scrollPaddingInlineStart) || 0) - (parseFloat(style.paddingInlineStart) || 0),
    step: dir * ((items[1] ? startEdge(items[1], dir) : 0) - (items[0] ? startEdge(items[0], dir) : 0)) || 1,
    dir,
  };
}

export function scrollFor(row: HTMLElement, i: number) {
  const { items, lead, dir } = restOf(row);
  const target = items[Math.max(0, Math.min(items.length - 1, i))];
  return target ? dir * (dir * (startEdge(target, dir) - startEdge(items[0], dir)) - lead) : 0;
}

const rests = new WeakMap<HTMLElement, ReturnType<typeof restOf> & { max: number }>();
const watched = new WeakSet<HTMLElement>();
function restCached(row: HTMLElement) {
  if (!watched.has(row)) {
    watched.add(row);
    const drop = () => void rests.delete(row);
    new ResizeObserver(drop).observe(row);
    new MutationObserver(drop).observe(row, { childList: true, subtree: true });
  }
  let r = rests.get(row);
  if (!r) rests.set(row, (r = { ...restOf(row), max: row.scrollWidth - row.clientWidth }));
  return r;
}

export function shownItem(row: HTMLElement) {
  const { items, lead, step, max, dir } = restCached(row);
  if (items.length < 2) return 0;
  const scrolled = dir * row.scrollLeft;
  const end = scrolled >= max - 2;
  return end ? items.length - 1 : Math.max(0, Math.min(items.length - 1, Math.round((scrolled + lead) / step)));
}

export function stepRow(row: HTMLElement, dir: 1 | -1, behavior: ScrollBehavior) {
  const carousel = row.closest<HTMLElement>('[data-carousel]');
  const one = carousel?.dataset.carouselLayout === 'hero' || carousel?.dataset.carouselLayout === 'full-screen';
  const sign = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
  const item = row.querySelector<HTMLElement>('[data-carousel-item]');
  const by = one && item ? item.offsetWidth + (parseFloat(getComputedStyle(row).columnGap) || 0) : row.clientWidth;
  row.scrollBy({ left: dir * sign * by, behavior });
}

export function trackSteps(carousel: HTMLElement) {
  const row = carousel.querySelector<HTMLElement>('[data-carousel-items]');
  if (!row) return undefined;
  const reduce = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const previous = () => stepRow(row, -1, reduce());
  const next = () => stepRow(row, 1, reduce());
  const buttons = [
    [carousel.querySelector<HTMLElement>('[data-carousel-previous]'), previous],
    [carousel.querySelector<HTMLElement>('[data-carousel-next]'), next],
  ] as const;
  buttons.forEach(([b, f]) => b?.addEventListener('click', f));
  const items = [...row.querySelectorAll<HTMLElement>('[data-carousel-item]')];
  const ends = [
    [items[0], carousel.querySelector<HTMLElement>('[data-carousel-previous]')],
    [items[items.length - 1], carousel.querySelector<HTMLElement>('[data-carousel-next]')],
  ] as const;
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => ends.find(([item]) => item === e.target)?.[1]?.toggleAttribute('hidden', e.intersectionRatio >= 0.98)),
    { root: row, threshold: [0, 0.98, 1] },
  );
  ends.forEach(([item]) => item && seen.observe(item));
  return () => {
    buttons.forEach(([b, f]) => b?.removeEventListener('click', f));
    seen.disconnect();
  };
}
