import { t } from '../i18n';
import type { Field } from '../schema';

export const DEFAULT_COLUMN_SPAN = 4;

export const columnSpanField = (): Field => ({
  name: 'columnSpan',
  label: t.blocks.columnSpan.label,
  type: 'select',
  segments: true,
  default: String(DEFAULT_COLUMN_SPAN),
  hint: t.blocks.columnSpan.about,
  options: [
    { label: '1', value: '4' },
    { label: '2', value: '2' },
    { label: '4', value: '1' },
  ],
});

export type ColumnSpanView = { columnSpan?: number };

export const columnSpanOf = (props: Record<string, any>): ColumnSpanView => {
  const span = Number(props.columnSpan);
  return Number.isInteger(span) && span >= 1 && span !== DEFAULT_COLUMN_SPAN ? { columnSpan: span } : {};
};
