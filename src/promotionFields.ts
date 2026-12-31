import { actionList } from './buttons';
import { t } from './i18n';
import type { Field } from './schema';

/** What a person fills in for a promotion with a headline, a text, an image and buttons. */
export const messageFields: Field[] = [
  { name: 'name', label: t.blocks.popup.name, type: 'string', required: true },
  { name: 'description', label: t.blocks.popup.description, type: 'text' },
  { name: 'image', label: t.blocks.popup.image, type: 'image' },
  { ...actionList, maxItems: 2 },
];
