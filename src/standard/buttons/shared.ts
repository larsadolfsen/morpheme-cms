import { t } from '../../i18n';
import { defineShared } from '../../shared';
import { buttonList, type Button } from '../../buttons';
import { oneTarget } from '../../../lib/itemList.mjs';

const eachButton = (values: Record<string, unknown>, one: (button: Button) => Button) => ({
  ...values,
  items: ((values.items || []) as Button[]).map(one),
});

export default defineShared({
  fields: [{ ...buttonList, hint: t.blocks.buttons.sharedHint }],
  values: { items: [] },
  storedValues: (values) => eachButton(values, (b) => (b.to === 'promotion' ? oneTarget(b) : b)),
  upgradeValues: (values) =>
    eachButton(values, ({ href, ...b }) => (href?.startsWith('#') ? { ...b, to: 'promotion', promotion: href.slice(1) } : { ...b, href })),
  preview: { shared: true },
});
