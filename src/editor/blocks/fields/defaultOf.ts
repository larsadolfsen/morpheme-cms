import type { Field } from '../../../schema';

export const defaultOf = (field: Field): string =>
  field.defaultToken
    ? getComputedStyle(document.documentElement).getPropertyValue(field.defaultToken).trim()
    : String(field.missing ?? field.default ?? '');
