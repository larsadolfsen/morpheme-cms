import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';
import type { Field } from '../../schema';

const part = (name: string, label: string): Field => ({
  name,
  label,
  type: 'boolean',
  toggle: t.blocks.siteTitle.toggle,
  default: true,
  missing: true,
});

export default defineBlock({
  group: 'content',
  label: t.blocks.siteTitle.label,
  icon: materialIcon('title'),
  hint: t.blocks.siteTitle.hint,
  headerOnly: true,
  fields: [
    part('showLogo', t.blocks.siteTitle.logo),
    part('showName', t.blocks.siteTitle.name),
    part('showSubtitle', t.blocks.siteTitle.subtitle),
  ],
});
