import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { expandableListItemColumnSpan } from '@theme/ui/List';
import { columnSpanField } from '../columnSpan';
import { fromLine, nameWith, rowsFromFields, typed } from '../rows/fields';
import { designField, leadingField, listInline, listRowFields, moreFields } from '../rows/listParts';
import { materialIcon } from '../../icon';

type Row = { title?: string };

export default defineBlock({
  group: 'lists',
  label: t.blocks.expand.label,
  icon: materialIcon('expand'),
  nameOf: (p) => nameWith(t.blocks.expand.label, p),
  hint: t.blocks.expand.hint,
  inline: { ...listInline({ buttons: true }), blockSettings: true },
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
      fields: listRowFields({ buttons: true }),
    },
    {
      name: 'only',
      label: t.blocks.expand.only,
      type: 'boolean',
      toggle: t.blocks.expand.onlyToggle,
      hint: t.blocks.expand.onlyHint,
      default: true,
      missing: true,
    },
    {
      name: 'faq',
      label: t.blocks.expand.faq,
      type: 'boolean',
      toggle: t.blocks.expand.faqToggle,
      hint: t.blocks.expand.faqHint,
      default: false,
      missing: true,
    },
    designField,
    leadingField,
    columnSpanField(expandableListItemColumnSpan),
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
