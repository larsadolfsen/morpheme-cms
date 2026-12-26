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

/** An ISO 8601 duration of weeks, days, hours and minutes, as short localized units. @param {unknown} value @param {string} locale */
const durationOf = (value, locale) => {
  const m = typeof value === 'string' ? value.match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/) : null;
  if (!m) return '';
  return ['week', 'day', 'hour', 'minute']
    .flatMap((unit, i) =>
      Number(m[i + 1] ?? 0) ? [new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' }).format(Number(m[i + 1]))] : [],
    )
    .join(' ');
};

/** A postal address as one line: text as written, or a `PostalAddress` as its street, postal code and place. @param {unknown} value */
const addressOf = (value) => {
  if (!isObject(value)) return text(value);
  const place = [text(value.postalCode), text(value.addressLocality)].filter(Boolean).join(' ');
  return [text(value.streetAddress), place].filter(Boolean).join(', ');
};

/** A place as its name, or the place of its address. @param {unknown} value */
const placeOf = (value) => (isObject(value) ? text(value.name) || text(value.address?.addressLocality) : text(value));

/** A quantity stored as text or as a number. @param {unknown} value */
const quantityOf = (value) => (typeof value === 'number' ? String(value) : text(value));

/** A Google employment type like `FULL_TIME` as words; other text as written. @param {unknown} value */
const employmentOf = (value) => {
  const raw = text(value);
  return /^[A-Z]+(_[A-Z]+)*$/.test(raw) ? raw.charAt(0) + raw.slice(1).toLowerCase().replaceAll('_', ' ') : raw;
};

const post = (d, locale) => [whenOf(d.datePublished, locale), text(d.author)];

const FACTS = {
  Product: (d, locale) => [priceOf(d, locale)],
  Service: (d, locale) => [priceOf(d, locale)],
  Event: (d, locale) => [whenOf(d.startDate, locale), text(d.location), priceOf(d, locale)],
  BlogPosting: post,
  Article: post,
  NewsArticle: post,
  Review: (d) => [text(d.author)],
  Recipe: (d, locale) => [durationOf(d.totalTime, locale), quantityOf(d.recipeYield)],
  Person: (d) => [text(d.jobTitle)],
  JobPosting: (d, locale) => [placeOf(d.jobLocation), employmentOf(d.employmentType), whenOf(d.datePosted, locale)],
  LocalBusiness: (d) => [addressOf(d.address), text(d.telephone)],
};

/**
 * What an item's type adds to the base, as short texts for a display's secondary line, from the entry's flat fields and its `itemData` (`price`, `priceCurrency`, `unitText`, `startDate`, `location`, `datePublished`, `author`, `totalTime`, `recipeYield`, `jobTitle`, `jobLocation`, `employmentType`, `datePosted`, `address`, `telephone`) (docs: data/entries-and-item-types.md, What a display shows).
 * @param {string | undefined} type @param {Record<string, any> | undefined} data the entry @param {string} [locale]
 * @returns {string[]}
 */
export const factsOf = (type, data, locale = 'en') =>
  type && FACTS[type] && isObject(data) ? FACTS[type]({ ...data.itemData, ...data }, locale).filter(Boolean) : [];

const COLUMNS = {
  Product: ['price', 'unitText'],
  Service: ['price', 'unitText'],
  Event: ['startDate', 'location', 'price', 'unitText'],
  BlogPosting: ['datePublished', 'author'],
  Article: ['datePublished', 'author'],
  NewsArticle: ['datePublished', 'author'],
  Review: ['author'],
  Recipe: ['totalTime', 'recipeYield'],
  Person: ['jobTitle'],
  JobPosting: ['jobLocation', 'employmentType', 'datePosted'],
  LocalBusiness: ['address', 'telephone'],
};

const CELLS = {
  startDate: (d, locale) => whenOf(d.startDate, locale),
  datePublished: (d, locale) => whenOf(d.datePublished, locale),
  location: (d) => text(d.location),
  author: (d) => text(d.author),
  price: amountOf,
  unitText: (d) => text(d.unitText),
  totalTime: (d, locale) => durationOf(d.totalTime, locale),
  recipeYield: (d) => quantityOf(d.recipeYield),
  jobTitle: (d) => text(d.jobTitle),
  jobLocation: (d) => placeOf(d.jobLocation),
  employmentType: (d) => employmentOf(d.employmentType),
  datePosted: (d, locale) => whenOf(d.datePosted, locale),
  address: (d) => addressOf(d.address),
  telephone: (d) => text(d.telephone),
};

/**
 * The columns a table adds for the types of its entries: one per field some entry's type adds and that has a value, in a fixed order, each with one cell per entry (docs: data/entries-and-item-types.md, What a display shows).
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
