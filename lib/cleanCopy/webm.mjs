import { add, check, text, view } from './bytes.mjs';
import { cleanObus } from './obus.mjs';

const VOID = 0xec;
const VIDEO_FORMATS = ['V_VP8', 'V_VP9', 'V_AV1'];
const LACED = 0x06;
const HEADER = 0x1a45dfa3;
const SEGMENT = 0x18538067;
const CLUSTER = 0x1f43b675;
const TRACK = 0xae;
const TRACK_NUMBER = 0xd7;
const TRACK_TYPE = 0x83;
const CODEC_PRIVATE = 0x63a2;
const BLOCK = 0xa1;
const SIMPLE_BLOCK = 0xa3;
const BLOCK_GROUP = 0xa0;
const EXTRA = 0xa6;
const EXTRA_ID = 0xee;

const kept = (...ids) => Object.fromEntries(ids.map((id) => [id, true]));
const TREE = {
  [SEGMENT]: {
    0x114d9b74: { 0x4dbb: kept(0x53ab, 0x53ac) },
    0x1549a966: { ...kept(0x2ad7b1, 0x4489), 0x4d80: 'name', 0x5741: 'name' },
    0x1654ae6b: {
      [TRACK]: {
        ...kept(TRACK_NUMBER, 0x73c5, TRACK_TYPE, 0xb9, 0x88, 0x55aa, 0x9c, 0x6de7, 0x6df8, 0x23e383, 0x234e7a, 0x23314f, 0x55ee),
        ...kept(0x22b59c, 0x22b59d, 0x86, CODEC_PRIVATE, 0x56aa, 0x56bb),
        0xe0: kept(...[0x9a, 0x9d, 0x53b8, 0x53c0, 0xb0, 0xba, 0x54aa, 0x54bb, 0x54cc, 0x54dd, 0x54b0, 0x54ba, 0x54b2, 0x55b0, 0x7670]),
        0xe1: kept(0xb5, 0x78b5, 0x9f, 0x6264),
      },
    },
    0x1c53bb6b: true,
    [CLUSTER]: {
      ...kept(0xe7, 0xa7, 0xab, SIMPLE_BLOCK),
      [BLOCK_GROUP]: { ...kept(BLOCK, 0x9b, 0xfb, 0x75a2), 0x75a1: { [EXTRA]: kept(0xa5, EXTRA_ID) } },
    },
  },
};

const valueOf = (bytes, { content, end }) => bytes.subarray(content, end).reduce((value, byte) => value * 256 + byte, 0);

function lengthAt(bytes, at) {
  const width = Math.clz32(bytes[at]) - 23;
  check(width <= 8 && at + width <= bytes.length);
  let value = bytes[at] & (0xff >> width);
  let unknown = value === 0xff >> width;
  for (let i = 1; i < width; i++) {
    value = value * 256 + bytes[at + i];
    unknown &&= bytes[at + i] === 0xff;
  }
  return { width, value: unknown ? Infinity : value };
}

function elementAt(bytes, start, to) {
  const id = lengthAt(bytes, start);
  check(id.width <= 4);
  const { width, value } = lengthAt(bytes, start + id.width);
  const content = start + id.width + width;
  const name = bytes.subarray(start, start + id.width).reduce((sum, byte) => sum * 256 + byte, 0);
  check(value === Infinity ? [SEGMENT, CLUSTER].includes(name) : content + value <= to);
  return { id: name, start, content, end: Math.min(to, content + value), open: value === Infinity };
}

function elementsIn(bytes, from, to) {
  const elements = [];
  for (let at = from; at < to;) {
    const element = elementAt(bytes, at, to);
    add(elements, element);
    at = element.end;
    if (element.open && element.id === CLUSTER) {
      for (at = element.content; at < to;) {
        const next = elementAt(bytes, at, to);
        if (next.id in TREE[SEGMENT] || next.id > 0xffffff) break;
        at = next.end;
      }
      element.end = at;
    }
  }
  return elements;
}

function empty(bytes, { start, end }) {
  const length = end - start;
  const small = length - 2 < 0x7f;
  bytes.fill(0, start, end);
  bytes[start] = VOID;
  if (small) bytes[start + 1] = 0x80 | (length - 2);
  else {
    bytes[start + 1] = 0x01;
    view(bytes).setUint32(start + 5, length - 9);
  }
}

function cleanVorbis(bytes, { content, end }) {
  let at = content + 1;
  const sizes = [0, 1].map(() => {
    let size = 0;
    while (bytes[at] === 0xff) size += bytes[at++];
    return size + bytes[at++];
  });
  const start = at + sizes[0];
  const length = sizes[1];
  check(bytes[content] === 2 && start + length <= end && text(bytes, start, 7) === '\x03vorbis' && length >= 16);
  bytes.fill(0, start + 7, start + length);
  view(bytes).setUint32(start + 7, length - 16, true);
  bytes[start + length - 1] = 1;
}

/** A WebM video. Everything stays where it is, because the file says where its parts are. @param {Uint8Array} original */
export function cleanWebm(original) {
  const bytes = original.slice();
  const tracks = new Map();
  let refused = false;

  const isGone = (element, children) => {
    const child = (id) => children.find((each) => each.id === id);
    if (element.id === TRACK) {
      const type = child(TRACK_TYPE) && valueOf(bytes, child(TRACK_TYPE));
      check(child(TRACK_NUMBER));
      if (type !== 1 && type !== 2) return true;
      const name = child(0x86);
      const codec = name && text(bytes, name.content, name.end - name.content).split('\0')[0];
      if (name) bytes.fill(0, name.content + codec.length, name.end);
      if (type === 1 && !VIDEO_FORMATS.includes(codec)) return (refused = true);
      tracks.set(valueOf(bytes, child(TRACK_NUMBER)), codec);
      const setup = child(CODEC_PRIVATE);
      if (codec === 'A_VORBIS' && setup) cleanVorbis(bytes, setup);
      if (codec === 'V_AV1' && setup) cleanObus(bytes.subarray(setup.content + 4, setup.end));
    }
    if (element.id === SIMPLE_BLOCK || element.id === BLOCK) {
      const { value, width } = lengthAt(bytes, element.content);
      if (tracks.get(value) === 'V_AV1') {
        const start = element.content + width + 3;
        check(!(bytes[start - 1] & LACED));
        cleanObus(bytes.subarray(start, element.end));
      }
      return !tracks.has(value);
    }
    if (element.id === BLOCK_GROUP) return !child(BLOCK) || !tracks.has(lengthAt(bytes, child(BLOCK).content).value);
    return element.id === EXTRA && !!child(EXTRA_ID) && valueOf(bytes, child(EXTRA_ID)) !== 1;
  };

  const clean = (elements, rules) => {
    for (const element of elements) {
      const rule = rules[element.id];
      const children = typeof rule === 'object' ? elementsIn(bytes, element.content, element.end) : [];
      if (!rule || isGone(element, children)) empty(bytes, element);
      else if (rule === 'name') bytes.fill(0, element.content, element.end);
      else clean(children, rule);
    }
  };
  const [header, ...rest] = elementsIn(bytes, 0, bytes.length);
  check(header.id === HEADER);
  clean(rest, TREE);
  check(tracks.size && (!refused || [...tracks.values()].some((codec) => VIDEO_FORMATS.includes(codec))));
  return bytes;
}
