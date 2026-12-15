import { standard } from '@site/standard';
import { rowsFromItems, sourceOf } from './rows.mjs';
import type { RowsFrom } from './view';

export const loadRows = async (props: Record<string, any>): Promise<RowsFrom | undefined> => {
  const from = sourceOf(props.from);
  if (!from) return undefined;
  const { items, page } = await standard.source(from);
  return { source: from, rows: rowsFromItems(items, props), page };
};
