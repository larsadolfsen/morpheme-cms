export type ScrollFieldItem = { value: string; label: string };

export type ScrollFieldItemInput = string | number | { value: string | number; label?: string };

export const scrollFieldItems = (given: readonly ScrollFieldItemInput[]): ScrollFieldItem[] =>
  given.map((item) =>
    typeof item === 'object'
      ? { value: String(item.value), label: item.label ?? String(item.value) }
      : { value: String(item), label: String(item) },
  );

export type ScrollFieldSize = 'small' | 'medium' | 'large';

export const sizeOfItems = (items: readonly ScrollFieldItem[]): ScrollFieldSize => {
  const longest = Math.max(1, ...items.map((item) => item.label.length));
  return longest <= 2 ? 'small' : longest === 3 ? 'medium' : 'large';
};

export const loopCopies = 3;

export const placeIn = (index: number, count: number, looping = false): number =>
  count <= 0 ? 0 : looping ? ((Math.round(index) % count) + count) % count : Math.min(count - 1, Math.max(0, Math.round(index)));

export const indexOfItem = (items: readonly ScrollFieldItem[], value: string): number =>
  Math.max(
    0,
    items.findIndex((i) => i.value === value),
  );

export const indexAtScroll = (scrollTop: number, pitch: number, count: number): number =>
  pitch > 0 ? Math.min(count - 1, Math.max(0, Math.round(scrollTop / pitch))) : 0;

export const scrollOfIndex = (index: number, pitch: number): number => index * pitch;

export const restingIndex = (index: number, count: number): number => (placeIn(index, count, true) + count) % (count * loopCopies);

export function indexAfterKey(key: string, index: number, count: number, looping = false, page = 5): number | undefined {
  const move: Record<string, number> = {
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    PageUp: index - page,
    PageDown: index + page,
    Home: 0,
    End: count - 1,
  };
  return key in move ? placeIn(move[key], count, looping && key !== 'Home' && key !== 'End') : undefined;
}

export function itemOfTyped(items: readonly ScrollFieldItem[], typed: string, complete = false): ScrollFieldItem | undefined {
  const text = typed.trim().toLocaleLowerCase();
  if (!text) return undefined;
  const exact = items.find((i) => i.label.toLocaleLowerCase() === text);
  if (exact) return exact;
  if (/^\d+$/.test(text)) {
    const number = Number(text);
    const same = items.find((i) => /^\d+$/.test(i.label) && Number(i.label) === number);
    if (same) return same;
  }
  return complete ? items.find((i) => i.label.toLocaleLowerCase().startsWith(text)) : undefined;
}

export const isNumeric = (items: readonly ScrollFieldItem[]): boolean => items.length > 0 && items.every((i) => /^-?\d+$/.test(i.value));
