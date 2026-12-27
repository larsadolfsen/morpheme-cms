import { add, check, joined, number, text, view } from './bytes.mjs';
import { cleanExif } from './exif.mjs';
import { cleanIcc } from './icc.mjs';

const FRAME = ['ALPH', 'VP8 ', 'VP8L'];
const ICC = 0x20;
const EXIF = 0x08;
const XMP = 0x04;

const chunk = (name, content) => joined([name, number(content.length, 4, true), content, content.length % 2 ? '\0' : '']);

/** The parts of a WebP file, from its first one. @param {Uint8Array} bytes */
export function chunksIn(bytes) {
  const data = view(bytes);
  const chunks = [];
  for (let at = 0; at + 8 <= bytes.length;) {
    const length = data.getUint32(at + 4, true);
    check(at + 8 + length <= bytes.length);
    add(chunks, { name: text(bytes, at, 4), content: bytes.subarray(at + 8, at + 8 + length) });
    at += 8 + length + (length % 2);
  }
  return chunks;
}

const frames = (bytes) => chunksIn(bytes).flatMap(({ name, content }) => (FRAME.includes(name) ? chunk(name, content) : []));

/** @param {Uint8Array} bytes */
export function cleanWebp(bytes) {
  const end = 8 + view(bytes).getUint32(4, true);
  check(end <= bytes.length);
  const chunks = chunksIn(bytes.subarray(12, end));
  const contentOf = (wanted) => chunks.find(({ name }) => name === wanted)?.content;
  const icc = contentOf('ICCP');
  const profile = icc && cleanIcc(icc);
  const exif = contentOf('EXIF');
  const upright = exif && cleanExif(text(exif, 0, 4) === 'Exif' ? exif.subarray(6) : exif);
  const kept = chunks.flatMap(({ name, content }) => {
    if (FRAME.includes(name) || name === 'ANIM') return chunk(name, content);
    if (name === 'ICCP') return profile && content === icc ? chunk(name, profile) : [];
    if (name === 'ANMF') return chunk(name, joined([content.subarray(0, 16), ...frames(content.subarray(16))]));
    if (name !== 'VP8X') return [];
    const flags = (content[0] & ~(ICC | EXIF | XMP)) | (profile ? ICC : 0) | (upright ? EXIF : 0);
    return chunk(name, joined([new Uint8Array([flags]), content.subarray(1)]));
  });
  if (upright) kept.push(chunk('EXIF', upright));
  const body = joined(['WEBP', ...kept]);
  return joined(['RIFF', number(body.length, 4, true), body]);
}
