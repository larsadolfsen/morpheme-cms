import { factColumns } from '../../../lib/itemFacts.mjs';
import { siteLocale, siteT } from '../../i18n';
import type { ViewOf } from '../view';
import { alignOf, rectangle } from './logic.mjs';

type Align = 'left' | 'center' | 'right';
export type TableView = { header: boolean; striped: boolean; rows: string[][]; align: Align[]; label: string };

export const cellClass = (element: 'header-cell' | 'cell', align: Align = 'left') => {
  const name = `mo-data-table__${element}`;
  return align === 'left' ? name : `${name} ${name}--${align === 'right' ? 'numeric' : align}`;
};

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
