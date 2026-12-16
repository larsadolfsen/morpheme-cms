const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const text = (v) => (typeof v === 'string' ? v.trim() : '');
const nameOf = (v) => (isObject(v) ? text(v.name) : text(v));

/** @param {unknown} offers @param {string} locale */
const priceOf = (offers, locale) => {
  const offer = Array.isArray(offers) ? offers[0] : offers;
  if (!isObject(offer) || typeof offer.price !== 'number' || typeof offer.priceCurrency !== 'string') return '';
  const amount = new Intl.NumberFormat(locale, { style: 'currency', currency: offer.priceCurrency, minimumFractionDigits: 0 }).format(
    offer.price,
  );
  const unit = isObject(offer.priceSpecification) ? text(offer.priceSpecification.unitText) : '';
  return unit ? `${amount} ${unit}` : amount;
};

/** An ISO 8601 date or date and time, shown as written: its date, and its time when it has one. @param {unknown} value @param {string} locale */
const whenOf = (value, locale) => {
  const m = typeof value === 'string' ? value.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/) : null;
  if (!m) return '';
  const at = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)));
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'medium', ...(m[4] ? { timeStyle: 'short' } : {}) }).format(at);
};

const FACTS = {
  Product: (d, locale) => [priceOf(d.offers, locale)],
  Service: (d, locale) => [priceOf(d.offers, locale)],
  Event: (d, locale) => [whenOf(d.startDate, locale), nameOf(d.location), priceOf(d.offers, locale)],
  BlogPosting: (d, locale) => [whenOf(d.datePublished, locale), nameOf(d.author)],
  Review: (d) => [nameOf(d.author)],
};

/**
 * What an item's type adds to the base, as short texts for a display's secondary line (docs: develop/content-types.md, What a display shows).
 * @param {string | undefined} type @param {Record<string, any> | undefined} data @param {string} [locale]
 * @returns {string[]}
 */
export const factsOf = (type, data, locale = 'en') =>
  type && FACTS[type] && isObject(data) ? FACTS[type](data, locale).filter(Boolean) : [];
