// How a carousel's items (Carousel.tsx) are laid out in Material's contained layouts that change the items' widths as
// they scroll (m3.material.io/components/carousel): 'multi-browse' (large items from the start, then a medium and a
// small one) and 'hero' (a large one and a small one after it, or, aligned to the centre, between two small ones). As
// Material's CarouselLayoutManager does it: every item is in the row as wide as a large one (so swiping and scroll-snap
// work as in any row), and its mask (.mo-carousel__item-mask) is moved and clipped to the size its place gives it. The
// places are keylines: where each item stands and how wide it is seen, with an item that is just leaving or coming in
// outside at each end. Scrolled to the start, the large ones are at the start (also in a hero aligned to the centre);
// scrolled to the end, the arrangement is mirrored (small, medium, large; a hero: small, large) with the last item, large, 16dp from the edge, in every layout; between, the layout's own; and from one to the other the keylines move by
// themselves, so that every item grows and shrinks as it passes. Widths from the theme (--mo-comp-carousel-large-item-width,
// --mo-comp-carousel-small-item-min-width and -max-width, the gap and the height, in ui.css); what is masked of an item is on it
// as --mo-comp-carousel-mask (0 to 1), for what is on it to fade. The site's carousel.script.ts and, in the editor, Carousel.tsx
// run it; it gives back what stops it. The other layouts ('uncontained', 'multi-aspect-ratio', 'full-screen') are only cards.css.
import { keptSamples } from '@theme/ui/carouselKeyframes.mjs';

export type CarouselLayout = 'multi-browse' | 'uncontained' | 'multi-aspect-ratio' | 'hero' | 'full-screen';
export type CarouselAlignment = 'start' | 'center';

/** The narrowest and widest an item of 'multi-aspect-ratio' can be, as width / height: M3's "Item widths can range anywhere between 9:16 for min width size to 16:9 for max width". */
export const aspectRange = { min: 9 / 16, max: 16 / 9 } as const;

/** An item's aspect ratio (width / height) kept within M3's range; 1:1, one of the four M3 prints, when none (or none usable) is given. */
export const aspectOf = (aspect?: number) =>
  typeof aspect === 'number' && Number.isFinite(aspect) && aspect > 0 ? Math.min(aspectRange.max, Math.max(aspectRange.min, aspect)) : 1;

/** The layouts laid out here, with their items' widths changing as they scroll. */
export const keylineLayouts: CarouselLayout[] = ['multi-browse', 'hero'];

/** The layouts carouselLayout() runs for: the keyline layouts, and the full-screen one, which is drawn as a hero where M3 says it does not work
 * (Guidelines, Full-screen: "It only works in portrait orientation in compact and medium breakpoints. Don't use this layout in landscape orientation"). */
export const scriptedLayouts: CarouselLayout[] = [...keylineLayouts, 'full-screen'];

/** From 840 dp (M3's expanded window class) and in landscape a full-screen carousel is a hero (the stored choice stays). */
export const FULL_SCREEN_AS_HERO = '(min-width: 52.5rem), (orientation: landscape)';

// Not in every TypeScript's DOM types yet (scroll-driven animations).
declare class ScrollTimeline extends AnimationTimeline {
  constructor(options: { source: Element; axis?: 'block' | 'inline' | 'x' | 'y' });
}

type Keyline = { loc: number; size: number };
type State = { lines: Keyline[]; offsets: number[]; focal: number };

/** A length the theme gives in a custom property (in px or rem), else `fallback` px. */
export function lengthOf(el: HTMLElement, name: string, fallback: number) {
  const value = getComputedStyle(el).getPropertyValue(name).trim();
  const n = parseFloat(value);
  if (Number.isNaN(n)) return fallback;
  if (value.endsWith('rem')) return n * parseFloat(getComputedStyle(document.documentElement).fontSize);
  return n;
}

/** The sizes the items are seen at in the layout's own arrangement, from its start, filling `width` with `gap`s. */
export function arrangement(
  layout: CarouselLayout,
  alignment: CarouselAlignment,
  count: number,
  width: number,
  gap: number,
  { large, smallMin, smallMax, height }: { large: number; smallMin: number; smallMax: number; height: number },
): number[] {
  // One item, or the layout does not fit: all at one size.
  const even = (n: number) => Array<number>(n).fill((width - (n - 1) * gap) / n);
  if (layout === 'hero') {
    // A large one at most twice as wide as it is high: more large ones on a wide screen. A center-aligned one always has exactly one large item,
    // centred between two small ones, which only grows with the width (M3, Guidelines: "A centered hero carousel has two small carousel items, with a large item centered").
    // Always followed by a small one (two for center-aligned: one on each side), also with two cards: never all at one size (M3, Specs: "at least one large and one small item").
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
  // Multi-browse: large items, a medium one and a small one (without the medium one only where it does not fit), the
  // large ones as near the theme's width as they can be.
  let best: { sizes: number[]; cost: number } | undefined;
  for (const medium of [1, 0]) {
    for (let n = 1; n + medium + 1 <= count; n++)
      for (const small of [smallMax, smallMin]) {
        // n large (l), evt. a medium one halfway between a large and the small one, and the small one.
        const l = (width - small - (n + medium) * gap - (medium * small) / 2) / (n + medium / 2);
        if (l < small * 2) continue;
        const cost = Math.abs(l - large);
        if (!best || cost < best.cost) best = { sizes: [...Array<number>(n).fill(l), ...(medium ? [(l + small) / 2] : []), small], cost };
      }
    if (best) break;
  }
  return best?.sizes ?? even(Math.max(1, count));
}

/** What the scroll position and the boxes' rounding can move an item by, in px (measured 0.1 to 0.5 px, up to about 1.5 px right to left). It absorbs that rounding; it is not a layout space. */
const SUBPIXEL_TOLERANCE_PX = 2;

/** The keylines of an arrangement, with one outside at each end, and the unmasked centres of the items that stand at
 * them: an item as wide as a large one (`large`) one step (`large` and a gap) after the other, from the first large one
 * (`anchor` 'first') or back from the last (`anchor` 'last'). */
function stateOf(
  sizes: number[],
  width: number,
  gap: number,
  large: number,
  anchor: 'first' | 'last',
  reach = { before: 0, after: 0 },
  out = 0,
): State {
  // Nothing of the item outside at each end shows at rest (M3: "Carousel items must be fully visible on-screen"). A gap between keylines is all that is mixed between them, so a card never
  // trails further from its neighbour while it enters or leaves.
  // The item outside each end is as wide as the row's padding (16dp, none where there is none), still a gap beyond its neighbour: it stands in the padding and reaches the screen's edge, so an item runs
  // out to the edge of the container (M3, Specs: items scroll "to the edge of the container") instead of vanishing at the padding, and the gap between two masks stays the carousel's gap all the way.
  // A second item, of no size, stands a gap beyond the first outside one, so the item after it is never drawn at the 1:1 pace of the scroll beside a neighbour it trails (14 px, not the gap, at the screen's edge).
  // `out` is how much further than a gap the item outside each end stands from its neighbour (the rest strip less the gap: the gap of a leaving item grows from 8dp to 16dp), so at rest
  // none of its box lies in the 16dp strip at either end and it slides out through the screen's edge as the row moves (owner, 3 Dec 2026: "The resting state should have 16px right margin",
  // "When resting only a large medium and small item should be visible").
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

/** Lays out the carousel `root` (its [data-carousel-items] and their masks) in its layout (data-carousel-layout) and
 * alignment (data-carousel-alignment) as it scrolls and is resized; gives back what stops it. A full-screen one is a hero from 840 dp and in landscape. */
export function carouselLayout(root: HTMLElement): () => void {
  const declared = (root.dataset.carouselLayout ?? 'uncontained') as CarouselLayout;
  if (declared !== 'full-screen') return runLayout(root, declared);
  const query = matchMedia(FULL_SCREEN_AS_HERO);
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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const scrollDriven = typeof ScrollTimeline === 'function';
  const items = [...row.querySelectorAll<HTMLElement>('[data-carousel-item]')];
  const masks = items.map((item) => item.querySelector<HTMLElement>('[data-carousel-mask]'));
  // The focus ring of an item is drawn outside the card, on this element beside the mask: the mask's clip-path would cut an outline on the mask itself. It follows the mask (the same move, the same inset).
  const rings = items.map((item) => item.querySelector<HTMLElement>('[data-carousel-ring]'));
  let start: State, normal: State, end: State, large: number;
  // Multi-browse: the arrangement at the rest of the last item that rests as the first large one (small, large, small), between `normal` and `end`; none where that rest has no empty space.
  let beforeEnd: State | undefined;
  // How much each side of an item's mask reaches beyond the item, so the large ones of `beforeEnd` (wider than a large one) can be drawn: --mo-comp-carousel-mask-grow on those items, cards.css.
  // Only on them: a mask reaching beyond the first item would lie beyond the row's start, which a right-to-left row's scroll range counts but cannot reach.
  let grown: number[] = [];
  let lead = 0;
  let extra = 0;
  let stride = 0;
  let toStart = 0;
  let toEnd = 0;
  // Read once in measure(), never per frame: reading offsetLeft or scrollWidth after the last frame's style writes forces a layout in the middle of a scroll.
  let at: number[] = [];
  let max = 0;
  // 1 in a left-to-right row, -1 in a right-to-left one (scrollLeft runs 0 down to -max there, and items stand from the right): the layout works in the row's own direction.
  let dir: 1 | -1 = 1;
  const scrolled = () => dir * row!.scrollLeft;
  // What was last written for each item (shift, inset, text fade): only a changed value is written, so a frame that changes nothing costs no style work.
  const written: { shift: number; inset: number; mask: number }[] = items.map(() => ({ shift: NaN, inset: NaN, mask: NaN }));
  // A fast scroll (a flick) moves the row further than this each frame: then only the shape (shift, inset) follows it, and the text fade settles when it slows.
  const FAST = 24;
  let last = 0;
  let settle = 0;

  function measure() {
    const style = getComputedStyle(row!);
    dir = style.direction === 'rtl' ? -1 : 1;
    // The window the items are laid out in is the row less its padding (M3: 16dp leading and trailing padding): items scroll out under it.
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
    // The strip at each side (--mo-comp-carousel-rest-strip) holds no box of a neighbour at rest: the item outside stands that far from the last one, not a gap.
    // The item outside the leading end ends at the screen's edge by this arithmetic; rounding of the scroll position and the boxes would leave a sliver of it, so it stands SUBPIXEL_TOLERANCE_PX further out: wholly out of view at every rest.
    const out =
      Math.max(0, Math.min(pad, lengthOf(root, '--mo-comp-carousel-rest-strip', 16)) - gap) + (pad > 0 ? SUBPIXEL_TOLERANCE_PX : 0);
    normal = stateOf(sizes, width, gap, large, 'first', reach, out);
    // Scrolled to the start, the large ones first (a hero) or, center-aligned, the leading small one and then the large one (small, large, small); to the end, the arrangement mirrored, in every layout
    // (the owner, 28 Nov 2026: "Always sticks to the right"); between, the layout's own.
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
    // Multi-browse and hero: scrolled to the end, the arrangement is mirrored, so it reads small, medium, large in reading direction with the large one last, 16dp from the edge
    // (M3, Specs: "Leading/trailing padding 16dp"; Guidelines: "items automatically change size and snap into place to maintain the same layout"; the owner, 28 Nov 2026: "The end should read small, medium, large").
    end = stateOf(
      [...sizes].sort((a, b) => a - b),
      width,
      gap,
      large,
      'last',
      reach,
      out,
    );
    // Where an item rests: its start this far before the first large keyline's (scroll-padding, for scroll-snap).
    lead = normal.lines[normal.focal].loc - large / 2;
    row!.style.scrollPaddingInlineStart = `${lead + pad}px`;
    toStart = start.offsets[0] - normal.offsets[0];
    toEnd = normal.offsets[0] - end.offsets[0];
    const first = items[0] ? startEdge(items[0], dir) : 0;
    at = items.map((item) => dir * (startEdge(item, dir) - first));
    max = row!.scrollWidth - row!.clientWidth;
    // Every item gets its turn as the first large one (M3: "items automatically change size and snap into place"; the owner, 1 Dec 2026: "Between these two positions we need
    // [Golden hour] to be large"). Without more room the row ends where the last item stands in the mirrored arrangement, a few px after the last item that rests as the first large
    // one, so a swipe skipped that item. The row gets trailing room up to the next item's rest, and the step from the last such rest to the end is the whole move to the mirrored
    // arrangement: one item, like every other step. Multi-browse only: Hero and Full-screen keep their range (QA, 1 Dec 2026). The final items cannot all be first (the end shows them together: M3 Specs, "Leading/trailing padding 16dp"): they follow it.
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
      // At the rest of the last item that rests as the first large one, fewer items are left than the arrangement has, so the row ended in an empty space before the 16dp strip.
      // There the item before it comes back as a small one, the items after it are large and the last item is a small one 16dp from the edge: small, large, small (owner, 3 Dec 2026:
      // "The last image should always stick to the right. When the second last image is large, can the two others be small?"; M3, Guidelines: "items automatically change size and snap
      // into place to maintain the same layout"; small items 40-56dp, Specs). The large ones share what is left, so they grow beyond a large one and the masks reach beyond their items.
      const k = at.findIndex((a) => Math.abs(a - lead - (max - toEnd)) < 1);
      const q = items.length - 1 - k;
      const small = lengthOf(root, '--mo-comp-carousel-small-item-max-width', 56);
      const wide = q > 0 ? (width - 2 * small - (q + 1) * gap) / q : 0;
      if (k > 0 && items.length - k < sizes.length && wide >= large && max - 2 * toEnd >= toStart) {
        // Its keylines stand as every state's do (an item outside each end, `out` further), so as the row moves the gap between two items stays the carousel's gap; its offsets are the
        // layout's own one step back, so from the rest before it the item that was the first large one shrinks to the small one in place and the medium one grows to the large one.
        const lines = stateOf([small, ...Array<number>(q).fill(wide), small], width, gap, wide, 'first', reach, out).lines;
        if (lines.length === normal.lines.length) {
          beforeEnd = { lines, offsets: normal.offsets.map((o) => o - stride), focal: normal.focal + 1 };
          // Whole px: a mask reaching a fraction of a px beyond its item is laid out on another sub-pixel, so its clipped edge lands a fraction off and paints into the strip.
          // Up to the 4dp grid (M3, Layout: spacing in 4dp steps; checkSpacingGrid): the clip counts from the mask's box, so the part drawn is the same.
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

  // Scroll-driven path: where the browser can tie an animation to the row's scroll position (ScrollTimeline, Chrome 115 and later), each item gets
  // its shape as keyframes over the whole scroll, so that the browser moves the mask (transform) and clips it (clip-path) with the scroll itself, in
  // the frame the row is drawn at, without running this script while the row scrolls. The text's fade and its padding follow in the same timeline.
  // Other browsers run update() on scroll frames, as before.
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
    // Only the keyframes a straight line between them does not give: an item far from the window has two.
    const keep = (values: number[][]) => keptSamples(values, 0.05);
    const options = { timeline, fill: 'both' as FillMode, easing: 'linear' };
    // Keyframes of one channel (or more) of an item: `value(frame)` for each sample, only those a straight line between does not give.
    const frames = (values: number[][], make: (v: number[]) => Keyframe): Keyframe[] =>
      keep(values).map((n) => ({ offset: n / (count - 1), ...make(values[n]) }));
    items.forEach((item, i) => {
      const mask = masks[i];
      if (!mask) return;
      const shape = samples.map((frame) => frame[i]);
      // The mask: moved (transform, which the compositor does with the scroll itself) and clipped (clip-path, which the browser does in the frame the row is drawn at).
      // Two animations, not one: Chrome runs an animation on the compositor only when every property in it can be, and a clip-path cannot be,
      // so with both in one the move would be sampled by the main thread, a frame or more behind the scroll the finger drives.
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
      // What on the item fades (data-carousel-fade="<where it starts> <how steeply>": 1 - (masked - start) * steep, opacity only: the compositor's).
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
      // What on the item keeps its distance from the clipped edge (data-carousel-inset="<padding>": that and the clipped part, at both sides).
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
    // What the script wrote before is not what is shown now.
    items.forEach((item, i) => {
      item.style.removeProperty('--mo-comp-carousel-mask');
      masks[i]?.style.removeProperty('transform');
      masks[i]?.style.removeProperty('--mo-comp-carousel-mask-inset');
      rings[i]?.style.removeProperty('transform');
      rings[i]?.style.removeProperty('margin-inline');
    });
    written.forEach((w) => (w.shift = w.inset = w.mask = NaN));
  }

  // When the row has stopped, what the animation shows is also written as the custom properties (--mo-comp-carousel-mask-inset, --mo-comp-carousel-mask), which
  // what is drawn from them (and the editor's measurements) reads; nothing is written while it scrolls. The mask's move (transform) is written too: a scroll-driven animation
  // starts a frame or more after it is made (400 ms on a slow phone), and until then the row would show the clip without the move: the small item beyond the screen.
  // The ring takes the mask's move and inset as written (the same values, so a stopped row and the animation agree).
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
    // Reduced motion (M3, Accessibility): items do not grow or shrink as they pass; all are as large as a large one, the row reaching the edges.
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

  /** Where every item's mask is, how much of it is clipped and how much its text fades, with the row scrolled to `s`: the one place the shapes are worked out, for the script's frames and for the scroll-driven keyframes. */
  function shapesAt(s: number) {
    let state = start;
    if (max > 0) {
      // When the row is too short for both, each shift takes its share of it.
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
      // Where its centre is in the row's window, and which two keylines it is between.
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
  // One update a frame, from the scroll position as it is then: a scroll event arriving before the frame runs does not queue another.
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
  // Keyboard focus (Tab, the arrows; not a click or a tap) scrolls the focused item to its snap place, where it is drawn large (M3, Accessibility: "Tab or Arrows: Moves to the previous or next carousel item";
  // Guidelines: "items automatically change size and snap into place"). Only the keyboard: :focus-visible. The last item comes to rest at the row's end.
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
  // Shaped at rest: the row is drawn from here (carousel.css hides it until then, so its first paint is never the unshaped row that jumps into shape).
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

/** Where an item starts in the row's own direction: its left edge, or its right edge in a right-to-left row. */
function startEdge(item: HTMLElement, dir: 1 | -1) {
  return dir === 1 ? item.offsetLeft : item.offsetLeft + item.offsetWidth;
}

// How much further than its padding an item rests from the row's start (its scroll-padding: a hero's small item before
// it), and the step from one item to the next.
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

/** Where a carousel's row is scrolled to show item `i` where it rests. */
export function scrollFor(row: HTMLElement, i: number) {
  const { items, lead, dir } = restOf(row);
  const target = items[Math.max(0, Math.min(items.length - 1, i))];
  return target ? dir * (dir * (startEdge(target, dir) - startEdge(items[0], dir)) - lead) : 0;
}

// What shownItem needs of a row, measured once: it runs on every scroll frame, and measuring forces a layout. Dropped when the row is resized or its
// items change (and by carouselLayout, which sizes the items).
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

/** The item a carousel's row shows where it rests, for its page indicator. */
export function shownItem(row: HTMLElement) {
  const { items, lead, step, max, dir } = restCached(row);
  if (items.length < 2) return 0;
  const scrolled = dir * row.scrollLeft;
  const end = scrolled >= max - 2;
  // Several items can be in view at once: at the end, the last one is the chosen one.
  return end ? items.length - 1 : Math.max(0, Math.min(items.length - 1, Math.round((scrolled + lead) / step)));
}

/** The next and previous buttons (Material 3, desktop components: "Hero carousels swipe through one item at a time", "Multi-browse carousels scroll through many items at once"):
 * `dir` 1 or -1 moves a hero or full-screen row by one item and any other by the width of the row, the way it reads (the other way in a right-to-left page). */
export function stepRow(row: HTMLElement, dir: 1 | -1, behavior: ScrollBehavior) {
  const carousel = row.closest<HTMLElement>('[data-carousel]');
  const one = carousel?.dataset.carouselLayout === 'hero' || carousel?.dataset.carouselLayout === 'full-screen';
  const sign = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
  const item = row.querySelector<HTMLElement>('[data-carousel-item]');
  const by = one && item ? item.offsetWidth + (parseFloat(getComputedStyle(row).columnGap) || 0) : row.clientWidth;
  row.scrollBy({ left: dir * sign * by, behavior });
}

/** Wires the buttons of a carousel (Carousel.tsx): a click steps its row, and the row's scroll and size show or hide them. Returns what undoes it. */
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
  // The buttons that cannot go any further are hidden, not disabled: the first and the last item tell where the row is, so nothing is measured while it scrolls (the scroll-cost check).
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
