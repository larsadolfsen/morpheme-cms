import { t } from '../../i18n';
import type { BlockData, BlockProps } from '../../blocks';
import type { Field } from '../../schema';
import { sourceOf } from './rows.mjs';
import { editorRows } from './view';

const NEVER = '\u0000';

const dynamic: Field['only'] = { field: 'from', is: [''], not: true };

export const rowsFromFields: Field[] = [
  {
    name: 'dynamic',
    label: t.blocks.rows.dynamicList,
    type: 'boolean',
    toggle: t.blocks.rows.toggle,
    switchFor: 'from',
    hint: t.blocks.rows.dynamicListHint,
  },
  { name: 'from', label: t.blocks.rows.from, type: 'relation', to: 'rowSources', required: true, only: dynamic },
  {
    name: 'tags',
    label: t.blocks.rows.tags,
    type: 'relation',
    to: 'categories',
    multiple: true,
    add: t.blocks.rows.addTag,
    hint: t.blocks.rows.tagsHint,
    only: dynamic,
  },
  { name: 'howMany', label: t.blocks.rows.howMany, type: 'number', hint: t.blocks.rows.howManyHint, only: dynamic },
  {
    name: 'map',
    label: t.blocks.rows.map,
    type: 'object',
    only: { field: 'from', is: [NEVER] },
    fields: ['title', 'text', 'icon', 'href'].map((name) => ({ name, label: name, type: 'string' as const })),
  },
];

export const typed: Field['only'] = { field: 'from', is: [''], loose: true };

export const nameWith = (label: string, props: BlockProps) => (sourceOf(props.from) ? t.blocks.rows.named(label) : label);

export const fromLine = (props: BlockProps, data: BlockData): string[] => {
  const source = sourceOf(props.from);
  if (!source) return [];
  const name = data.relations.rowSources?.find((o) => o.value === source)?.label ?? source;
  const wanted: unknown[] = Array.isArray(props.tags) ? props.tags : [];
  const tags = wanted.map((tag) => data.relations.categories?.find((o) => o.value === tag)?.label ?? String(tag));
  const rows = editorRows(props, data)?.rows ?? [];
  return [t.blocks.rows.from_line(name, tags, rows.length), ...(rows.length ? [] : [t.blocks.rows.empty])];
};

export const listPageOf = (props: BlockProps): string | undefined => {
  const source = sourceOf(props.from);
  return source && source !== 'posts' ? `#list/${source}` : undefined;
};
