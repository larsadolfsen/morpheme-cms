/** @param {Uint8Array} bytes @param {number} at @param {number} length */
export const text = (bytes, at, length) => String.fromCharCode(...bytes.subarray(at, at + length));

/** @param {Uint8Array} bytes */
export const view = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** @param {string} value */
export const bytesOf = (value) => Uint8Array.from(value, (letter) => letter.charCodeAt(0));

/** @param {(Uint8Array | string)[]} parts @returns {Uint8Array} */
export function joined(parts) {
  const all = parts.map((part) => (typeof part === 'string' ? bytesOf(part) : part));
  const whole = new Uint8Array(all.reduce((length, part) => length + part.length, 0));
  let at = 0;
  for (const part of all) {
    whole.set(part, at);
    at += part.length;
  }
  return whole;
}

/** @param {number} value @param {2 | 4} length @param {boolean} [little] */
export function number(value, length, little = false) {
  const bytes = new Uint8Array(length);
  if (length === 2) view(bytes).setUint16(0, value, little);
  else view(bytes).setUint32(0, value, little);
  return bytes;
}

/** @param {unknown} readable */
export function check(readable) {
  if (!readable) throw new Error('The file can’t be read');
}

const PARTS_MAX = 200_000;

/** Adds one part of a file to a list. A file with too many parts is refused. @template T @param {T[]} parts @param {T} part */
export function add(parts, part) {
  check(parts.length < PARTS_MAX);
  parts.push(part);
}
