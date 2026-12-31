import { t } from '../i18n';
import type { Field } from '../schema';
import { FULL_WIDTH } from './cardItems/logic.mjs';

export const columnSpanField = (defaultToken?: string, ...wider: NonNullable<Field['options']>): Field => ({
  name: 'columnSpan',
  label: t.blocks.columnSpan.label,
  type: 'select',
  segments: true,
  defaultToken,
  hint: t.blocks.columnSpan.about,
  options: [...wider, { label: '1', value: '4' }, { label: '2', value: '2' }],
});

export const fullWidth = { label: t.blocks.columnSpan.full, value: FULL_WIDTH };

export type ColumnSpanView = { columnSpan?: number };

export const columnSpanOf = (props: Record<string, any>): ColumnSpanView => {
  const span = Number(props.columnSpan);
  return Number.isInteger(span) && span >= 1 ? { columnSpan: span } : {};
};
