import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { buttonList } from '../../buttons';
import { materialIcon } from '../../icon';

export default defineBlock({
  group: 'buttons',
  label: t.blocks.buttons.label,
  icon: materialIcon('ads_click'),
  hint: t.blocks.buttons.hint,
  edit: { to: 'blocks/buttons', text: t.blocks.buttons.edit },
  inline: {
    item: 'items',
    fields: ['label'],
    icon: 'icon',
    onItem: ['to', 'promotion', 'copyText', 'href', 'kind'],
    texts: {
      addAbove: t.blocks.buttons.addAbove,
      addBelow: t.blocks.buttons.addBelow,
      row: t.blocks.buttons.button,
      icon: t.blocks.buttons.icon,
    },
  },
  fields: [{ ...buttonList, hint: t.blocks.buttons.itemsHint }],
  preview: true,
  detail: (p) => [
    ((p.items ?? []) as { label?: string }[])
      .map((b) => b.label)
      .filter(Boolean)
      .join(' · ') || t.blocks.buttons.shared,
  ],
});
