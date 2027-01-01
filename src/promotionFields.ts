import { actionList } from './buttons';
import { t } from './i18n';
import type { Field } from './schema';

/** What a person fills in for a promotion with a headline, a text, an image and buttons. */
export const messageFields: Field[] = [
  { name: 'name', label: t.blocks.popup.name, type: 'string', required: true },
  { name: 'description', label: t.blocks.popup.description, type: 'text' },
  { name: 'image', label: t.blocks.popup.image, type: 'image' },
  {
    name: 'imageAlt',
    label: t.blocks.picture.alt,
    type: 'string',
    hint: t.blocks.picture.altHint,
    libraryText: 'image',
    only: { field: 'image', is: [''], not: true },
  },
  { ...actionList, maxItems: 2 },
];
