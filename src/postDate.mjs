/** A post's date as the site reads it: in UTC, unless the date names its own time zone.
 * @param {string} date @returns {Date} */
export function inUtc(date) {
  const at = new Date(date);
  const isFixed = /^\d{4}-\d\d-\d\d$|(Z|[+-]\d\d:?\d\d)$/.test(date);
  return isFixed ? at : new Date(at.getTime() - at.getTimezoneOffset() * 60_000);
}
