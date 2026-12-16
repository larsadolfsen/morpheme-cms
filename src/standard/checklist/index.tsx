import { cut, defineBlock } from '../../blocks';
import { siteT, t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  group: 'lists',
  former: true,
  label: t.blocks.checklist.label,
  icon: materialIcon('checklist'),
  hint: t.blocks.checklist.hint,
  fields: [
    {
      name: 'items',
      label: t.blocks.checklist.items,
      singular: t.blocks.checklist.item,
      type: 'list',
      required: true,
      field: { name: 'text', label: t.blocks.checklist.text, type: 'string', required: true },
    },
  ],
  example: { items: siteT.blocks.checklist.example },
  detail: (p) => [cut(((p.items ?? []) as string[]).join(' · '), 140)],
});
