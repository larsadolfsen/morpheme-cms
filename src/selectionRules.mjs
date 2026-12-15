export function toggleKey(keys, key) {
  return keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key];
}

export function rangeKeys(keys, order, anchor, to) {
  const a = order.indexOf(anchor);
  const b = order.indexOf(to);
  if (b < 0) return keys;
  const [from, until] = a < 0 ? [b, b] : [Math.min(a, b), Math.max(a, b)];
  return [...keys, ...order.slice(from, until + 1).filter((k) => !keys.includes(k))];
}

export function selectAllKeys(order) {
  return [...order];
}

export function pruneKeys(keys, order) {
  const kept = keys.filter((k) => order.includes(k));
  return kept.length === keys.length ? keys : kept;
}

export function neighbourKey(order, key, step) {
  const i = order.indexOf(key);
  if (i < 0) return undefined;
  return order[Math.min(order.length - 1, Math.max(0, i + step))];
}

export function keyAction({ key, shiftKey, ctrlKey, metaKey }, { selecting, onRow, spaceStarts = false }) {
  if (key === 'Escape') return selecting ? 'clear' : null;
  if ((ctrlKey || metaKey) && !shiftKey && key.toLowerCase() === 'a') return selecting ? 'all' : null;
  if (!onRow) return null;
  if (key === ' ' && !ctrlKey && !metaKey) return selecting || spaceStarts ? 'toggle' : null;
  if (shiftKey && key === 'ArrowDown') return 'range-next';
  if (shiftKey && key === 'ArrowUp') return 'range-prev';
  return null;
}

export function setRange(keys, order, from, to, on) {
  const b = order.indexOf(to);
  if (b < 0) return keys;
  const a = order.indexOf(from);
  const [first, last] = a < 0 ? [b, b] : [Math.min(a, b), Math.max(a, b)];
  const rows = order.slice(first, last + 1);
  return on ? [...keys, ...rows.filter((k) => !keys.includes(k))] : keys.filter((k) => !rows.includes(k));
}
