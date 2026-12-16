const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** @param {Record<string, any>} d @param {string} locale */
const amountOf = ({ price, priceCurrency }, locale) => {
  const amount = Number(price);
  if (price === undefined || price === '' || !Number.isFinite(amount) || typeof priceCurrency !== 'string' || !priceCurrency) return '';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: priceCurrency, minimumFractionDigits: 0 }).format(amount);
};

/** @param {Record<string, any>} d @param {string} locale */
const priceOf = (d, locale) => {
  const shown = amountOf(d, locale);
  const unit = text(d.unitText);
  return shown && unit ? `${shown} ${unit}` : shown;
};

/** An ISO 8601 date or date and time, shown as written: its date, and its time when it has one. @param {unknown} value @param {string} locale */
const whenOf = (value, locale) => {
  const m = typeof value === 'string' ? value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/) : null;
  if (!m) return '';
  const at = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)));
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'medium', ...(m[4] ? { timeStyle: 'short' } : {}) }).format(at);
};

const FACTS = {
  Product: (d, locale) => [priceOf(d, locale)],
  Service: (d, locale) => [priceOf(d, locale)],
  Event: (d, locale) => [whenOf(d.startDate, locale), text(d.location), priceOf(d, locale)],
  BlogPosting: (d, locale) => [whenOf(d.datePublished, locale), text(d.author)],
  Review: (d) => [text(d.author)],
};

/**
 * What an item's type adds to the base, as short texts for a display's secondary line, from the entry's flat fields (`price`, `priceCurrency`, `unitText`, `startDate`, `location`, `datePublished`, `author`) (docs: develop/content-types.md, What a display shows).
 * @param {string | undefined} type @param {Record<string, any> | undefined} data the entry @param {string} [locale]
 * @returns {string[]}
 */
export const factsOf = (type, data, locale = 'en') =>
  type && FACTS[type] && isObject(data) ? FACTS[type](data, locale).filter(Boolean) : [];

const COLUMNS = {
  Product: ['price', 'unitText'],
  Service: ['price', 'unitText'],
  Event: ['startDate', 'location', 'price', 'unitText'],
  BlogPosting: ['datePublished', 'author'],
  Review: ['author'],
};

const CELLS = {
  startDate: (d, locale) => whenOf(d.startDate, locale),
  datePublished: (d, locale) => whenOf(d.datePublished, locale),
  location: (d) => text(d.location),
  author: (d) => text(d.author),
  price: amountOf,
  unitText: (d) => text(d.unitText),
};

/**
 * The columns a table adds for the types of its entries: one per field some entry's type adds and that has a value, in a fixed order, each with one cell per entry (docs: develop/content-types.md, What a display shows).
 * @param {unknown} typed per entry, its `@type` and flat fields
 * @param {string} [locale]
 * @returns {{ field: string, cells: string[] }[]}
 */
export const factColumns = (typed, locale = 'en') => {
  if (!Array.isArray(typed)) return [];
  return Object.keys(CELLS)
    .map((field) => ({
      field,
      cells: typed.map((e) => (isObject(e) && COLUMNS[e.type]?.includes(field) && isObject(e.flat) ? CELLS[field](e.flat, locale) : '')),
    }))
    .filter(({ cells }) => cells.some(Boolean));
};
