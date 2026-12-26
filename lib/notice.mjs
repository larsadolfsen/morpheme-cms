/** @param {string} zone @param {number} at */
function offset(zone, at) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(at);
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(at / 60_000) * 60_000;
}

/** The moment of a time in a time zone, "2026-11-01T08:00", or null when it isn't a time.
 * @param {string} local @param {string} zone @returns {string | null} */
export function momentOf(local, zone) {
  const wall = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) ? Date.parse(`${local}Z`) : NaN;
  return Number.isNaN(wall) ? null : new Date(wall - offset(zone, wall - offset(zone, wall))).toISOString();
}

/** The time a moment has in a time zone, as `momentOf` reads it. @param {string} moment @param {string} zone */
export function localTime(moment, zone) {
  const at = Date.parse(moment);
  return new Date(at + offset(zone, at)).toISOString().slice(0, 16);
}

/** @param {unknown} moment */
export const isOver = (moment, now = Date.now()) => now >= Date.parse(String(moment ?? ''));
