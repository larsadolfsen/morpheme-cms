import { defineBlock } from '../../blocks';
import { actionList } from '../../buttons';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  promotion: true,
  group: 'buttons',
  componentType: 'StandardBottomSheet',
  label: t.blocks.actionBar.label,
  icon: materialIcon('call_to_action'),
  hint: t.blocks.actionBar.hint,
  fields: [{ ...actionList, required: true }],
});
