export const TEXT_KINDS = ['large', 'medium', 'small', 'label', 'quote'];
export const LIST_KINDS = ['bullet', 'check', 'ordered'];
const HEADINGS = ['h1', 'h2', 'h3'];
export const STYLE_KINDS = [...TEXT_KINDS, ...LIST_KINDS];

export function styleKindOf(active, focused) {
  if (!focused) return 'generic';
  const on = new Set(active);
  if (HEADINGS.some((name) => on.has(name))) return 'generic';
  if (LIST_KINDS.some((name) => on.has(name))) return ['small', 'large'].find((name) => on.has(name)) ?? 'medium';
  return TEXT_KINDS.find((name) => on.has(name)) ?? 'medium';
}

export function listKindOf(active, focused) {
  if (!focused) return 'generic';
  const on = new Set(active);
  return LIST_KINDS.find((name) => on.has(name)) ?? 'generic';
}

export function styleOf(active, focused) {
  if (!focused) return 'generic';
  const on = new Set(active);
  return HEADINGS.find((name) => on.has(name)) ?? styleKindOf(active, focused);
}
