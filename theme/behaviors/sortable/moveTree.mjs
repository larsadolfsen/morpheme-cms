/**
 * @typedef {{ id: string, depth: number, below?: number }} SortRow a row as it is shown, top to bottom; `below` counts the levels of sub-items it hides
 * @typedef {{ id: string, parent: string | null, before: string | null }} SortMove put `id` under `parent`, before the sibling `before` (null: last)
 */

const blockEnd = (rows, i) => {
  let end = i + 1;
  while (end < rows.length && rows[end].depth > rows[i].depth) end++;
  return end;
};

const heightOf = (rows, i, end) => Math.max(...rows.slice(i, end).map((r) => r.depth + (r.below ?? 0))) - rows[i].depth;

const parentOf = (rows, at, depth) => {
  for (let i = at - 1; depth > 0 && i >= 0; i--) if (rows[i].depth === depth - 1) return rows[i].id;
  return null;
};

/** The row and its sub-items, as the indexes from `start` up to `end`. @param {SortRow[]} rows @param {string} id */
export function blockOf(rows, id) {
  const start = rows.findIndex((r) => r.id === id);
  return start < 0 ? null : { start, end: blockEnd(rows, start) };
}

/**
 * The place for a row, with its sub-items, at index `at` among the other rows. The wanted depth is cut to what the rows around
 * it allow; null when no depth fits there.
 * @param {SortRow[]} rows @param {string} id @param {number} at @param {number} depth @param {number} levels the deepest level
 * @returns {(SortMove & { depth: number }) | null}
 */
export function placeAt(rows, id, at, depth, levels) {
  const block = blockOf(rows, id);
  if (!block) return null;
  const rest = [...rows.slice(0, block.start), ...rows.slice(block.end)];
  const prev = rest[at - 1];
  const next = rest[at];
  const min = next?.depth ?? 0;
  const max = Math.min(prev ? prev.depth + (prev.below ? 0 : 1) : 0, levels - heightOf(rows, block.start, block.end));
  if (max < min) return null;
  const d = Math.min(max, Math.max(min, depth));
  return { id, depth: d, parent: parentOf(rest, at, d), before: next?.depth === d ? next.id : null };
}

/**
 * Where the row is now. @param {SortRow[]} rows @param {string} id @returns {SortMove | null}
 */
export function placeOf(rows, id) {
  const block = blockOf(rows, id);
  if (!block) return null;
  const { depth } = rows[block.start];
  const next = rows[block.end];
  return { id, parent: parentOf(rows, block.start, depth), before: next?.depth === depth ? next.id : null };
}

const siblings = (rows, id, parent) => {
  const found = [];
  const block = blockOf(rows, id);
  const depth = parent === null ? 0 : (rows.find((r) => r.id === parent)?.depth ?? -1) + 1;
  rows.forEach((r, i) => {
    if (i >= block.start && i < block.end) return;
    if (r.depth === depth && parentOf(rows, i, depth) === parent) found.push(r.id);
  });
  return found;
};

/**
 * The move for a button or a menu item: up and down among its siblings, in under the sibling above, out to its parent's level.
 * @param {SortRow[]} rows @param {string} id @param {'up' | 'down' | 'in' | 'out'} how @param {number} [levels]
 * @returns {SortMove | null} null when it can't move that way
 */
export function stepMove(rows, id, how, levels = 0) {
  const now = placeOf(rows, id);
  if (!now) return null;
  const { parent } = now;
  const block = blockOf(rows, id);
  const others = siblings(rows, id, parent);
  const next = now.before === null ? others.length : others.indexOf(now.before);
  if (how === 'up') return next > 0 ? { id, parent, before: others[next - 1] } : null;
  if (how === 'down') return next < others.length ? { id, parent, before: others[next + 1] ?? null } : null;
  if (how === 'in') {
    const fits = rows[block.start].depth + 1 + heightOf(rows, block.start, block.end) <= levels;
    return next > 0 && fits ? { id, parent: others[next - 1], before: null } : null;
  }
  if (parent === null) return null;
  const above = placeOf(rows, parent);
  return { id, parent: above.parent, before: above.before };
}

/**
 * What to say about a move: the place among its siblings (from 1), how many they are (`numberOfItems`), and the level (from 1).
 * @param {SortRow[]} rows @param {SortMove} move
 */
export function moveInfo(rows, { id, parent, before }) {
  const others = siblings(rows, id, parent);
  const level = parent === null ? 1 : rows.find((r) => r.id === parent).depth + 2;
  return { id, level, numberOfItems: others.length + 1, position: (before === null ? others.length : others.indexOf(before)) + 1 };
}
