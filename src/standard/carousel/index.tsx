import { itemTypeFields, itemTypeNames } from '../itemTypeFields';
import { defineBlock } from '../../blocks';
import { iconOptions, materialIcon } from '../../icon';
import { iconColorField } from '../../iconColor';
import { t } from '../../i18n';
import { buttonList } from '../buttons/fields';
import { FORMATS } from '../../../lib/crop.mjs';
import { ASPECTS } from '../cards/cut.mjs';
import { example } from './shared';

const PLAIN_LAYOUTS = ['multi-browse', 'hero', 'full-screen'];

export default defineBlock({
  group: 'cards',
  label: t.blocks.carousel.label,
  icon: materialIcon('view_carousel'),
  hint: t.blocks.carousel.hint,
  edit: { to: 'blocks/carousel', text: t.blocks.carousel.edit },
  inline: {
    item: 'items',
    fields: ['title', 'subhead', 'text'],
    media: ['media', 'icon', 'iconColor', 'image', 'alt', 'aspect', 'video', 'thumbnail'],
    itemMedia: 'media',
    link: 'href',
    onItem: ['buttons', 'divider', 'card'],
    typed: itemTypeNames,
    barLink: false,
    blockSettings: true,
    texts: {
      addAbove: t.blocks.carousel.addAbove,
      addBelow: t.blocks.carousel.addBelow,
      link: t.blocks.carousel.link,
      type: t.blocks.itemType.action,
      row: t.blocks.carousel.itemMenu,
      icon: t.blocks.carousel.media,
    },
  },
  fields: [
    {
      name: 'layout',
      label: t.blocks.carousel.layout,
      type: 'select',
      default: 'multi-browse',
      required: true,
      versions: true,
      options: [
        { label: t.blocks.carousel.layoutMultiBrowse, value: 'multi-browse', hint: t.blocks.carousel.layoutMultiBrowseHint },
        { label: t.blocks.carousel.layoutUncontained, value: 'uncontained', hint: t.blocks.carousel.layoutUncontainedHint },
        { label: t.blocks.carousel.layoutHero, value: 'hero', hint: t.blocks.carousel.layoutHeroHint },
        { label: t.blocks.carousel.layoutFullScreen, value: 'full-screen', hint: t.blocks.carousel.layoutFullScreenHint },
      ],
    },
    {
      name: 'multiAspectRatio',
      label: t.blocks.carousel.multiAspect,
      type: 'boolean',
      toggle: t.blocks.carousel.multiAspectToggle,
      hint: t.blocks.carousel.multiAspectHint,
      only: { field: 'layout', is: ['uncontained'] },
    },
    {
      name: 'centerAligned',
      label: t.blocks.carousel.centerAligned,
      type: 'boolean',
      toggle: t.blocks.carousel.centerAlignedToggle,
      hint: t.blocks.carousel.centerAlignedHint,
      only: { field: 'layout', is: ['hero'] },
    },
    { name: 'header', label: t.blocks.carousel.header, type: 'string', hint: t.blocks.carousel.headerHint },
    {
      name: 'design',
      label: t.blocks.cards.design,
      type: 'select',
      segments: true,
      only: { field: 'layout', is: PLAIN_LAYOUTS, not: true },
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
      name: 'ratio',
      label: t.blocks.cards.ratio,
      type: 'select',
      default: '3:2',
      hint: t.blocks.carousel.ratioHint,
      only: { field: 'layout', is: ['uncontained'], and: { field: 'multiAspectRatio', is: ['true'], not: true } },
      options: FORMATS.map((f) => ({ label: f, value: f })),
    },
    {
      name: 'items',
      label: t.blocks.carousel.items,
      singular: t.blocks.carousel.item,
      type: 'list',
      summary: 'title',
      required: true,
      fields: [
        {
          name: 'media',
          label: t.blocks.cards.media,
          type: 'select',
          segments: true,
          options: [
            { label: t.blocks.cards.mediaImage, value: '', icon: materialIcon('image') },
            { label: t.blocks.cards.mediaVideo, value: 'video', icon: materialIcon('videocam') },
            { label: t.blocks.cards.mediaIcon, value: 'icon', icon: materialIcon('shapes') },
            { label: t.blocks.cards.mediaNone, value: 'none', icon: materialIcon('block') },
          ],
        },
        {
          name: 'card',
          label: t.blocks.carousel.card,
          type: 'boolean',
          toggle: t.blocks.carousel.cardToggle,
          hint: t.blocks.carousel.cardHint,
          only: { field: 'layout', is: PLAIN_LAYOUTS, not: true },
        },
        { ...iconColorField, only: { field: 'media', is: ['icon'] } },
        {
          name: 'icon',
          label: t.blocks.cards.icon,
          type: 'select',
          icons: true,
          options: iconOptions(t.blocks.icons),
          only: { field: 'media', is: ['icon'] },
        },
        { name: 'image', label: t.blocks.cards.image, type: 'image', only: { field: 'media', is: [''] } },
        {
          name: 'aspect',
          label: t.blocks.cards.ratio,
          type: 'select',
          hint: t.blocks.carousel.aspectHint,
          only: {
            field: 'layout',
            is: ['uncontained'],
            and: { field: 'multiAspectRatio', is: ['true'], and: { field: 'media', is: ['', 'video'] } },
          },
          options: [{ label: t.blocks.carousel.aspectAuto, value: '' }, ...ASPECTS.map((f) => ({ label: f, value: f }))],
        },
        {
          name: 'video',
          label: t.blocks.cards.video,
          type: 'string',
          pattern: ['(youtube(-nocookie)?\\.com|youtu\\.be|vimeo\\.com)/', t.blocks.video.urlProblem],
          only: { field: 'media', is: ['video'] },
        },
        {
          name: 'thumbnail',
          label: t.blocks.video.thumbnail,
          type: 'image',
          hint: t.blocks.video.thumbnailHint,
          only: { field: 'media', is: ['video'] },
        },
        {
          name: 'alt',
          label: t.blocks.picture.alt,
          type: 'string',
          hint: t.blocks.picture.altHint,
          libraryText: ['image', 'thumbnail'],
          only: { field: 'media', is: [''], or: { field: 'media', is: ['video'], and: { field: 'thumbnail', is: [''], not: true } } },
        },
        { name: 'title', label: t.blocks.cards.title, type: 'string' },
        { name: 'subhead', label: t.blocks.cards.subhead, type: 'string' },
        { name: 'text', label: t.blocks.cards.text, type: 'text' },
        ...itemTypeFields,
        {
          name: 'href',
          label: t.blocks.cards.href,
          type: 'relation',
          to: 'pages',
          hint: t.blocks.carousel.hrefHint,
          only: { field: 'media', is: ['video'], not: true, and: { field: 'buttons', is: [''] } },
        },
        {
          ...buttonList,
          name: 'buttons',
          label: t.blocks.cards.buttons,
          singular: t.blocks.cards.button,
          hint: t.blocks.cards.buttonsHint,
          only: { field: 'card', is: ['true'], and: { field: 'href', is: [''], loose: true } },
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
  detail: (p) => [
    ((p.items ?? []) as { title?: string }[])
      .map((c) => c.title)
      .filter(Boolean)
      .join(' · '),
  ],
});
