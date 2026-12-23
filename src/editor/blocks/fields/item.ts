import type { Field } from '../../../schema';

export type Item = Record<string, unknown>;

export const summaryOf = (field: Field, item: unknown) =>
  [field.summary ?? []]
    .flat()
    .map((name) => String((item as Item)?.[name] ?? '').trim())
    .find(Boolean) ?? '';
