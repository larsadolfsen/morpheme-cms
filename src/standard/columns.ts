import { t } from '../i18n';
import type { Field } from '../schema';

export const columnsField = (only?: Field['only']): Field => ({
  name: 'columns',
  label: t.blocks.columns.label,
  type: 'boolean',
  toggle: t.blocks.columns.toggle,
  hint: t.blocks.columns.about,
  default: true,
  missing: true,
  ...(only ? { only } : {}),
});

export type ColumnsView = { oneColumn?: boolean };

export const columnsOf = (props: Record<string, any>): ColumnsView => (props.columns === false ? { oneColumn: true } : {});

export const columnsAttr = (props: Record<string, any> | undefined): 'one' | undefined => (props?.columns === false ? 'one' : undefined);
