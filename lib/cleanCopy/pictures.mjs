import { check, joined } from './bytes.mjs';
import { cleanObus } from './obus.mjs';
import { cleanUnits } from './units.mjs';

const CLEANERS = { avc: cleanUnits, hevc: cleanUnits, av1: cleanObus };

/** @typedef {{ name: string, lengthSize?: number }} Codec */
/** @typedef {{ places: [number, number][], codec: Codec | null }} Part a picture, or some sound, which has no codec here, and where it is in the file */

/** Empties what is written between the pictures, in place. A picture that is used more than once is cleaned once. @param {Uint8Array} bytes @param {Part[]} parts */
export function cleanPictures(bytes, parts) {
  const done = new Set();
  let left = bytes.length * 2;
  for (const { places, codec } of parts) {
    const cleaner = codec && CLEANERS[codec.name];
    const key = cleaner && `${codec.name} ${codec.lengthSize} ${places}`;
    if (!cleaner || done.has(key)) continue;
    done.add(key);
    left -= places.reduce((length, [start, end]) => length + end - start, 0);
    check(left >= 0);
    const pieces = places.map(([start, end]) => bytes.subarray(start, end));
    const picture = pieces.length === 1 ? pieces[0] : joined(pieces);
    cleaner(picture, codec);
    if (pieces.length === 1) continue;
    let at = 0;
    for (const piece of pieces) piece.set(picture.subarray(at, (at += piece.length)));
  }
}
