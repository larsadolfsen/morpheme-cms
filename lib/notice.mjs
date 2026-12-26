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

const DAY = 86_400_000;

/** The moment of a time in a time zone, "2026-11-01T08:00", or null when it isn't a time. A time the clocks skip moves forward,
 * and of a time they repeat it's the first.
 * @param {string} local @param {string} zone @returns {string | null} */
export function momentOf(local, zone) {
  const wall = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) ? Date.parse(`${local}Z`) : NaN;
  if (Number.isNaN(wall)) return null;
  const [before, after] = [wall - DAY, wall + DAY].map((near) => wall - offset(zone, near));
  const isAfter = before + offset(zone, before) !== wall && after + offset(zone, after) === wall;
  return new Date(isAfter ? after : before).toISOString();
}

/** The time a moment has in a time zone, as `momentOf` reads it. @param {string} moment @param {string} zone */
export function localTime(moment, zone) {
  const at = Date.parse(moment);
  return new Date(at + offset(zone, at)).toISOString().slice(0, 16);
}

/** A moment in milliseconds, or null when the text isn't one: "2026-11-01T07:00:00Z", always in UTC. @param {unknown} moment */
export function timeOfMoment(moment) {
  const at = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(String(moment)) ? Date.parse(String(moment)) : NaN;
  return Number.isNaN(at) ? null : at;
}

/** @param {unknown} moment */
export function isOver(moment, now = Date.now()) {
  const at = timeOfMoment(moment);
  return at !== null && now >= at;
}
