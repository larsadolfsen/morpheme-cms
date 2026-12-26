import { check, text, view } from './bytes.mjs';

/** @typedef {{ name: string, start: number, content: number, end: number }} Box where a box starts, where its content starts, and where it ends */

/** The boxes between two places in an MP4, MOV or AVIF file. A few zeros may close a list. @param {Uint8Array} bytes @param {number} from @param {number} to @returns {Box[]} */
export function boxesIn(bytes, from, to) {
  const data = view(bytes);
  const boxes = [];
  for (let start = from; start < to;) {
    if (to - start < 8 && bytes.subarray(start, to).every((byte) => byte === 0)) break;
    check(start + 8 <= to);
    const short = data.getUint32(start);
    const length = short === 1 ? Number(data.getBigUint64(start + 8)) : short || to - start;
    const content = start + (short === 1 ? 16 : 8);
    check(content <= start + length && start + length <= to);
    boxes.push({ name: text(bytes, start + 4, 4), start, content, end: start + length });
    start += length;
  }
  return boxes;
}

/** Empties a box in place, so every other box stays where it is. @param {Uint8Array} bytes @param {Box} box */
export function empty(bytes, { start, content, end }) {
  bytes.set([0x66, 0x72, 0x65, 0x65], start + 4);
  bytes.fill(0, content, end);
}

/** Empties what lies between two places outside the kept ranges. @param {Uint8Array} bytes @param {number} from @param {number} to @param {[number, number][]} kept */
export function emptyOutside(bytes, from, to, kept) {
  let at = from;
  for (const [start, end] of kept.filter((range) => range[1] > from && range[0] < to).sort((a, b) => a[0] - b[0])) {
    if (start > at) bytes.fill(0, at, start);
    at = Math.max(at, end);
  }
  if (at < to) bytes.fill(0, at, to);
}
