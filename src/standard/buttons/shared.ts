import { t } from '../../i18n';
import { defineShared } from '../../shared';
import { buttonList } from '../../buttons';

export default defineShared({
  fields: [{ ...buttonList, hint: t.blocks.buttons.sharedHint }],
  values: { items: [] },
  preview: { shared: true },
});
