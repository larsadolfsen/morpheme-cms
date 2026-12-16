import { defineBlock } from '../../blocks';
import { siteT, t } from '../../i18n';
import { buttonList } from '../buttons/fields';
import type { PriceCardProps } from './view';
import { materialIcon } from '../../icon';

const texts = t.blocks.pricecards;

export default defineBlock({
  group: 'cards',
  label: texts.label,
  icon: materialIcon('paid'),
  hint: texts.hint,
  inline: {
    item: 'items',
    fields: ['name', 'price', 'unit', 'text'],
    onItem: ['featured', 'badge', 'buttons'],
    max: 4,
    texts: {
      addAbove: texts.addAbove,
      addBelow: texts.addBelow,
      row: texts.card,
      icon: texts.button,
    },
  },
  fields: [
    {
      name: 'items',
      label: texts.items,
      singular: texts.item,
      type: 'list',
      summary: 'name',
      required: true,
      maxItems: 4,
      fields: [
        { name: 'name', label: texts.name, type: 'string', required: true, max: 40 },
        { name: 'price', label: texts.price, type: 'string', required: true, max: 20 },
        { name: 'unit', label: texts.unit, type: 'string', max: 30, hint: texts.unitHint },
        { name: 'text', label: texts.text, type: 'text' },
        {
          name: 'features',
          label: texts.features,
          singular: texts.feature,
          type: 'list',
          field: { name: 'feature', label: texts.text, type: 'string', required: true },
        },
        { ...buttonList, name: 'buttons', label: texts.button, singular: texts.buttonItem, maxItems: 1 },
        { name: 'featured', label: texts.featured, type: 'boolean', toggle: texts.featuredToggle },
        { name: 'badge', label: texts.badge, type: 'string', max: 20, hint: texts.badgeHint, only: { field: 'featured', is: ['true'] } },
      ],
    },
  ],
  example: {
    items: siteT.blocks.pricecards.example.map(({ button, badge, ...card }) => ({
      ...card,
      ...(badge ? { featured: true, badge } : {}),
      buttons: [{ to: 'page', href: '/', label: button, kind: badge ? 'filled' : 'outlined' }],
    })),
  },
  detail: (p) => [((p.items ?? []) as PriceCardProps[]).map((c) => [c.name, c.price].filter(Boolean).join(' ')).join(' · ')],
});
