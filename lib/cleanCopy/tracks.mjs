import { cleanColors } from './avif.mjs';
import { boxesIn, empty } from './boxes.mjs';
import { check, text, view } from './bytes.mjs';
import { cleanObus } from './obus.mjs';
import { cleanUnit, cleanUnits } from './units.mjs';

const words = (names) => names.split(' ');
const TRACKS = words('vide soun pict auxv');
const IN_TRACK = words('tkhd edts mdia tapt tref');
const IN_MEDIA = words('mdhd hdlr minf');
const IN_INFO = words('vmhd smhd hdlr dinf stbl');
const TABLES = words('stsd stts ctts cslg stss stps stsz stz2 stsc stco co64 sdtp sbgp sgpd');
const VIDEO = words('avcC hvcC av1C vpcC esds colr pasp clap fiel gama btrt mdcv clli SmDm CoLL dvcC dvvC dvwC amve auxi ccst');
const AUDIO = words('esds alac dac3 dec3 dac4 dOps dfLa chan chnl srat btrt pcmC wave frma mp4a enda \0\0\0\0');

const CODECS = { avcC: 'avc', hvcC: 'hevc', av1C: 'av1', vpcC: 'vp' };
const VIDEO_FORMATS = words('avc1 avc3 hvc1 hev1 dvh1 dvhe av01 vp08 vp09');
const PICTURES_MAX = 200_000;

/** @typedef {{ name: string, lengthSize: number }} Codec */
/** @typedef {{ codec: Codec | null, defaultSize: number, ranges: [number, number][] }} Track the sound of a track without a codec isn't read */

const inside = (bytes, box, skip = 0) => boxesIn(bytes, box.content + skip, box.end);
const child = (bytes, box, name) => inside(bytes, box).find((each) => each.name === name);

/** @param {Uint8Array} bytes @param {import('./boxes.mjs').Box[]} boxes @param {string[]} names @returns {import('./boxes.mjs').Box[]} the named boxes; the rest is emptied */
function keepOnly(bytes, boxes, names) {
  return boxes.filter((box) => names.includes(box.name) || empty(bytes, box));
}

const withoutTimes = (bytes, { content }) => bytes.fill(0, content + 4, content + (bytes[content] ? 20 : 12));

function cleanVideoEntry(bytes, entry) {
  bytes.fill(0, entry.content + 12, entry.content + 16);
  bytes.fill(0, entry.content + 42, entry.content + 74);
  check(VIDEO_FORMATS.includes(entry.name));
  let codec = null;
  for (const box of keepOnly(bytes, inside(bytes, entry, 78), VIDEO)) {
    if (box.name === 'colr') cleanColors(bytes, box);
    if (box.name in CODECS) codec = { name: CODECS[box.name], lengthSize: (bytes[box.content + (box.name === 'hvcC' ? 21 : 4)] & 3) + 1 };
    if (box.name === 'av1C') cleanObus(bytes.subarray(box.content + 4, box.end));
    if (box.name !== 'hvcC') continue;
    let at = box.content + 23;
    for (let lists = bytes[at - 1]; lists > 0; lists--) {
      let units = view(bytes).getUint16(at + 1);
      for (at += 3; units > 0; units--) {
        const end = at + 2 + view(bytes).getUint16(at);
        check(end <= box.end);
        cleanUnit(bytes.subarray(at + 2, end), 'hevc');
        at = end;
      }
    }
  }
  check(codec);
  return { codec, unit: 1 };
}

function cleanAudioEntry(bytes, entry, list) {
  const data = view(bytes);
  const { content } = entry;
  const version = bytes[list.content] === 0 ? data.getUint16(content + 8) : 0;
  bytes.fill(0, content + 12, content + 16);
  const cleanParts = (boxes) => {
    for (const box of keepOnly(bytes, boxes, AUDIO)) {
      if (box.name === 'wave') cleanParts(inside(bytes, box));
      if (box.name !== 'dfLa') continue;
      bytes[box.content + 4] |= 0x80;
      bytes.fill(0, box.content + 42, box.end);
    }
  };
  cleanParts(inside(bytes, entry, { 1: 44, 2: 64 }[version] ?? 28));
  if (version === 1) return { codec: null, unit: data.getUint32(content + 36) / (data.getUint32(content + 28) || 1) };
  if (version === 2) return { codec: null, unit: data.getUint32(content + 56) };
  const bits = ['ulaw', 'alaw'].includes(entry.name) ? 8 : data.getUint16(content + 18);
  return { codec: null, unit: data.getUint16(content + 16) * Math.ceil(bits / 8) };
}

function addPicture({ ranges }, start, size) {
  if (size) ranges.push([start, start + size]);
  check(ranges.length <= PICTURES_MAX);
}

function sampleRanges(bytes, tables, { codec, unit }) {
  const data = view(bytes);
  const table = (...names) => tables.find((box) => names.includes(box.name));
  const [sizes, chunks, places] = [table('stsz', 'stz2'), table('stsc'), table('stco', 'co64')];
  check(sizes && chunks && places);
  const count = data.getUint32(sizes.content + 8);
  const fixed = sizes.name === 'stsz' ? data.getUint32(sizes.content + 4) : 0;
  const bits = sizes.name === 'stz2' ? bytes[sizes.content + 7] : 32;
  const sizeOf = (i) => {
    if (fixed) return fixed === 1 ? unit : fixed;
    const at = sizes.content + 12 + (i * bits) / 8;
    if (bits === 4) return (bytes[Math.floor(at)] >> (i % 2 ? 0 : 4)) & 15;
    return bits === 8 ? bytes[at] : bits === 16 ? data.getUint16(at) : data.getUint32(at);
  };
  check(fixed || sizes.content + 12 + (count * bits) / 8 <= sizes.end);
  const ranges = [];
  let sample = 0;
  let row = 0;
  for (let i = 0; i < data.getUint32(places.content + 4); i++) {
    const wide = places.name === 'co64';
    let at = wide ? Number(data.getBigUint64(places.content + 8 + i * 8)) : data.getUint32(places.content + 8 + i * 4);
    const rowAt = (index) => chunks.content + 8 + index * 12;
    while (row + 1 < data.getUint32(chunks.content + 4) && data.getUint32(rowAt(row + 1)) <= i + 1) row++;
    const last = Math.min(count, sample + data.getUint32(rowAt(row) + 4));
    if (!codec) {
      const start = at;
      if (fixed) at += Math.ceil((last - sample) * sizeOf(0));
      else for (let i = sample; i < last; i++) at += sizeOf(i);
      ranges.push([start, at]);
      sample = last;
    }
    for (; sample < last; sample++) {
      addPicture({ ranges }, at, sizeOf(sample));
      at += sizeOf(sample);
    }
  }
  return ranges;
}

function cleanTrack(bytes, track) {
  const media = child(bytes, track, 'mdia');
  const handler = media && child(bytes, media, 'hdlr');
  const kind = handler && text(bytes, handler.content + 8, 4);
  const [header, info] = [child(bytes, track, 'tkhd'), media && child(bytes, media, 'minf')];
  if (!TRACKS.includes(kind)) {
    empty(bytes, track);
    return null;
  }
  check(header && info && child(bytes, info, 'stbl'));
  const id = view(bytes).getUint32(header.content + (bytes[header.content] ? 20 : 12));
  withoutTimes(bytes, header);
  for (const box of keepOnly(bytes, inside(bytes, track), IN_TRACK)) {
    if (box.name === 'edts') keepOnly(bytes, inside(bytes, box), ['elst']);
    if (box.name === 'tapt') keepOnly(bytes, inside(bytes, box), ['clef', 'prof', 'enof']);
    if (box.name === 'tref' && !keepOnly(bytes, inside(bytes, box), ['auxl']).length) empty(bytes, box);
  }
  for (const box of keepOnly(bytes, inside(bytes, media), IN_MEDIA)) if (box.name === 'mdhd') withoutTimes(bytes, box);
  bytes.fill(0, handler.content + 12, handler.end);

  let tables = [];
  for (const box of keepOnly(bytes, inside(bytes, info), IN_INFO)) {
    if (box.name === 'hdlr') bytes.fill(0, box.content + 12, box.end);
    if (box.name === 'stbl') tables = keepOnly(bytes, inside(bytes, box), TABLES);
    if (box.name !== 'dinf') continue;
    for (const list of keepOnly(bytes, inside(bytes, box), ['dref']))
      for (const place of inside(bytes, list, 8)) bytes.fill(0, place.content + 4, place.end);
  }
  const list = tables.find((box) => box.name === 'stsd');
  const [format, ...others] = inside(bytes, list, 8).map((entry) =>
    kind === 'soun' ? cleanAudioEntry(bytes, entry, list) : cleanVideoEntry(bytes, entry),
  );
  check(format && others.every(({ codec }) => codec?.name === format.codec?.name && codec?.lengthSize === format.codec?.lengthSize));
  return { id, track: { codec: format.codec, defaultSize: 0, ranges: sampleRanges(bytes, tables, format) } };
}

/** Cleans the description of a video in place, and answers the tracks it kept. @param {Uint8Array} bytes @param {import('./boxes.mjs').Box} movie @returns {Map<number, Track>} */
export function cleanMovie(bytes, movie) {
  const tracks = new Map();
  const boxes = keepOnly(bytes, inside(bytes, movie), ['mvhd', 'trak', 'mvex']);
  for (const box of boxes) {
    if (box.name === 'mvhd') withoutTimes(bytes, box);
    const kept = box.name === 'trak' && cleanTrack(bytes, box);
    if (kept) tracks.set(kept.id, kept.track);
  }
  for (const box of boxes.filter(({ name }) => name === 'mvex'))
    for (const { name, content } of keepOnly(bytes, inside(bytes, box), ['mehd', 'trex'])) {
      const track = name === 'trex' && tracks.get(view(bytes).getUint32(content + 4));
      if (track) track.defaultSize = view(bytes).getUint32(content + 16);
    }
  return tracks;
}

/** Cleans one fragment of a video in place, and adds where its pictures and sound are to its tracks. @param {Uint8Array} bytes @param {import('./boxes.mjs').Box} fragment @param {Map<number, Track>} tracks */
export function cleanFragment(bytes, fragment, tracks) {
  const data = view(bytes);
  let next = fragment.start;
  for (const part of keepOnly(bytes, inside(bytes, fragment), ['mfhd', 'traf'])) {
    if (part.name !== 'traf') continue;
    const boxes = inside(bytes, part);
    const header = boxes.find(({ name }) => name === 'tfhd');
    check(header);
    const flags = data.getUint32(header.content) & 0xffffff;
    const track = tracks.get(data.getUint32(header.content + 4));
    let at = header.content + 8;
    const base = flags & 0x1 ? Number(data.getBigUint64(at)) : flags & 0x20000 ? fragment.start : next;
    at += (flags & 0x1 ? 8 : 0) + (flags & 0x2 ? 4 : 0) + (flags & 0x8 ? 4 : 0);
    const defaultSize = flags & 0x10 ? data.getUint32(at) : (track?.defaultSize ?? 0);
    next = base;
    for (const { content, end } of boxes.filter(({ name }) => name === 'trun')) {
      const run = data.getUint32(content) & 0xffffff;
      if (run & 0x1) next = base + data.getInt32(content + 8);
      const fields = [0x100, 0x200, 0x400, 0x800].filter((flag) => run & flag);
      const first = content + 8 + (run & 0x1 ? 4 : 0) + (run & 0x4 ? 4 : 0);
      const count = data.getUint32(content + 4);
      check(first + count * fields.length * 4 <= end);
      const start = next;
      if (!(run & 0x200) && (!defaultSize || !track?.codec)) next += count * defaultSize;
      else
        for (let i = 0; i < count; i++) {
          const size = run & 0x200 ? data.getUint32(first + (i * fields.length + fields.indexOf(0x200)) * 4) : defaultSize;
          if (track?.codec) addPicture(track, next, size);
          next += size;
        }
      if (track && !track.codec) track.ranges.push([start, next]);
    }
    if (track) keepOnly(bytes, boxes, ['tfhd', 'tfdt', 'trun', 'sbgp', 'sgpd', 'sdtp']);
    else empty(bytes, part);
  }
}

/** Empties what is written between the pictures of each track. @param {Uint8Array} bytes @param {Map<number, Track>} tracks */
export function cleanPictures(bytes, tracks) {
  for (const { codec, ranges } of tracks.values())
    for (const [start, end] of ranges) {
      const picture = bytes.subarray(start, end);
      if (codec?.name === 'av1') cleanObus(picture);
      else if (codec?.name === 'avc' || codec?.name === 'hevc') cleanUnits(picture, codec.name, codec.lengthSize);
    }
}
