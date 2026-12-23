export const KEEP_DAYS = 7;
const DAY = 24 * 60 * 60 * 1000;

const keyOf = (page) => `editor-sheet-copy:${page}`;

function storageOf(store) {
  if (store) return store;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, sorted(value[k])]),
    );
  return value;
}
const same = (a, b) => JSON.stringify(sorted(a ?? {})) === JSON.stringify(sorted(b ?? {}));

export function keep(page, block, values, { store, now = Date.now() } = {}) {
  const s = storageOf(store);
  if (!s || !page) return;
  try {
    s.setItem(keyOf(page), JSON.stringify({ page, block, values, at: now }));
  } catch {}
}

export function take(page, { store } = {}) {
  const s = storageOf(store);
  if (!s || !page) return null;
  try {
    const raw = s.getItem(keyOf(page));
    if (!raw) return null;
    const copy = JSON.parse(raw);
    const ok =
      copy &&
      copy.page === page &&
      copy.block &&
      Number.isInteger(copy.block.index) &&
      typeof copy.block.type === 'string' &&
      copy.values &&
      typeof copy.values === 'object' &&
      typeof copy.at === 'number';
    return ok ? copy : null;
  } catch {
    return null;
  }
}

export function drop(page, { store } = {}) {
  const s = storageOf(store);
  if (!s || !page) return;
  try {
    s.removeItem(keyOf(page));
  } catch {}
}

export function matches(copy, here, { now = Date.now() } = {}) {
  if (!copy || !here) return false;
  if (now - copy.at >= KEEP_DAYS * DAY) return false;
  return here.index === copy.block.index && here.type === copy.block.type && same(here.props, copy.block.before);
}
