import { itemTypeNames } from '../itemTypeFields';
import { defineBlock } from '../../blocks';
import { iconOptions, materialIcon } from '../../icon';
import { iconColorField } from '../../iconColor';
import { containerColorField } from '../../containerColor';
import { t } from '../../i18n';
import { FORMATS } from '../../../lib/crop.mjs';
import { entryFields, entryMediaFields, mediaPlacementField } from '../cardItems/fields';
import { columnSpanField } from '../columnSpan';
import { dynamicFields, whenStatic } from '../dynamicFields';
import { fromLine } from '../rows/fields';
import { listOfAddress } from '../rows/rows.mjs';
import { example } from './shared';

const imageInUse = { field: 'media', is: ['image'], or: { field: 'itemType', is: ['ImageObject'] } };

export default defineBlock({
  group: 'cards',
  label: t.blocks.cards.label,
  icon: materialIcon('cards'),
  hint: t.blocks.cards.hint,
  edit: { to: 'blocks/cards', text: t.blocks.cards.edit },
  inline: {
    item: 'items',
    fields: ['title', 'subhead', 'text'],
    media: ['icon', 'iconColor', 'image', 'alt', 'video'],
    blockMedia: ['media'],
    link: 'href',
    onItem: ['buttons', 'divider'],
    typed: itemTypeNames,
    barLink: false,
    blockSettings: true,
    texts: {
      addAbove: t.blocks.cards.addAbove,
      addBelow: t.blocks.cards.addBelow,
      link: t.blocks.cards.link,
      type: t.blocks.itemType.action,
      row: t.blocks.cards.cardMenu,
      icon: t.blocks.cards.media,
    },
  },
  fields: [
    {
      name: 'design',
      label: t.blocks.cards.design,
      type: 'select',
      segments: true,
      options: [
        { label: t.blocks.cards.designOutlined, value: '', icon: materialIcon('square') },
        { label: t.blocks.cards.designFilled, value: 'filled', icon: materialIcon('circle') },
        { label: t.blocks.cards.designElevated, value: 'elevated', icon: materialIcon('shapes') },
      ],
    },
    containerColorField,
    columnSpanField('--mo-comp-card-column-span'),
    {
      name: 'media',
      label: t.blocks.cards.media,
      type: 'select',
      segments: true,
      default: 'icon',
      options: [
        { label: t.blocks.cards.mediaNone, value: 'none', icon: materialIcon('block') },
        { label: t.blocks.cards.mediaIcon, value: 'icon', icon: materialIcon('shapes') },
        { label: t.blocks.cards.mediaImage, value: 'image', icon: materialIcon('image') },
        { label: t.blocks.cards.mediaVideo, value: 'video', icon: materialIcon('videocam') },
      ],
    },
    {
      name: 'ratio',
      label: t.blocks.cards.ratio,
      type: 'select',
      default: '3:2',
      hint: t.blocks.cards.ratioHint,
      only: { field: 'media', is: ['image'] },
      options: FORMATS.map((f) => ({ label: f, value: f })),
    },
    { ...mediaPlacementField, only: { field: 'media', is: ['image', 'video'] } },
    ...dynamicFields,
    {
      name: 'items',
      label: t.blocks.cards.items,
      singular: t.blocks.cards.item,
      type: 'list',
      summary: 'title',
      required: true,
      only: whenStatic,
      keep: true,
      fields: [
        { ...iconColorField, keep: true, only: { field: 'media', is: ['icon'] } },
        {
          name: 'icon',
          label: t.blocks.cards.icon,
          type: 'select',
          icons: true,
          options: iconOptions(t.blocks.icons),
          keep: true,
          only: { field: 'media', is: ['icon'] },
        },
        ...entryMediaFields(imageInUse),
        ...entryFields,
      ],
    },
  ],
  example,
  detail: (p, data) =>
    p.entryMode === 'dynamic'
      ? fromLine({ ...p, from: listOfAddress(p.from) }, data)
      : [((p.items ?? []) as { title?: string }[]).map((c) => c.title).join(' · ')],
});
