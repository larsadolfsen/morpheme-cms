import { config } from '@site/config';
import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  group: 'content',
  label: t.blocks.cookies.label,
  icon: materialIcon('cookie'),
  hint: t.blocks.cookies.hint,
  edit: { to: `list/${config.lists.cookies}`, text: t.blocks.cookies.edit },
  fields: [],
  example: {},
});
