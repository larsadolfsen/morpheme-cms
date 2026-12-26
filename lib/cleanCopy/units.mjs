import { check } from './bytes.mjs';

const UNITS = {
  avc: { header: 1, filler: 12, messages: [6], kept: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 19, 20, 21] },
  hevc: {
    header: 2,
    filler: 38,
    messages: [39, 40],
    kept: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 16, 17, 18, 19, 20, 21, 32, 33, 34, 35, 36, 37, 62, 63],
  },
};
const MESSAGES = [0, 6, 45, 137, 144, 147, 165];
const UNKNOWN_MESSAGE = 0xfe;

function cleanMessages(bytes) {
  const plain = new Uint32Array(bytes.length);
  const escaped = new Uint8Array(bytes.length + 1);
  let count = 0;
  for (let i = 0, zeros = 0; i < bytes.length; i++) {
    if (zeros >= 2 && bytes[i] === 3) {
      for (const at of [i - 2, i - 1, i + 1]) escaped[at] = 1;
      zeros = 0;
      continue;
    }
    zeros = bytes[i] === 0 ? zeros + 1 : 0;
    plain[count++] = i;
  }
  const last = count - 1;
  let at = 0;
  const numberAt = () => {
    let value = 0;
    while (at < last && bytes[plain[at]] === 0xff) value += bytes[plain[at++]];
    return value + (at < last ? bytes[plain[at++]] : 0);
  };
  while (at < last) {
    const name = plain[at];
    const kind = numberAt();
    const end = numberAt() + at;
    if (!MESSAGES.includes(kind)) {
      if (kind < 0xff) bytes[name] = escaped[name] ? 3 : UNKNOWN_MESSAGE;
      for (; at < Math.min(end, last); at++) if (!escaped[plain[at]]) bytes[plain[at]] = 0xff;
    }
    at = end;
  }
}

/**
 * Cleans one unit of an H.264 or H.265 video in place: its pictures and what a player needs to show them stay, and the rest, like the
 * position or the time of each picture, is emptied.
 * @param {Uint8Array} unit @param {'avc' | 'hevc'} codec
 */
export function cleanUnit(unit, codec) {
  const { header, filler, messages, kept } = UNITS[codec];
  const hevc = codec === 'hevc';
  const kind = hevc ? (unit[0] >> 1) & 0x3f : unit[0] & 0x1f;
  if (messages.includes(kind)) cleanMessages(unit.subarray(header));
  else if (!kept.includes(kind) && unit.length > header) {
    unit[0] = hevc ? (unit[0] & 0x81) | (filler << 1) : filler;
    unit.fill(0xff, header);
    unit[unit.length - 1] = 0x80;
  }
}

/** Cleans every unit of a sample in place. @param {Uint8Array} sample @param {import('./pictures.mjs').Codec} codec */
export function cleanUnits(sample, { name, lengthSize }) {
  for (let at = 0; at + lengthSize < sample.length;) {
    let length = 0;
    for (let i = 0; i < lengthSize; i++) length = length * 256 + sample[at + i];
    const start = at + lengthSize;
    check(start + length <= sample.length);
    cleanUnit(sample.subarray(start, start + length), name);
    at = start + length;
  }
}
