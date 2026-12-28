import { defineBlock, type BlockData, type BlockProps } from '../../blocks';
import { locale, t } from '../../i18n';
import { iconOptions, materialIcon } from '../../icon';
import { showsMenu } from '../../../site/header.mjs';
import { entryModeField, whenDynamic, whenStatic } from '../dynamicFields';
import { shownIn, warningsOf } from './logic.mjs';
import { viewOf, type TabItem } from './view';

const text = t.blocks.tabs;
const whenMenu = { ...whenDynamic, and: { field: 'from', is: [''] } };
const withPage = (items: unknown) => ((items ?? []) as TabItem[]).filter((tab) => tab.href);
const shown = (props: BlockProps, data: BlockData) => shownIn({ ...props, items: withPage(props.items) }, (drawn) => viewOf(drawn, data));

export default defineBlock({
  group: 'buttons',
  label: text.label,
  icon: materialIcon('tab'),
  hint: text.hint,
  fields: [
    {
      name: 'design',
      label: text.design,
      type: 'select',
      segments: true,
      options: [
        { label: text.designPrimary, value: '' },
        { label: text.designSecondary, value: 'secondary' },
      ],
    },
    entryModeField,
    { name: 'menu', label: text.menu, type: 'relation', to: 'menus', required: true, only: whenMenu, keep: true },
    {
      name: 'dropDownsFrom',
      label: text.dropDowns,
      type: 'select',
      options: [
        { label: text.off, value: '' },
        { label: text.compact, value: 'compact' },
        { label: text.medium, value: 'medium' },
        { label: text.expanded, value: 'expanded' },
        { label: text.large, value: 'large' },
        { label: text.extraLarge, value: 'extraLarge' },
      ],
      only: whenMenu,
      keep: true,
    },
    { name: 'showIcons', label: text.showIcons, type: 'boolean', default: true, missing: true },
    {
      name: 'items',
      label: text.items,
      singular: text.item,
      type: 'list',
      summary: 'label',
      required: true,
      only: whenStatic,
      keep: true,
      fields: [
        { name: 'label', label: text.text, type: 'string', hint: text.labelHint },
        { name: 'href', label: text.href, type: 'relation', to: 'pages', fixed: true, required: true },
        { name: 'icon', label: text.icon, type: 'select', icons: true, options: iconOptions(t.blocks.icons) },
      ],
    },
  ],
  warnings: (was, now, data) => warningsOf(shown(was, data), shown(now, data), { say: text, locale }),
  detail: (p, data) => [
    showsMenu(p)
      ? (data.relations.menus?.find((menu) => menu.value === p.menu)?.label ?? String(p.menu))
      : ((p.items ?? []) as { label?: string }[])
          .map((tab) => tab.label)
          .filter(Boolean)
          .join(' · '),
  ],
});
