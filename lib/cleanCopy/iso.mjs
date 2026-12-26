import { cleanItems } from './avif.mjs';
import { boxesOf, empty, emptyOutside } from './boxes.mjs';
import { check, text } from './bytes.mjs';
import { cleanPictures } from './pictures.mjs';
import { cleanFragment, cleanMovie } from './tracks.mjs';

const KEPT = ['ftyp', 'styp', 'sidx', 'mdat'];

/** An AVIF picture, or an MP4 or MOV video. Everything stays where it is, because the file says where its parts are. @param {Uint8Array} original */
export function cleanIso(original) {
  const end = boxesOf(original).at(-1)?.end;
  const bytes = original.slice(0, end);
  const boxes = boxesOf(bytes);
  const movie = boxes.find(({ name }) => name === 'moov');
  const items = /^avi[fs]$/.test(text(bytes, 8, 4)) && boxes.find(({ name }) => name === 'meta');
  const parts = items ? cleanItems(bytes, items) : [];
  const tracks = movie ? cleanMovie(bytes, movie, parts) : new Map();
  check(items || tracks.size);
  for (const box of boxes) {
    if (box.name === 'moof') cleanFragment(bytes, box, tracks, parts);
    else if (box !== movie && box !== items && !KEPT.includes(box.name)) empty(bytes, box);
  }
  const kept = parts.flatMap(({ places }) => places);
  check(kept.every(([start, end]) => 0 <= start && start <= end && end <= bytes.length));
  const media = boxes.filter(({ name }) => name === 'mdat').map((box) => /** @type {[number, number]} */ ([box.content, box.end]));
  emptyOutside(bytes, media, kept);
  cleanPictures(bytes, parts);
  return bytes;
}
