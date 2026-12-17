import { itemTypeFields, itemTypeNames } from '../itemTypeFields';
import { iconOptions, materialIcon } from '../../icon';
import { iconColorField } from '../../iconColor';
import { t } from '../../i18n';
import type { Field } from '../../schema';
import type { InlineSpec } from '../../blocks';

export const listTexts = {
  addAbove: t.blocks.list.addAbove,
  addBelow: t.blocks.list.addBelow,
  link: t.blocks.list.link,
  row: t.blocks.list.row,
  settings: t.blocks.list.rowSettings,
  icon: t.blocks.list.icon,
  type: t.blocks.itemType.action,
};

export const LEADING_IMAGES = ['avatar', 'square', 'landscape'];

export const leadingField: Field = {
  name: 'leading',
  label: t.blocks.list.leading,
  type: 'select',
  segments: true,
  options: [
    { label: t.blocks.list.leadingIcon, value: '', icon: materialIcon('shapes') },
    { label: t.blocks.list.leadingAvatar, value: 'avatar', icon: materialIcon('account_circle') },
    { label: t.blocks.list.leadingSquare, value: 'square', icon: materialIcon('square') },
    { label: t.blocks.list.leadingLandscape, value: 'landscape', icon: materialIcon('rectangle') },
  ],
};

export const listRowFields = ({ buttons, pageTitle }: { buttons?: boolean; pageTitle?: boolean }): Field[] => [
  { ...iconColorField, only: { field: 'leading', is: [''] } },
  {
    name: 'icon',
    label: t.blocks.list.icon,
    type: 'select',
    icons: true,
    options: iconOptions(t.blocks.icons),
    only: { field: 'leading', is: [''] },
  },
  { name: 'image', label: t.blocks.list.image, type: 'image', only: { field: 'leading', is: LEADING_IMAGES } },
  {
    name: 'alt',
    label: t.blocks.picture.alt,
    type: 'string',
    hint: t.blocks.picture.altHint,
    libraryText: 'image',
    only: { field: 'leading', is: LEADING_IMAGES },
  },
  pageTitle
    ? { name: 'title', label: t.blocks.list.title, type: 'string', hint: t.blocks.list.titleHint }
    : { name: 'title', label: t.blocks.list.title, type: 'string', required: true },
  { name: 'text', label: t.blocks.list.text, type: buttons ? 'markdown' : 'text' },
  ...(buttons ? [] : itemTypeFields),
  { name: 'href', label: t.blocks.list.href, type: 'relation', to: 'pages', hint: t.blocks.list.hrefHint },
  ...(buttons
    ? ([
        {
          name: 'buttons',
          label: t.blocks.expand.rowButtons,
          singular: t.blocks.expand.rowButton,
          hint: t.blocks.expand.rowButtonsHint,
          type: 'list',
          maxItems: 1,
          summary: 'label',
          fields: [
            { name: 'label', label: t.blocks.expand.rowButtonText, type: 'string', max: 30, required: true },
            { name: 'href', label: t.blocks.list.href, type: 'relation', to: 'pages', required: true },
          ],
        },
      ] as Field[])
    : []),
];

export const designField: Field = {
  name: 'design',
  label: t.blocks.list.design,
  type: 'select',
  segments: true,
  options: [
    { label: t.blocks.list.designStandard, value: '', icon: materialIcon('table_rows') },
    { label: t.blocks.list.designSegmented, value: 'segmented', icon: materialIcon('grid_view') },
  ],
};

export const moreFields: Field[] = [
  { name: 'maxRows', label: t.blocks.list.maxRows, type: 'number', hint: t.blocks.list.maxRowsHint },
  { name: 'button', label: t.blocks.list.button, type: 'string', max: 30, hint: t.blocks.list.buttonHint },
  { name: 'buttonHref', label: t.blocks.list.buttonHref, type: 'relation', to: 'pages' },
];

export const listInline = ({ buttons }: { buttons?: boolean }): InlineSpec => ({
  item: 'items',
  fields: ['title', 'text'],
  media: ['icon', 'iconColor', 'image', 'alt'],
  blockMedia: ['leading'],
  ...(buttons ? { onItem: ['buttons'], kept: ['href'] } : { link: 'href', typed: itemTypeNames }),
  texts: listTexts,
});
