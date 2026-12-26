import { cleanItems } from './avif.mjs';
import { boxesIn, empty, emptyOutside } from './boxes.mjs';
import { check, text } from './bytes.mjs';
import { cleanFragment, cleanMovie, cleanPictures } from './tracks.mjs';

const KEPT = ['ftyp', 'styp', 'sidx', 'mdat'];

/** An AVIF picture, or an MP4 or MOV video. Everything stays where it is, because the file says where its parts are. @param {Uint8Array} original */
export function cleanIso(original) {
  const bytes = original.slice();
  const boxes = boxesIn(bytes, 0, bytes.length);
  const movie = boxes.find(({ name }) => name === 'moov');
  const items = /^avi[fs]$/.test(text(bytes, 8, 4)) && boxes.find(({ name }) => name === 'meta');
  const tracks = movie ? cleanMovie(bytes, movie) : new Map();
  const kept = items ? cleanItems(bytes, items) : [];
  check(items || [...tracks.values()].some(({ kind }) => kind === 'vide'));
  for (const box of boxes) {
    if (box.name === 'moof') cleanFragment(bytes, box, tracks);
    else if (box !== movie && box !== items && !KEPT.includes(box.name)) empty(bytes, box);
  }
  for (const { ranges } of tracks.values()) for (const range of ranges) kept.push(range);
  check(kept.every(([start, end]) => start <= end && start <= bytes.length && (end === Infinity || end <= bytes.length)));
  for (const { content, end } of boxes.filter(({ name }) => name === 'mdat')) emptyOutside(bytes, content, end, kept);
  cleanPictures(bytes, tracks);
  return bytes;
}
