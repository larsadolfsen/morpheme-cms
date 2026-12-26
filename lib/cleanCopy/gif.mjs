import { add, check, joined, text } from './bytes.mjs';

const LOOPS = ['NETSCAPE2.0', 'ANIMEXTS1.0'];
const colors = (flags) => (flags & 0x80 ? 3 * 2 ** ((flags & 7) + 1) : 0);

/** @param {Uint8Array} bytes */
export function cleanGif(bytes) {
  const blocksEnd = (start) => {
    let at = start;
    while (bytes[at]) at += bytes[at] + 1;
    check(at < bytes.length);
    return at + 1;
  };
  let at = 13 + colors(bytes[10]);
  const kept = [bytes.subarray(0, at)];
  let pictures = 0;
  while (bytes[at] === 0x2c || bytes[at] === 0x21) {
    const start = at;
    if (bytes[at] === 0x2c) {
      at = blocksEnd(at + 10 + colors(bytes[at + 9]) + 1);
      add(kept, bytes.subarray(start, at));
      pictures++;
      continue;
    }
    at = blocksEnd(at + 2);
    const kind = bytes[start + 1];
    if (kind === 0xf9) add(kept, bytes.subarray(start, at));
    if (kind === 0xff && LOOPS.includes(text(bytes, start + 3, 11)) && text(bytes, start + 14, 2) === '\x03\x01')
      add(kept, joined([bytes.subarray(start, start + 18), '\0']));
  }
  check(pictures);
  return joined([...kept, '\x3b']);
}
