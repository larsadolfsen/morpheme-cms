import { defineBlock } from '../../blocks';
import { t } from '../../i18n';
import { materialIcon } from '../../icon';

export default defineBlock({
  group: 'content',
  label: t.blocks.search.label,
  icon: materialIcon('search'),
  hint: t.blocks.search.hint,
  fields: [
    { name: 'name', label: t.blocks.search.name, type: 'string', required: true, hint: t.blocks.search.nameHint },
    {
      name: 'target',
      label: t.blocks.search.target,
      type: 'string',
      required: true,
      default: '/search/?q={q}',
      hint: t.blocks.search.targetHint,
    },
  ],
  detail: (p) => [String(p.name ?? '')],
});
