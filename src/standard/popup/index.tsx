import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';
import { messageFields } from '../../promotionFields';

export default defineBlock({
  promotion: true,
  group: 'content',
  componentType: 'BasicDialog',
  label: t.blocks.popup.label,
  icon: materialIcon('web_asset'),
  hint: t.blocks.popup.hint,
  fields: messageFields,
});
