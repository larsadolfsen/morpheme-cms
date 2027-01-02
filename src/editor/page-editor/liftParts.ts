import { dragSteps, limitSteps } from '@theme/behaviors/sortable/blockDrag.mjs';

/** A part of the page: the boxes it's drawn as, and the panel around it, which grows and shrinks with what it holds. */
export type Part = { boxes: HTMLElement[]; home?: HTMLElement; gap: boolean; locked: boolean };

const CLEAR = 'rgba(0, 0, 0, 0)';

const surfaceOf = (el: Element): string => {
  const { backgroundColor } = getComputedStyle(el);
  return backgroundColor !== CLEAR || !el.parentElement ? backgroundColor : surfaceOf(el.parentElement);
};

const topOf = (boxes: HTMLElement[]) => Math.min(...boxes.map((el) => el.getBoundingClientRect().top));
const bottomOf = (boxes: HTMLElement[]) => Math.max(...boxes.map((el) => el.getBoundingClientRect().bottom));

/** Picks up the parts `first` to `last` of a page, with what `layer` draws over them, and lets the other parts make room. Only animations move them,
 * because the editor of the text takes a changed attribute for an edit. */
export function liftParts(parts: Part[], first: number, last: number, layer: HTMLElement) {
  const view = layer.ownerDocument.defaultView!;
  const spring = view.getComputedStyle(layer).getPropertyValue('--mo-sys-motion-spring-default-spatial').trim();
  const isStill = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timing = {
    duration: isStill ? 0 : parseFloat(spring),
    easing: spring.slice(spring.indexOf(' ') + 1).trim(),
    fill: 'forwards',
  } as const;
  const isLifted = (at: number) => at >= first && at <= last;
  const shown = parts.flatMap(({ boxes, gap }, at) => (boxes.length && !gap && !isLifted(at) ? [at] : []));
  const before = shown.filter((at) => at < first).length;
  const lifted = parts.slice(first, last + 1).flatMap(({ boxes }) => boxes);
  const [top, bottom] = [topOf(lifted), bottomOf(lifted)];
  const start = top + view.scrollY;
  const middle = (at: number) => (topOf(parts[at].boxes) + bottomOf(parts[at].boxes)) / 2;
  const centres = [...shown.slice(0, before).map(middle), (top + bottom) / 2, ...shown.slice(before).map(middle)];
  const locks = [...shown.slice(0, before).map((at) => parts[at].locked), false, ...shown.slice(before).map((at) => parts[at].locked)];
  const all = parts.flatMap(({ boxes }) => boxes);
  const reach = [topOf(all) - top, bottomOf(all) - bottom];

  const next = shown[before];
  const until = next === undefined ? 0 : topOf(parts[next].boxes);
  for (const el of lifted) el.style.position = 'absolute';
  const room = next === undefined ? bottom - bottomOf(parts[shown[before - 1]]?.boxes ?? lifted) : until - topOf(parts[next].boxes);
  for (const el of lifted) el.style.position = '';

  const sizeOf = (el: HTMLElement) => {
    const { height, marginBlockEnd } = getComputedStyle(el);
    return { height: parseFloat(height), marginBlockEnd: parseFloat(marginBlockEnd) };
  };
  const homes = [...new Set(parts.flatMap(({ home }) => home ?? []))].map((el) => ({
    el,
    from: parts.findIndex(({ home }) => home === el),
    size: sizeOf(el),
    grown: 0,
  }));
  const running: Animation[] = [];
  const animate = (el: HTMLElement, frames: PropertyIndexedKeyframes, composite: CompositeOperation = 'add') => {
    const animation = el.animate(frames, { ...timing, composite });
    animation.persist();
    running.push(animation);
    return animation;
  };

  const moved = new Map<HTMLElement, number>();
  const shift = (el: HTMLElement, to: number) => {
    const change = to - (moved.get(el) ?? 0);
    moved.set(el, to);
    if (change) animate(el, { translate: ['0 0', `0 ${change}px`] });
  };
  /** Opens the room after the part `after`, in the panel `home`. */
  const makeRoom = (after: number, home?: HTMLElement) => {
    const shiftAt = (at: number) => (at > after ? room : 0) - (at > last ? room : 0);
    for (const panel of homes) {
      const { el, from, size } = panel;
      shift(el, shiftAt(from));
      const grown = (el === home ? room : 0) - (el === parts[first].home ? room : 0);
      if (grown === panel.grown) continue;
      panel.grown = grown;
      const { height, marginBlockEnd } = sizeOf(el);
      animate(
        el,
        {
          height: [`${height}px`, `${size.height + grown}px`],
          marginBlockEnd: [`${marginBlockEnd}px`, `${size.marginBlockEnd - grown}px`],
        },
        'replace',
      );
    }
    parts.forEach(({ boxes, home }, at) => {
      const own = (isLifted(at) ? 0 : shiftAt(at)) - (home ? shiftAt(homes.find(({ el }) => el === home)!.from) : 0);
      for (const el of boxes) shift(el, own);
    });
  };

  const mark = (boxes: HTMLElement[], isUp: boolean) => {
    for (const el of boxes) {
      el.toggleAttribute('data-dragged', isUp);
      el.style.backgroundColor = '';
      if (isUp) el.style.backgroundColor = surfaceOf(el);
    }
  };
  const put = (boxes: HTMLElement[], y: number) => {
    for (const el of boxes) el.style.translate = y ? `0 ${y}px` : '';
  };
  mark(lifted, true);

  return {
    /** How many places they have moved when they are `dy` from where they stood. */
    steps: (dy: number) => limitSteps(locks, before, dragSteps(centres, before, centres[before] + dy)),
    follow: (dy: number) => put([...lifted, layer], Math.min(reach[1], Math.max(reach[0], dy))),
    makeRoom,
    /** Lets them glide to where they stand now: as the boxes that `place` gives, or back where they were. */
    settle: async (place?: () => HTMLElement[]) => {
      const from = topOf(lifted) + view.scrollY;
      if (place) {
        for (const animation of running.splice(0)) animation.cancel();
        mark(lifted, false);
      } else makeRoom(last, parts[first].home);
      put([...lifted, layer], 0);
      const boxes = place?.() ?? lifted;
      mark(boxes, true);
      const to = place ? topOf(boxes) + view.scrollY : start;
      const glides = [
        ...boxes.map((el) => animate(el, { translate: [`0 ${from - to}px`, '0 0'] })),
        animate(layer, { translate: [`0 ${from - start}px`, `0 ${to - start}px`] }),
      ];
      await Promise.allSettled(glides.map(({ finished }) => finished));
      for (const animation of running) animation.cancel();
      mark(boxes, false);
    },
  };
}
