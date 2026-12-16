import { siteT } from '../../i18n';
import type { ViewOf } from '../view';
import { alignOf, rectangle } from './rows.mjs';

export type TableView = { header: boolean; striped: boolean; rows: string[][]; align: ('left' | 'center' | 'right')[]; label: string };

export const tableOf = (props: Record<string, any>): TableView => {
  const header = props.header !== false;
  const rows = rectangle(props.rows);
  return { header, striped: props.striped === true, rows, align: alignOf(rows, header, props.columns), label: siteT.blocks.table.label };
};

export const viewOf: ViewOf<TableView> = tableOf;
