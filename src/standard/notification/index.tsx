import { defineBlock } from '../../blocks';
import { actionList } from '../../buttons';
import { containerColorField } from '../../containerColor';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  promotion: true,
  group: 'content',
  componentType: 'Banner',
  label: t.blocks.notification.label,
  icon: materialIcon('campaign'),
  hint: t.blocks.notification.hint,
  fields: [
    { name: 'description', label: t.blocks.notification.description, type: 'text', required: true },
    { ...actionList, maxItems: 1 },
    containerColorField,
  ],
});
