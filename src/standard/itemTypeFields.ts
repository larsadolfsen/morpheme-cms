import { ITEM_TYPES, TYPE_FIELDS } from '../../lib/itemTypes.mjs';
import { t } from '../i18n';
import type { Field } from '../schema';

const texts = t.blocks.itemType;
const labelOf: Record<string, string> = {
  Thing: texts.thing,
  Product: texts.product,
  Service: texts.service,
  Event: texts.event,
  BlogPosting: texts.blogPosting,
  Review: texts.review,
  ImageObject: texts.imageObject,
};
const only = (name: keyof typeof TYPE_FIELDS) => ({ field: 'itemType', is: TYPE_FIELDS[name] });

export const itemTypeFields: Field[] = [
  {
    name: 'itemType',
    label: texts.label,
    type: 'select',
    hint: texts.about,
    options: [...ITEM_TYPES, 'ImageObject'].map((type) => ({ label: labelOf[type]!, value: type === 'Thing' ? '' : type })),
  },
  { name: 'price', label: texts.price, type: 'number', only: only('price') },
  {
    name: 'priceCurrency',
    label: texts.priceCurrency,
    type: 'string',
    hint: texts.priceCurrencyHint,
    max: 3,
    pattern: ['^[A-Z]{3}$', texts.priceCurrencyProblem],
    only: only('priceCurrency'),
  },
  { name: 'unitText', label: texts.unitText, type: 'string', hint: texts.unitTextHint, only: only('unitText') },
  { name: 'startDate', label: texts.startDate, type: 'datetime', only: only('startDate') },
  { name: 'location', label: texts.location, type: 'string', only: only('location') },
  { name: 'datePublished', label: texts.datePublished, type: 'date', only: only('datePublished') },
  { name: 'author', label: texts.author, type: 'string', only: only('author') },
];

export const itemTypeNames = itemTypeFields.map((f) => f.name);
