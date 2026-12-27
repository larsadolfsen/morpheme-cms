import { add, check, text, view } from './bytes.mjs';

/** @typedef {{ name: string, start: number, content: number, end: number }} Box where a box starts, where its content starts, and where it ends */

function boxAt(bytes, start, to) {
  check(start + 8 <= to);
  const data = view(bytes);
  const short = data.getUint32(start);
  const length = short === 1 ? Number(data.getBigUint64(start + 8)) : short || to - start;
  const content = start + (short === 1 ? 16 : 8);
  check(content <= start + length && start + length <= to);
  return { name: text(bytes, start + 4, 4), start, content, end: start + length };
}

/** The boxes between two places in an MP4, MOV or AVIF file. A few zeros may close a list. @param {Uint8Array} bytes @param {number} from @param {number} to @returns {Box[]} */
export function boxesIn(bytes, from, to) {
  const boxes = [];
  for (let start = from; start < to; start = boxes[boxes.length - 1].end) {
    if (to - start < 8 && bytes.subarray(start, to).every((byte) => byte === 0)) break;
    add(boxes, boxAt(bytes, start, to));
  }
  return boxes;
}

/** The boxes of a whole file, up to the first place that holds no box. @param {Uint8Array} bytes @returns {Box[]} */
export function boxesOf(bytes) {
  const boxes = [];
  for (let at = 0; at < bytes.length; at = boxes[boxes.length - 1].end) {
    let box;
    try {
      box = boxAt(bytes, at, bytes.length);
    } catch {
      break;
    }
    add(boxes, box);
  }
  return boxes;
}

/** Empties a box in place, so every other box stays where it is. @param {Uint8Array} bytes @param {Box} box */
export function empty(bytes, { start, content, end }) {
  bytes.set([0x66, 0x72, 0x65, 0x65], start + 4);
  bytes.fill(0, content, end);
}

/** Empties what the kept ranges don't hold of each area, in place. @param {Uint8Array} bytes @param {[number, number][]} areas in order @param {[number, number][]} kept */
export function emptyOutside(bytes, areas, kept) {
  const ranges = kept.toSorted((a, b) => a[0] - b[0]);
  let next = 0;
  let keptTo = 0;
  for (const [from, to] of areas) {
    let at = Math.max(from, Math.min(to, keptTo));
    for (; next < ranges.length && ranges[next][0] < to; next++) {
      const [start, end] = ranges[next];
      if (start > at) bytes.fill(0, at, start);
      keptTo = Math.max(keptTo, end);
      at = Math.max(at, Math.min(to, end));
    }
    bytes.fill(0, at, to);
  }
}
