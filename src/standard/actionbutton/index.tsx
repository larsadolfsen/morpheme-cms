import { defineBlock } from '../../blocks';
import { actionButtonList, requiredIcon } from '../../buttons';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

const say = t.blocks.actionButton;
const inMenu = { field: actionButtonList.name, is: [], atLeast: 2 };

export default defineBlock({
  promotion: true,
  group: 'buttons',
  componentType: 'SmallExtendedFab',
  label: say.label,
  icon: materialIcon('ads_click'),
  hint: say.hint,
  fields: [
    actionButtonList,
    { name: 'name', label: say.name, type: 'string', required: true, hint: say.nameHint, only: inMenu },
    { ...requiredIcon, label: say.icon, only: inMenu },
  ],
});
