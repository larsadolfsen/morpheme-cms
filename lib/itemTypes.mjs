const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const set = (key, value) => (value === undefined || value === '' ? {} : { [key]: value });

/** The item types an entry can have, and the flat fields of the editor each one adds (docs: develop/content-types.md, Item types). */
export const ITEM_TYPES = ['Thing', 'Product', 'Service', 'Event', 'BlogPosting', 'Review'];
export const PRICE_TYPES = ['Product', 'Service', 'Event'];
export const TYPE_FIELDS = {
  price: PRICE_TYPES,
  priceCurrency: PRICE_TYPES,
  unitText: PRICE_TYPES,
  startDate: ['Event'],
  location: ['Event'],
  datePublished: ['BlogPosting'],
  author: ['BlogPosting', 'Review'],
};

const TEXT_FIELDS = ['totalTime', 'jobTitle', 'employmentType', 'datePosted', 'address', 'telephone'];

const named = (type, name) => (name === undefined || name === '' ? {} : { '@type': type, name });
const nameOf = (v) => (isObject(v) ? v.name : v);
const plain = (v, type) =>
  isObject(v) ? Object.keys(v).every((k) => k === '@type' || k === 'name') && (!v['@type'] || v['@type'] === type) : true;

/** The fields a type adds, as the item stores them, from the flat fields. @param {Record<string, any>} flat */
export const typedOf = ({
  price,
  priceCurrency,
  unitText,
  startDate,
  location,
  datePublished,
  author,
  recipeYield,
  jobLocation,
  ...texts
}) => ({
  ...(price !== undefined && price !== '' && priceCurrency
    ? {
        offers: {
          price: Number(price),
          priceCurrency,
          ...(unitText ? { priceSpecification: { unitText } } : {}),
        },
      }
    : {}),
  ...set('startDate', startDate),
  ...(location ? { location: named('Place', location) } : {}),
  ...set('datePublished', datePublished),
  ...(author ? { author: named('Person', author) } : {}),
  ...set('recipeYield', recipeYield),
  ...(jobLocation ? { jobLocation: named('Place', jobLocation) } : {}),
  ...Object.fromEntries(TEXT_FIELDS.flatMap((field) => (texts[field] === undefined || texts[field] === '' ? [] : [[field, texts[field]]]))),
});

/**
 * The flat fields from a stored item, and what is left of the item for `itemData`: an `offers`, `location` or `author` with more than the editor's fields stays whole.
 * @param {Record<string, any>} data the item without the base fields
 */
export function flatOf(data) {
  const { offers, startDate, location, datePublished, author, recipeYield, jobLocation, ...left } = data;
  const flat = {};
  const keep = {};
  const one = Array.isArray(offers) && offers.length === 1 ? offers[0] : offers;
  const simpleOffer =
    isObject(one) &&
    typeof one.price === 'number' &&
    typeof one.priceCurrency === 'string' &&
    Object.keys(one).every((k) => ['@type', 'price', 'priceCurrency', 'priceSpecification'].includes(k)) &&
    (!one.priceSpecification || (isObject(one.priceSpecification) && Object.keys(one.priceSpecification).every((k) => k === 'unitText')));
  if (simpleOffer)
    Object.assign(flat, { price: one.price, priceCurrency: one.priceCurrency, ...set('unitText', one.priceSpecification?.unitText) });
  else if (offers !== undefined) keep.offers = offers;
  if (startDate !== undefined) typeof startDate === 'string' ? Object.assign(flat, { startDate }) : Object.assign(keep, { startDate });
  if (location !== undefined)
    plain(location, 'Place') && nameOf(location) ? Object.assign(flat, { location: nameOf(location) }) : Object.assign(keep, { location });
  if (datePublished !== undefined)
    typeof datePublished === 'string' ? Object.assign(flat, { datePublished }) : Object.assign(keep, { datePublished });
  if (author !== undefined)
    plain(author, 'Person') && nameOf(author) ? Object.assign(flat, { author: nameOf(author) }) : Object.assign(keep, { author });
  if (recipeYield !== undefined)
    typeof recipeYield === 'string' || typeof recipeYield === 'number'
      ? Object.assign(flat, { recipeYield })
      : Object.assign(keep, { recipeYield });
  if (jobLocation !== undefined)
    plain(jobLocation, 'Place') && nameOf(jobLocation)
      ? Object.assign(flat, { jobLocation: nameOf(jobLocation) })
      : Object.assign(keep, { jobLocation });
  for (const field of TEXT_FIELDS) {
    if (left[field] === undefined) continue;
    if (typeof left[field] === 'string') Object.assign(flat, { [field]: left[field] });
    else keep[field] = left[field];
    delete left[field];
  }
  return { flat, rest: { ...left, ...keep } };
}
