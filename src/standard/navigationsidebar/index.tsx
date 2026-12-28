import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';
import { fromSizeOptions } from '../fromSizeOptions';

const text = t.blocks.navigationSidebar;

export default defineBlock({
  group: 'buttons',
  label: text.label,
  icon: materialIcon('side_navigation'),
  hint: text.hint,
  fields: [
    { name: 'menu', label: text.menu, type: 'relation', to: 'menus', required: true },
    { name: 'foldOutFrom', label: text.foldOut, type: 'select', hint: text.foldOutHint, options: fromSizeOptions },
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
