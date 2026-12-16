import { itemTypeFields, itemTypeNames } from '../itemTypeFields';
import { defineBlock } from '../../blocks';
import { iconOptions, materialIcon } from '../../icon';
import { iconColorField } from '../../iconColor';
import { t } from '../../i18n';
import { buttonList } from '../buttons/fields';
import { FORMATS } from '../../../lib/crop.mjs';
import { example } from './shared';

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
    {
      name: 'color',
      label: t.blocks.cards.color,
      type: 'select',
      segments: true,
      only: { field: 'design', is: ['filled'] },
      options: [
        { label: t.blocks.cards.colorSurface, value: '' },
        { label: t.blocks.cards.colorPrimary, value: 'primary' },
        { label: t.blocks.cards.colorSecondary, value: 'secondary' },
        { label: t.blocks.cards.colorTertiary, value: 'tertiary' },
      ],
    },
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
    {
      name: 'items',
      label: t.blocks.cards.items,
      singular: t.blocks.cards.item,
      type: 'list',
      summary: 'title',
      required: true,
      fields: [
        { ...iconColorField, only: { field: 'media', is: ['icon'] } },
        {
          name: 'icon',
          label: t.blocks.cards.icon,
          type: 'select',
          icons: true,
          options: iconOptions(t.blocks.icons),
          only: { field: 'media', is: ['icon'] },
        },
        { name: 'image', label: t.blocks.cards.image, type: 'image', only: { field: 'media', is: ['image'] } },
        {
          name: 'alt',
          label: t.blocks.picture.alt,
          type: 'string',
          hint: t.blocks.picture.altHint,
          libraryText: 'image',
          only: { field: 'media', is: ['image'] },
        },
        {
          name: 'video',
          label: t.blocks.cards.video,
          type: 'string',
          pattern: ['(youtube(-nocookie)?\\.com|youtu\\.be|vimeo\\.com)/', t.blocks.video.urlProblem],
          only: { field: 'media', is: ['video'] },
        },
        { name: 'title', label: t.blocks.cards.title, type: 'string', required: true },
        { name: 'subhead', label: t.blocks.cards.subhead, type: 'string' },
        { name: 'text', label: t.blocks.cards.text, type: 'text' },
        ...itemTypeFields,
        {
          name: 'href',
          label: t.blocks.cards.href,
          type: 'relation',
          to: 'pages',
          hint: t.blocks.cards.hrefHint,
          only: { field: 'media', is: ['video'], not: true, and: { field: 'buttons', is: [''] } },
        },
        {
          ...buttonList,
          name: 'buttons',
          label: t.blocks.cards.buttons,
          singular: t.blocks.cards.button,
          hint: t.blocks.cards.buttonsHint,
          only: { field: 'href', is: [''], loose: true },
        },
        {
          name: 'divider',
          label: t.blocks.cards.divider,
          type: 'boolean',
          toggle: t.blocks.cards.dividerToggle,
          hint: t.blocks.cards.dividerHint,
          only: { field: 'buttons', is: [''], not: true },
        },
      ],
    },
  ],
  example,
  detail: (p) => [((p.items ?? []) as { title?: string }[]).map((c) => c.title).join(' · ')],
});
