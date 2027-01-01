import { add, check, joined, number, text, view } from './bytes.mjs';
import { cleanExif } from './exif.mjs';
import { cleanIcc } from './icc.mjs';

const ICC = 'ICC_PROFILE\0';
const PART = 0xffff - 2 - ICC.length - 2;
const isPicture = (marker) => (marker >= 0xc0 && marker <= 0xcf) || (marker >= 0xda && marker <= 0xdf);
const isAlone = (marker) => marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7);
const segment = (marker, content) => joined(['\xff', String.fromCharCode(marker), number(content.length + 2, 2), content]);

export function endOfScan(bytes, start) {
  for (let at = bytes.indexOf(0xff, start); at !== -1; at = bytes.indexOf(0xff, at + 1)) {
    const next = bytes[at + 1];
    if (next !== 0 && next !== 0xff && !isAlone(next)) return at;
  }
  return bytes.length;
}

function profileOf(parts) {
  const profile = cleanIcc(joined(parts.sort((a, b) => a[0] - b[0]).map((part) => part.subarray(2))));
  if (!profile) return [];
  const count = Math.ceil(profile.length / PART);
  return Array.from({ length: count }, (_, i) =>
    segment(0xe2, joined([ICC, new Uint8Array([i + 1, count]), profile.subarray(i * PART, (i + 1) * PART)])),
  );
}

/** @param {Uint8Array} bytes */
export function cleanJpeg(bytes) {
  const data = view(bytes);
  const picture = [];
  const profile = [];
  let jfif, exif;
  for (let at = 2; at < bytes.length;) {
    if (bytes[at] !== 0xff) {
      at++;
      continue;
    }
    const marker = bytes[at + 1];
    if (marker === 0xd9) break;
    if (marker === 0xff || isAlone(marker)) {
      at += marker === 0xff ? 1 : 2;
      continue;
    }
    const start = at + 4;
    let end = at + 2 + data.getUint16(at + 2);
    check(end >= start && end <= bytes.length);
    const content = bytes.subarray(start, end);
    if (marker === 0xda) end = endOfScan(bytes, end);
    if (isPicture(marker)) add(picture, bytes.subarray(at, end));
    else if (marker === 0xe0 && text(content, 0, 5) === 'JFIF\0') jfif ??= segment(0xe0, joined([content.subarray(0, 12), '\0\0']));
    else if (marker === 0xe1 && text(content, 0, 4) === 'Exif') exif ??= content.subarray(6);
    else if (marker === 0xe2 && text(content, 0, ICC.length) === ICC) add(profile, content.subarray(ICC.length));
    else if (marker === 0xee && text(content, 0, 5) === 'Adobe') add(picture, segment(0xee, content.subarray(0, 12)));
    at = end;
  }
  const upright = exif && cleanExif(exif);
  return joined([
    bytes.subarray(0, 2),
    jfif ?? '',
    upright ? segment(0xe1, joined(['Exif\0\0', upright])) : '',
    ...profileOf(profile),
    ...picture,
    '\xff\xd9',
  ]);
}
