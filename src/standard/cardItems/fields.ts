import type { BlockDefinition } from '../../blocks';
import { t } from '../../i18n';
import type { Field } from '../../schema';
import { buttonList } from '../buttons/fields';
import { itemTypeFields } from '../itemTypeFields';
import { fromLine } from '../rows/fields';
import { listOfAddress } from '../rows/rows.mjs';

export const mediaPlacementField: Field = {
  name: 'mediaPlacement',
  label: t.blocks.cards.mediaPlacement,
  type: 'select',
  segments: true,
  default: 'Top',
  hint: t.blocks.cards.mediaPlacementHint,
  options: [
    { label: t.blocks.cards.mediaTop, value: 'Top' },
    { label: t.blocks.cards.mediaLeading, value: 'Leading' },
    { label: t.blocks.cards.mediaTrailing, value: 'Trailing' },
  ],
};

const cardTypeFields = itemTypeFields.map((field) =>
  field.name === 'itemType'
    ? { ...field, options: [...field.options!, { label: t.blocks.itemType.imageObject, value: 'ImageObject' }] }
    : field,
);

const videoInUse = { field: 'media', is: ['video'] };

const kept = (fields: Field[]): Field[] => fields.map((field) => ({ ...field, keep: true }));

export const entryMediaFields = (imageInUse: Field['only']): Field[] =>
  kept([
    { name: 'image', label: t.blocks.cards.image, type: 'image', only: imageInUse },
    {
      name: 'alt',
      label: t.blocks.picture.alt,
      type: 'string',
      hint: t.blocks.picture.altHint,
      libraryText: 'image',
      only: imageInUse,
    },
    {
      name: 'video',
      label: t.blocks.cards.video,
      type: 'string',
      pattern: ['(youtube(-nocookie)?\\.com|youtu\\.be|vimeo\\.com)/', t.blocks.video.urlProblem],
      only: videoInUse,
    },
  ]);

export const entryFields: Field[] = kept([
  {
    name: 'title',
    label: t.blocks.cards.title,
    type: 'string',
    required: true,
    only: { field: 'itemType', is: ['ImageObject'], not: true },
  },
  { name: 'subhead', label: t.blocks.cards.subhead, type: 'string' },
  { name: 'text', label: t.blocks.cards.text, type: 'text' },
  ...cardTypeFields,
  {
    name: 'href',
    label: t.blocks.cards.href,
    type: 'relation',
    to: 'pages',
    hint: t.blocks.cards.hrefHint,
    only: { ...videoInUse, not: true, and: { field: 'buttons', is: [''] } },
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
]);

export const entriesDetail: BlockDefinition['detail'] = (props, data) =>
  props.entryMode === 'dynamic'
    ? fromLine({ ...props, from: listOfAddress(props.from) }, data)
    : [((props.items ?? []) as { title?: string }[]).map((item) => item.title).join(' · ')];
