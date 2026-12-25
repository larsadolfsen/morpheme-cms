import type { Field } from '../../../schema';
import { getField } from '../../../inlineRows.mjs';

export type Item = Record<string, unknown>;

export const summaryOf = (field: Field, item: unknown) =>
  [field.summary ?? []]
    .flat()
    .map((path) => String(getField(item as Item, path) ?? '').trim())
    .find(Boolean) ?? '';
