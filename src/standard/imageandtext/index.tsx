import { defineBlock } from '../../blocks';
import { materialIcon } from '../../icon';
import { siteT, t } from '../../i18n';
import { entryFields, entryMediaFields, mediaPlacementField } from '../cardItems/fields';
import { columnSpanField, fullWidth } from '../columnSpan';
import { dynamicFields, whenStatic } from '../dynamicFields';
import { itemTypeNames } from '../itemTypeFields';
import { fromLine } from '../rows/fields';
import { listOfAddress } from '../rows/rows.mjs';

const imageInUse = { field: 'media', is: ['video'], not: true, or: { field: 'itemType', is: ['ImageObject'] } };

export default defineBlock({
  group: 'cards',
  label: t.blocks.imageAndText.label,
  icon: materialIcon('art_track'),
  hint: t.blocks.imageAndText.hint,
  inline: {
    item: 'items',
    fields: ['title', 'subhead', 'text'],
    media: ['media', 'image', 'alt', 'video'],
    itemMedia: 'media',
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
      row: t.blocks.carousel.itemMenu,
      icon: t.blocks.cards.media,
    },
  },
  fields: [
    { ...mediaPlacementField, default: 'Leading', missing: 'Top' },
    columnSpanField(undefined, { ...fullWidth, value: '' }),
    {
      name: 'moreText',
      label: t.blocks.cards.more,
      type: 'string',
      max: 30,
      hint: t.blocks.imageAndText.moreTextHint,
    },
    ...dynamicFields,
    {
      name: 'items',
      label: t.blocks.carousel.items,
      singular: t.blocks.carousel.item,
      type: 'list',
      summary: 'title',
      required: true,
      only: whenStatic,
      keep: true,
      fields: [
        {
          name: 'media',
          label: t.blocks.cards.media,
          type: 'select',
          segments: true,
          options: [
            { label: t.blocks.cards.mediaImage, value: 'image', icon: materialIcon('image') },
            { label: t.blocks.cards.mediaVideo, value: 'video', icon: materialIcon('videocam') },
          ],
        },
        ...[...entryMediaFields(imageInUse), ...entryFields].map((field) => ({ ...field, keep: true })),
      ],
    },
  ],
  example: { mediaPlacement: 'Leading', items: siteT.blocks.imageAndText.example },
  detail: (props, data) =>
    props.entryMode === 'dynamic'
      ? fromLine({ ...props, from: listOfAddress(props.from) }, data)
      : [((props.items ?? []) as { title?: string }[]).map((item) => item.title).join(' · ')],
});
