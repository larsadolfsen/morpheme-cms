import { defineBlock } from '../../blocks';
import { actionButtonList } from '../../buttons';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  promotion: true,
  group: 'buttons',
  componentType: 'SmallExtendedFab',
  label: t.blocks.actionButton.label,
  icon: materialIcon('ads_click'),
  hint: t.blocks.actionButton.hint,
  fields: [actionButtonList],
});
