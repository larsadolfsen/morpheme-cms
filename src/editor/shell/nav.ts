type Step = { at: number; prev: string | null };

const step = () => history.state as Step | null;

export function screenOf(hash: string) {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}

history.scrollRestoration = 'manual';
const scrolls = new Map<number, number>();
let at = step()?.at ?? 0;
let undoing: number | null = null;
if (!step()) history.replaceState({ at, prev: null } satisfies Step, '');

export function arrived(from: string): { undo: () => void; redo: () => void; back: boolean; scroll: number } | null {
  stopRestore?.();
  const now = step();
  if (undoing !== null && now?.at === undoing) {
    at = undoing;
    undoing = null;
    return null;
  }
  undoing = null;
  const before = at;
  scrolls.set(before, scrollY);
  if (now) {
    at = now.at;
    return {
      scroll: now.at < before ? (scrolls.get(now.at) ?? 0) : 0,
      undo: () => ((undoing = before), history.go(before - now.at)),
      redo: () => history.go(now.at - before),
      back: now.at < before,
    };
  }
  const href = location.hash;
  at = before + 1;
  history.replaceState({ at, prev: from } satisfies Step, '');
  return {
    undo: () => ((undoing = before), history.back()),
    redo: () => (location.hash = href),
    back: false,
    scroll: 0,
  };
}

export function setAddress(href: string) {
  history.replaceState({ at, prev: step()?.prev ?? null } satisfies Step, '', href);
}

export function replace(href: string) {
  setAddress(href);
  dispatchEvent(new HashChangeEvent('hashchange'));
}

export function up(href: string) {
  if (step()?.prev === screenOf(href)) history.back();
  else replace(href);
}

const GIVE_UP = 3000;
const STOPS = ['wheel', 'pointerdown', 'keydown'] as const;
let stopRestore: (() => void) | null = null;

export function restoreScroll(top: number) {
  stopRestore?.();
  scrollTo(0, top);
  if (top <= 0) return;
  const grown = new ResizeObserver(() => scrollTo(0, top));
  const stop = () => {
    clearTimeout(timer);
    grown.disconnect();
    for (const type of STOPS) removeEventListener(type, stop);
    if (stopRestore === stop) stopRestore = null;
  };
  const timer = setTimeout(stop, GIVE_UP);
  for (const type of STOPS) addEventListener(type, stop, { passive: true, once: true });
  grown.observe(document.documentElement);
  stopRestore = stop;
}
