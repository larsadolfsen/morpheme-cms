import { config } from '@site/config';
import { defineBlock, names, withTags, type BlockData, type BlockProps } from '../../blocks';
import { t } from '../../i18n';
import { columnsField } from '../columns';
import { materialIcon } from '../../icon';

export const tagsOf = (list: { categories?: string[] }[]) => [...new Set(list.flatMap((t) => t.categories ?? []))];
export const tagsShown = (props: BlockProps) =>
  props.show !== 'categories' || (props.layout === 'list' && !((props.categories ?? []) as string[]).length);

const showOptions = [
  { label: t.blocks.testimonials.all, value: 'all' },
  { label: t.blocks.testimonials.withTags, value: 'categories' },
  { label: t.blocks.testimonials.front, value: 'front' },
  { label: t.blocks.testimonials.picked, value: 'picked' },
];

export function chosen(props: BlockProps, data: BlockData) {
  const all = data.testimonials;
  if (props.show === 'all') return all;
  if (props.show === 'categories') return withTags(all, props.categories);
  if (props.show === 'picked')
    return ((props.picked ?? []) as string[]).map((slug) => all.find((row) => row.slug === slug)).filter((row) => row !== undefined);
  return all.filter((row) => row.frontPage);
}

export default defineBlock({
  group: 'content',
  label: t.blocks.testimonials.label,
  icon: materialIcon('format_quote'),
  hint: t.blocks.testimonials.hint,
  inline: {
    item: '',
    single: true,
    fields: ['heading', 'intro'],
    blockSettings: true,
    texts: { addAbove: '', addBelow: '', row: t.blocks.testimonials.label },
  },
  edit: { to: `list/${config.lists.testimonials}`, text: t.blocks.testimonials.edit },
  fields: [
    {
      name: 'layout',
      label: t.blocks.testimonials.layout,
      type: 'select',
      segments: true,
      default: 'cards',
      hint: t.blocks.testimonials.layoutHint,
      options: [
        { label: t.blocks.testimonials.cards, value: 'cards', icon: materialIcon('view_column') },
        { label: t.blocks.testimonials.list, value: 'list', icon: materialIcon('table_rows') },
      ],
    },
    {
      name: 'filter',
      label: t.blocks.testimonials.filter,
      type: 'boolean',
      default: true,
      hint: t.blocks.testimonials.filterHint,
      only: { field: 'layout', is: ['list'] },
    },
    columnsField({ field: 'layout', is: ['list'] }),
    { name: 'show', label: t.blocks.testimonials.show, type: 'select', required: true, default: 'categories', options: showOptions },
    {
      name: 'categories',
      label: t.blocks.testimonials.tags,
      type: 'relation',
      to: 'categories',
      multiple: true,
      add: t.blocks.testimonials.addTag,
      hint: t.blocks.testimonials.tagsHint,
      only: { field: 'show', is: ['categories'] },
    },
    {
      name: 'picked',
      label: t.blocks.testimonials.items,
      type: 'relation',
      to: 'testimonials',
      multiple: true,
      only: { field: 'show', is: ['picked'] },
    },
  ],
  detail: (p, data) => [showOptions.find((o) => o.value === p.show)?.label ?? '', names(chosen(p, data))],
});
