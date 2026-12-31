import { defineBlock } from '../../blocks';
import { buttonList } from '../../buttons';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  promotion: true,
  group: 'content',
  componentType: 'BasicDialog',
  label: t.blocks.popup.label,
  icon: materialIcon('web_asset'),
  hint: t.blocks.popup.hint,
  fields: [
    { name: 'name', label: t.blocks.popup.name, type: 'string', required: true },
    { name: 'description', label: t.blocks.popup.description, type: 'text' },
    { name: 'image', label: t.blocks.popup.image, type: 'image' },
    { ...buttonList, name: 'potentialAction' },
  ],
});
