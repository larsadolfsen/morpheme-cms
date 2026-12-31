import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';
import { messageFields } from '../../promotionFields';

export default defineBlock({
  promotion: true,
  group: 'content',
  componentType: 'ModalBottomSheet',
  label: t.blocks.bottomSheet.label,
  icon: materialIcon('bottom_sheets'),
  hint: t.blocks.bottomSheet.hint,
  fields: messageFields,
});
