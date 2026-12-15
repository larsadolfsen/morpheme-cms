type Step = { at: number; prev: string | null };

const step = () => history.state as Step | null;

export function screenOf(hash: string) {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}

let at = step()?.at ?? 0;
let undoing: number | null = null;
if (!step()) history.replaceState({ at, prev: null } satisfies Step, '');

export function arrived(from: string): { undo: () => void; redo: () => void; back: boolean } | null {
  const now = step();
  if (undoing !== null && now?.at === undoing) {
    at = undoing;
    undoing = null;
    return null;
  }
  undoing = null;
  const before = at;
  if (now) {
    at = now.at;
    return {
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
  };
}

export function replace(href: string) {
  history.replaceState({ at, prev: step()?.prev ?? null } satisfies Step, '', href);
  dispatchEvent(new HashChangeEvent('hashchange'));
}

export function up(href: string) {
  if (step()?.prev === screenOf(href)) history.back();
  else replace(href);
}
