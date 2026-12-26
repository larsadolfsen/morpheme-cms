import { check } from './bytes.mjs';

const FILLER = 3;
const WRITTEN_BY_THE_CAMERA = [4, 5];

function unescaped(bytes) {
  const plain = [];
  let zeros = 0;
  for (const byte of bytes) {
    if (zeros >= 2 && byte === 3) {
      zeros = 0;
      continue;
    }
    zeros = byte === 0 ? zeros + 1 : 0;
    plain.push(byte);
  }
  return plain;
}

function kindsOf(message) {
  const bytes = unescaped(message);
  const kinds = [];
  let at = 0;
  const numberAt = () => {
    let value = 0;
    while (bytes[at] === 0xff) value += bytes[at++];
    return value + bytes[at++];
  };
  while (at < bytes.length - 1) {
    kinds.push(numberAt());
    at += numberAt();
  }
  return kinds;
}

function fill(message) {
  let at = 0;
  let room = message.length - 2;
  check(room >= 1);
  message.fill(0xff);
  message[message.length - 1] = 0x80;
  if (room % 256 === 0) {
    message.set([FILLER, 0]);
    at = 2;
    room -= 2;
  }
  message[at] = FILLER;
  message[at + 1 + Math.floor((room - 1) / 256)] = (room - 1) % 256;
}

/**
 * Empties, in place, what a camera or a program wrote for itself between the pictures of an H.264 or H.265 video, like the position of
 * each picture.
 * @param {Uint8Array} sample @param {{ lengthSize: number, hevc: boolean }} codec
 */
export function cleanSample(sample, { lengthSize, hevc }) {
  for (let at = 0; at + lengthSize < sample.length;) {
    let length = 0;
    for (let i = 0; i < lengthSize; i++) length = length * 256 + sample[at + i];
    const start = at + lengthSize;
    check(start + length <= sample.length);
    cleanUnit(sample.subarray(start, start + length), hevc);
    at = start + length;
  }
}

/** @param {Uint8Array} unit @param {boolean} hevc */
export function cleanUnit(unit, hevc) {
  const isMessage = hevc ? [39, 40].includes((unit[0] >> 1) & 0x3f) : (unit[0] & 0x1f) === 6;
  const message = unit.subarray(hevc ? 2 : 1);
  if (isMessage && kindsOf(message).some((kind) => WRITTEN_BY_THE_CAMERA.includes(kind))) fill(message);
}
