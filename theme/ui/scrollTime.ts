import { indexAfterKey, placeIn } from './scrollFieldValues.ts';

export { indexAtScroll, scrollOfIndex } from './scrollFieldValues.ts';

export type ScrollField = 'hour' | 'minute';

export const scrollValues = (field: ScrollField, twelve = false): number[] => {
  const [first, count] = field === 'minute' ? [0, 60] : twelve ? [1, 12] : [0, 24];
  return Array.from({ length: count }, (_, i) => first + i);
};

export function indexOfValue(field: ScrollField, value: number, twelve = false): number {
  const values = scrollValues(field, twelve);
  return placeIn(Math.round(value) - values[0], values.length);
}

export function valueAtIndex(field: ScrollField, index: number, twelve = false): number {
  const values = scrollValues(field, twelve);
  return values[placeIn(index, values.length)];
}

export const shownHour = (hour: number, twelve = false): number => (twelve ? hour % 12 || 12 : hour);

export const hourOfShown = (shown: number, twelve: boolean, pm: boolean): number => (twelve ? (shown % 12) + (pm ? 12 : 0) : shown);

export const pageOf = (field: ScrollField): number => (field === 'hour' ? 6 : 5);

export function valueAfterKey(field: ScrollField, key: string, value: number, twelve = false): number | undefined {
  const values = scrollValues(field, twelve);
  const index = indexAfterKey(key, indexOfValue(field, value, twelve), values.length, false, pageOf(field));
  return index === undefined ? undefined : values[index];
}

export const fieldAfterArrow = (field: ScrollField, key: string): ScrollField | undefined =>
  key === 'ArrowRight' && field === 'hour' ? 'minute' : key === 'ArrowLeft' && field === 'minute' ? 'hour' : undefined;
