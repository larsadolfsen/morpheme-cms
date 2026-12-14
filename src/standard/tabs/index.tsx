import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { iconOptions, materialIcon } from '../../icon';

export default defineBlock({
  group: 'buttons',
  label: t.blocks.tabs.label,
  icon: materialIcon('tab'),
  hint: t.blocks.tabs.hint,
  fields: [
    {
      name: 'items',
      label: t.blocks.tabs.items,
      singular: t.blocks.tabs.item,
      type: 'list',
      summary: 'label',
      required: true,
      fields: [
        { name: 'label', label: t.blocks.tabs.text, type: 'string', hint: t.blocks.tabs.labelHint },
        { name: 'href', label: t.blocks.tabs.href, type: 'relation', to: 'pages', fixed: true, required: true },
        { name: 'icon', label: t.blocks.tabs.icon, type: 'select', icons: true, options: iconOptions(t.blocks.icons) },
      ],
    },
  ],
  detail: (p) => [
    ((p.items ?? []) as { label?: string }[])
      .map((tab) => tab.label)
      .filter(Boolean)
      .join(' · '),
  ],
});
