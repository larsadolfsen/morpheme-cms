import { t } from '../i18n';
import type { Field } from '../schema';

export const columnSpanField = (width: number | 'full'): Field => ({
  name: 'columnSpan',
  label: t.blocks.columnSpan.label,
  type: 'select',
  segments: true,
  default: width === 'full' ? '' : String(width),
  hint: t.blocks.columnSpan.about,
  options: [
    ...(width === 'full' ? [{ label: t.blocks.columnSpan.full, value: '' }] : []),
    { label: '1', value: '4' },
    { label: '2', value: '2' },
  ],
});

export type ColumnSpanView = { columnSpan?: number };

export const columnSpanOf = (props: Record<string, any>): ColumnSpanView => {
  const span = Number(props.columnSpan);
  return Number.isInteger(span) && span >= 1 ? { columnSpan: span } : {};
};
