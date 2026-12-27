import { check } from './bytes.mjs';

const KEPT = [1, 2, 3, 4, 6, 7];
const METADATA = 5;
const KEPT_METADATA = [1, 2, 3];
const PADDING = 15;

/** Cleans AV1 pictures in place: what a player needs to show them stays, and the rest is emptied. @param {Uint8Array} bytes */
export function cleanObus(bytes) {
  for (let at = 0; at < bytes.length;) {
    const kind = (bytes[at] >> 3) & 15;
    let start = at + 1 + ((bytes[at] >> 2) & 1);
    let end = bytes.length;
    if (bytes[at] & 2) {
      let size = 0;
      for (let i = 0, more = true; more; i++, start++) {
        check(i < 8 && start < bytes.length);
        size += (bytes[start] & 0x7f) * 2 ** (7 * i);
        more = bytes[start] > 0x7f;
      }
      end = start + size;
    }
    check(end <= bytes.length);
    if (!(kind === METADATA ? KEPT_METADATA.includes(bytes[start]) : KEPT.includes(kind)) && end > start) {
      bytes[at] = (bytes[at] & 0x87) | (PADDING << 3);
      bytes.fill(0, start, end);
      bytes[end - 1] = 0x80;
    }
    at = end;
  }
}
