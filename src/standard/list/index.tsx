import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { listItemColumnSpan } from '@theme/ui/List';
import { columnSpanField } from '../columnSpan';
import { fromLine, nameWith, rowsFromFields, typed } from '../rows/fields';
import { designField, leadingField, listInline, listRowFields, moreFields } from '../rows/listParts';
import { materialIcon } from '../../icon';

type Row = { title?: string };

export default defineBlock({
  group: 'lists',
  label: t.blocks.list.label,
  icon: materialIcon('format_list_bulleted'),
  nameOf: (p) => nameWith(t.blocks.list.label, p),
  hint: t.blocks.list.hint,
  inline: { ...listInline({}), blockSettings: true },
  fields: [
    ...rowsFromFields,
    {
      name: 'items',
      only: typed,
      keep: true,
      label: t.blocks.list.items,
      singular: t.blocks.list.item,
      type: 'list',
      summary: 'title',
      required: true,
      fields: listRowFields({ pageTitle: true }),
    },
    designField,
    leadingField,
    columnSpanField(listItemColumnSpan),
    ...moreFields,
  ],
  example: {
    items: [
      { icon: 'schedule', title: t.blocks.list.exampleTitle, text: t.blocks.list.exampleText },
      { icon: 'info', title: t.blocks.list.exampleTitle, text: t.blocks.list.exampleText },
      { icon: 'location_on', title: t.blocks.list.exampleTitle, text: t.blocks.list.exampleText },
    ],
  },
  detail: (p, data) => (p.from ? [...fromLine(p, data)] : [((p.items ?? []) as Row[]).map((r) => r.title ?? '').join(' · ')]),
});
