import { factColumns } from '../../../lib/itemFacts.mjs';
import { siteLocale, siteT } from '../../i18n';
import type { ViewOf } from '../view';
import { alignOf, rectangle } from './logic.mjs';

export type TableView = { header: boolean; striped: boolean; rows: string[][]; align: ('left' | 'center' | 'right')[]; label: string };

export const tableOf = (props: Record<string, any>): TableView => {
  const header = props.header !== false;
  const columns = factColumns(props.typed, siteLocale);
  const rows = rectangle(props.rows).map((row, r) => [
    ...row,
    ...columns.map(({ field, cells }) =>
      header && r === 0 ? siteT.blocks.itemType[field as 'price'] : (cells[r - (header ? 1 : 0)] ?? ''),
    ),
  ]);
  return { header, striped: props.striped === true, rows, align: alignOf(rows, header, props.columns), label: siteT.blocks.table.label };
};

export const viewOf: ViewOf<TableView> = tableOf;
