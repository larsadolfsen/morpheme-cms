import { boxesIn, empty, emptyOutside } from './boxes.mjs';
import { check, text, view } from './bytes.mjs';
import { cleanIcc } from './icc.mjs';
import { addPart } from './pictures.mjs';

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

function partsOf(bytes, box, kept, inside) {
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
  const parts = [];
  let count = 0;
  for (let left = next(version < 2 ? 2 : 4); left > 0; left--) {
    const id = next(version < 2 ? 2 : 4);
    const method = version ? next(2) & 15 : 0;
    next(2);
    const base = next(baseSize);
    const extents = next(2);
    count += extents;
    check(count <= PLACES_MAX);
    const places = [];
    for (let i = 0; i < extents; i++) {
      next(indexSize);
      const start = base + next(offsetSize);
      places.push([start, start + (next(lengthSize) || Infinity)]);
    }
    const kind = kept.get(id);
    if (!kind) continue;
    check(method === 0 || (method === 1 && inside));
    const [from, to] = method ? [inside.content, inside.end] : [0, bytes.length];
    const inFile = places.map(([start, end]) => /** @type {[number, number]} */ ([from + start, Math.min(to, from + end)]));
    addPart(parts, { places: inFile, codec: kind === 'av01' ? { name: 'av1' } : null });
  }
  return parts;
}

/**
 * Cleans the picture part of an AVIF file in place, and answers the pictures in it.
 * @param {Uint8Array} bytes @param {import('./boxes.mjs').Box} meta @returns {import('./pictures.mjs').Part[]}
 */
export function cleanItems(bytes, meta) {
  const boxes = boxesIn(bytes, meta.content + 4, meta.end);
  const box = (name) => boxes.find((each) => each.name === name);
  const [list, locations, inside] = [box('iinf'), box('iloc'), box('idat')];
  check(list && locations);
  const parts = partsOf(bytes, locations, keptItems(bytes, list), inside);
  for (const each of boxes) {
    if (each.name === 'hdlr') bytes.fill(0, each.content + 12, each.end);
    else if (each.name === 'iprp') cleanProperties(bytes, each);
    else if (each !== inside && !['pitm', 'iinf', 'iloc', 'iref', 'grpl'].includes(each.name)) empty(bytes, each);
  }
  if (inside) {
    const places = parts.flatMap((part) => part.places);
    emptyOutside(bytes, [[inside.content, inside.end]], places);
  }
  return parts;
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
