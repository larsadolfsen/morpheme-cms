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

/** Picks up the parts `first` to `last` of a page, with what `layer` draws over them, and lets the other parts make room. */
export function liftParts(parts: Part[], first: number, last: number, layer: HTMLElement) {
  const view = layer.ownerDocument.defaultView!;
  const spring = view.getComputedStyle(layer).getPropertyValue('--mo-sys-motion-spring-default-spatial').trim();
  const [time] = spring.split(/\s/, 1);
  const isStill = view.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timing = {
    duration: isStill ? 0 : parseFloat(time) * (time.endsWith('ms') ? 1 : 1000),
    easing: spring.slice(time.length).trim(),
    fill: 'forwards',
  } as const;
  const isLifted = (at: number) => at >= first && at <= last;
  const order = parts.flatMap(({ boxes, gap }, at) => (at === first || (boxes.length && !gap && !isLifted(at)) ? [at] : []));
  const place = order.indexOf(first);
  const isPart = ({ gap }: Part) => !gap;
  const lifted = parts
    .slice(first, last + 1)
    .filter(isPart)
    .flatMap(({ boxes }) => boxes);
  const [top, bottom] = [topOf(lifted), bottomOf(lifted)];
  const start = top + view.scrollY;
  const centres = order.map((at) => (at === first ? top + bottom : topOf(parts[at].boxes) + bottomOf(parts[at].boxes)) / 2);
  const locks = order.map((at) => parts[at].locked);
  const all = parts.flatMap(({ boxes }) => boxes);
  const reach = [topOf(all) - top, bottomOf(all) - bottom];

  const [previous, next] = [parts[order[place - 1]], parts[order[place + 1]]];
  const scrolled = view.scrollY;
  const until = next ? topOf(next.boxes) : bottom;
  for (const el of lifted) el.style.position = 'absolute';
  const room = until - (next ? topOf(next.boxes) : bottomOf(previous?.boxes ?? lifted));
  for (const el of lifted) el.style.position = '';
  view.scrollTo({ top: scrolled, behavior: 'instant' });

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
  let held = lifted;
  mark(held, true);

  return {
    /** How many parts they have moved past when they are `dy` from where they stood, also those that aren't drawn. */
    steps: (dy: number) => {
      const at = order[place + limitSteps(locks, place, dragSteps(centres, place, centres[place] + dy))];
      return at < first ? -parts.slice(at, first).filter(isPart).length : parts.slice(last + 1, at + 1).filter(isPart).length;
    },
    follow: (dy: number) => put([...lifted, layer], Math.min(reach[1], Math.max(reach[0], dy))),
    makeRoom,
    /** Lets them glide to where they stand now: as the boxes that `drop` gives, or back where they were. */
    settle: async (drop?: () => HTMLElement[]) => {
      const from = topOf(lifted) + view.scrollY;
      if (drop) {
        for (const animation of running.splice(0)) animation.cancel();
        mark(lifted, false);
      } else makeRoom(last, parts[first].home);
      put([...lifted, layer], 0);
      held = drop?.() ?? lifted;
      mark(held, true);
      const to = drop ? topOf(held) + view.scrollY : start;
      const glides = [
        ...held.map((el) => animate(el, { translate: [`0 ${from - to}px`, '0 0'] })),
        animate(layer, { translate: [`0 ${from - start}px`, `0 ${to - start}px`] }),
      ];
      await Promise.allSettled(glides.map(({ finished }) => finished));
    },
    /** Puts them where they stand now, at once. */
    land: () => {
      for (const animation of running) animation.cancel();
      put([...held, layer], 0);
      mark(held, false);
    },
  };
}
