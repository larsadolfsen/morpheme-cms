import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

const text = t.blocks.menuTabs;

export default defineBlock({
  group: 'buttons',
  label: text.label,
  icon: materialIcon('menu'),
  hint: text.hint,
  headerOnly: true,
  fields: [
    {
      name: 'menu',
      label: text.menu,
      type: 'select',
      default: 'menu',
      options: [
        { label: text.main, value: 'menu' },
        { label: text.mobile, value: 'mobile-menu' },
      ],
    },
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
    },
  ],
});
