const ZONE = 'Europe/Copenhagen';
const parts = new Intl.DateTimeFormat('en-US', {
  timeZone: ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

function offset(at) {
  const p = Object.fromEntries(parts.formatToParts(at).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - at;
}

export function untilTime(local) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local ?? '');
  if (!m) return null;
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return wall - offset(wall - offset(wall));
}

/** The site's local time of a moment, as `untilTime` reads it: "2026-11-01T08:00". @param {string | number} at */
export function localTime(at) {
  const time = new Date(at).getTime();
  return new Date(time + offset(time)).toISOString().slice(0, 16);
}

export const isOver = (local, now = Date.now()) => {
  const at = untilTime(local);
  return at !== null && now >= at;
};
