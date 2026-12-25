import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

const text = t.blocks.navigationSidebar;

export default defineBlock({
  group: 'buttons',
  label: text.label,
  icon: materialIcon('side_navigation'),
  hint: text.hint,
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
      name: 'nesting',
      label: text.nesting,
      type: 'select',
      default: 'DrillDown',
      options: [
        { label: text.drillDown, value: 'DrillDown' },
        { label: text.foldOut, value: 'FoldOut' },
      ],
    },
    {
      name: 'side',
      label: text.side,
      type: 'select',
      default: 'Leading',
      options: [
        { label: text.leading, value: 'Leading' },
        { label: text.trailing, value: 'Trailing' },
      ],
    },
  ],
});
