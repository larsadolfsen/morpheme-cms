export class Unsupported extends Error {}

const PART = '(0|[1-9]\\d*|[xX*])';
const PARTIAL = new RegExp(`^v?${PART}(?:\\.${PART}(?:\\.${PART})?)?$`);
const VERSION = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

const wild = (p) => p === undefined || /^[xX*]$/.test(p);

function parse(version) {
  const m = VERSION.exec(version);
  if (!m) throw new Unsupported(`version ${version}`);
  return m.slice(1, 4).map(Number);
}

function compare(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  return 0;
}

function partial(text) {
  const m = PARTIAL.exec(text);
  if (!m) throw new Unsupported(`range ${text}`);
  const parts = [];
  for (const p of m.slice(1, 4)) {
    if (wild(p)) break;
    parts.push(Number(p));
  }
  return parts;
}

const pad = (parts) => [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
function above(parts) {
  if (parts.length === 0) return null;
  if (parts.length === 1) return [parts[0] + 1, 0, 0];
  if (parts.length === 2) return [parts[0], parts[1] + 1, 0];
  return null;
}

function bounds(token) {
  const op = /^(>=|<=|>|<|=|\^|~)?(.*)$/.exec(token);
  const [, sign = '', rest] = op;
  const parts = partial(rest);
  const full = pad(parts);
  const next = above(parts);
  switch (sign) {
    case '':
    case '=':
      if (parts.length === 3) return [full, true, full, true];
      return [parts.length ? full : null, true, next, false];
    case '>=':
      return [parts.length ? full : null, true, null, false];
    case '>':
      if (!parts.length) throw new Unsupported(`range ${token}`);
      return parts.length === 3 ? [full, false, null, false] : [next, true, null, false];
    case '<':
      if (!parts.length) throw new Unsupported(`range ${token}`);
      return [null, true, full, false];
    case '<=':
      if (!parts.length) return [null, true, null, false];
      return parts.length === 3 ? [null, true, full, true] : [null, true, next, false];
    case '~':
      if (!parts.length) return [null, true, null, false];
      return [full, true, parts.length === 1 ? [parts[0] + 1, 0, 0] : [parts[0], parts[1] + 1, 0], false];
    case '^': {
      if (!parts.length) return [null, true, null, false];
      const [a, b, c] = full;
      if (a > 0 || parts.length === 1) return [full, true, [a + 1, 0, 0], false];
      if (b > 0 || parts.length === 2) return [full, true, [0, b + 1, 0], false];
      return [full, true, [0, 0, c + 1], false];
    }
  }
  throw new Unsupported(`range ${token}`);
}

function within(v, [low, lowIn, high, highIn]) {
  if (low && (lowIn ? compare(v, low) < 0 : compare(v, low) <= 0)) return false;
  if (high && (highIn ? compare(v, high) > 0 : compare(v, high) >= 0)) return false;
  return true;
}

function eachBounds(set, holds) {
  const text = set.trim().replace(/(>=|<=|>|<|=|\^|~)\s+/g, '$1');
  if (text === '' || text === '*') return true;
  const hyphen = /^(\S+)\s+-\s+(\S+)$/.exec(text);
  if (!hyphen) return text.split(/\s+/).every((token) => holds(bounds(token)));
  const [from, to] = [partial(hyphen[1]), partial(hyphen[2])];
  return holds([pad(from), true, to.length === 3 ? pad(to) : above(to), to.length === 3]);
}

export function satisfies(version, range) {
  const v = parse(version);
  return range.split('||').some((set) => eachBounds(set, (limits) => within(v, limits)));
}

/** Whether a text is a semver range, also one that names prereleases or builds. @param {string} range */
export function isRange(range) {
  try {
    return range
      .replace(/(\d)[-+][0-9A-Za-z.+-]+/g, '$1')
      .split('||')
      .every((set) => eachBounds(set, () => true));
  } catch {
    return false;
  }
}
