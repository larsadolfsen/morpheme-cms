import { boxesIn, empty, emptyOutside } from './boxes.mjs';
import { check, text, view } from './bytes.mjs';
import { cleanIcc } from './icc.mjs';
import { cleanObus } from './obus.mjs';

const PLACES_MAX = 65_535;
const PICTURES = ['av01', 'grid', 'iovl', 'iden', 'tmap'];
const PROPERTIES = 'ispe pixi av1C pasp irot imir clap auxC a1op a1lx lsel clli mdcv cclv amve'.split(' ');

/** Cleans a color box in place. @param {Uint8Array} bytes @param {import('./boxes.mjs').Box} box */
export function cleanColors(bytes, box) {
  if (!['prof', 'rICC'].includes(text(bytes, box.content, 4))) return;
  const profile = cleanIcc(bytes.subarray(box.content + 4, box.end));
  if (profile) bytes.set(profile, box.content + 4);
  else empty(bytes, box);
}

function keptItems(bytes, list) {
  const data = view(bytes);
  const kept = new Map();
  const start = list.content + (bytes[list.content] === 0 ? 6 : 8);
  for (const { name, content, end } of boxesIn(bytes, start, list.end)) {
    const version = bytes[content];
    check(name === 'infe' && version >= 2);
    const type = content + (version === 2 ? 8 : 10);
    const kind = text(bytes, type, 4);
    if (PICTURES.includes(kind)) kept.set(version === 2 ? data.getUint16(content + 4) : data.getUint32(content + 4), kind);
    else bytes.set([0x66, 0x72, 0x65, 0x65], type);
    bytes.fill(0, type + 4, end);
  }
  return kept;
}

function placesOf(bytes, box, kept) {
  const data = view(bytes);
  const version = bytes[box.content];
  let at = box.content + 6;
  const next = (size) => {
    let value = 0;
    for (let i = 0; i < size; i++) value = value * 256 + data.getUint8(at++);
    return value;
  };
  const sizes = data.getUint16(box.content + 4);
  const [offsetSize, lengthSize, baseSize, indexSize] = [sizes >> 12, (sizes >> 8) & 15, (sizes >> 4) & 15, version ? sizes & 15 : 0];
  const places = { file: [], inside: [], pictures: [] };
  let count = 0;
  for (let left = next(version < 2 ? 2 : 4); left > 0; left--) {
    const id = next(version < 2 ? 2 : 4);
    const method = version ? next(2) & 15 : 0;
    next(2);
    const base = next(baseSize);
    const extents = next(2);
    count += extents;
    check(count <= PLACES_MAX);
    for (let i = 0; i < extents; i++) {
      next(indexSize);
      const start = base + next(offsetSize);
      const length = next(lengthSize) || Infinity;
      if (!kept.has(id)) continue;
      check(method < 2);
      const place = [start, start + length];
      places[method ? 'inside' : 'file'].push(place);
      if (kept.get(id) !== 'av01') continue;
      check(extents === 1);
      places.pictures.push({ place, inside: method === 1 });
    }
  }
  return places;
}

/**
 * Cleans the picture part of an AVIF file in place and says which bytes of the file it needs.
 * @param {Uint8Array} bytes @param {import('./boxes.mjs').Box} meta @returns {[number, number][]}
 */
export function cleanItems(bytes, meta) {
  const boxes = boxesIn(bytes, meta.content + 4, meta.end);
  const box = (name) => boxes.find((each) => each.name === name);
  const [list, locations] = [box('iinf'), box('iloc')];
  check(list && locations);
  const places = placesOf(bytes, locations, keptItems(bytes, list));
  for (const each of boxes) {
    const { name, content, end } = each;
    if (name === 'hdlr') bytes.fill(0, content + 12, end);
    else if (name === 'idat') {
      const from = ([start, stop]) => /** @type {[number, number]} */ ([content + start, content + stop]);
      emptyOutside(bytes, [[content, end]], places.inside.map(from));
    } else if (name === 'iprp') cleanProperties(bytes, each);
    else if (!['pitm', 'iinf', 'iloc', 'iref', 'grpl'].includes(name)) empty(bytes, each);
  }
  const inside = box('idat');
  for (const { place, inside: isInside } of places.pictures) {
    const [from, to] = isInside && inside ? [inside.content, inside.end] : [0, bytes.length];
    cleanObus(bytes.subarray(from + place[0], Math.min(to, from + place[1])));
  }
  return places.file;
}

function cleanProperties(bytes, box) {
  for (const each of boxesIn(bytes, box.content, box.end)) {
    if (each.name === 'ipma') continue;
    if (each.name !== 'ipco') {
      empty(bytes, each);
      continue;
    }
    for (const property of boxesIn(bytes, each.content, each.end))
      if (property.name === 'colr') cleanColors(bytes, property);
      else if (!PROPERTIES.includes(property.name)) empty(bytes, property);
  }
}
