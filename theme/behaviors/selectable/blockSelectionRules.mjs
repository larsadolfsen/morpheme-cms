export function toggle(places, place) {
  return places.includes(place) ? places.filter((p) => p !== place) : [...places, place].sort((a, b) => a - b);
}

export function range(places, blocks, from, to) {
  const b = blocks.indexOf(to);
  if (b < 0) return places;
  const a = blocks.indexOf(from);
  const [first, last] = a < 0 ? [b, b] : [Math.min(a, b), Math.max(a, b)];
  return [...new Set([...places, ...blocks.slice(first, last + 1)])].sort((x, y) => x - y);
}

export const allOf = (blocks) => [...blocks];
