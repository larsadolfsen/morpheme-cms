import { boxesIn, boxesOf } from './cleanCopy/boxes.mjs';
import { text, view } from './cleanCopy/bytes.mjs';
import { orientationOf } from './cleanCopy/exif.mjs';
import { endOfScan } from './cleanCopy/jpeg.mjs';
import { chunksIn } from './cleanCopy/webp.mjs';

export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const IMAGE_WIDTHS = [160, 480, 800, 1200, 2000];

const upright = ({ width, height }, turned) => (turned ? { width: height, height: width } : { width, height });

const exifTurned = (exif) => orientationOf(exif) >= 5;

function jpegSize(bytes) {
  const data = view(bytes);
  let size, turned;
  for (let at = 2; at < bytes.length;) {
    const marker = bytes[at + 1];
    if (bytes[at] !== 0xff || marker === 0xff) {
      at++;
      continue;
    }
    if (turned === undefined && marker === 0xe1 && text(bytes, at + 4, 4) === 'Exif')
      turned = exifTurned(bytes.subarray(at + 10, at + 2 + data.getUint16(at + 2)));
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      size ??= { width: data.getUint16(at + 7), height: data.getUint16(at + 5) };
    const end = at + 2 + data.getUint16(at + 2);
    if (marker === 0xda) return size && endOfScan(bytes, end) > end ? upright(size, turned) : null;
    at = end;
  }
  return null;
}

function pngSize(bytes) {
  const data = view(bytes);
  let turned;
  for (let at = 8; at + 8 <= bytes.length; at += 12 + data.getUint32(at))
    if (turned === undefined && text(bytes, at + 4, 4) === 'eXIf') turned = exifTurned(bytes.subarray(at + 8, at + 8 + data.getUint32(at)));
  return upright({ width: data.getUint32(16), height: data.getUint32(20) }, turned);
}

const three = (bytes) => (bytes[0] | (bytes[1] << 8) | (bytes[2] << 16)) + 1;

const WEBP_SIZES = {
  VP8X: (content) => ({ width: three(content.subarray(4)), height: three(content.subarray(7)) }),
  VP8L: (content) => {
    const bits = view(content).getUint32(1, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  },
  'VP8 ': (content) => ({ width: view(content).getUint16(6, true) & 0x3fff, height: view(content).getUint16(8, true) & 0x3fff }),
};

const hasPicture = (chunks, { width, height }) => {
  const picture = chunks.find(({ name }) => name === 'VP8 ' || name === 'VP8L');
  const shown = picture && WEBP_SIZES[picture.name](picture.content);
  return shown?.width === width && shown?.height === height;
};

function webpSize(bytes) {
  const chunks = chunksIn(bytes.subarray(12, 8 + view(bytes).getUint32(4, true)));
  const size = WEBP_SIZES[chunks[0].name](chunks[0].content);
  const frames = chunks.filter(({ name }) => name === 'ANMF').map(({ content }) => content);
  const whole = frames.length
    ? frames.every((frame) =>
        hasPicture(chunksIn(frame.subarray(16)), { width: three(frame.subarray(6)), height: three(frame.subarray(9)) }),
      )
    : hasPicture(chunks, size);
  return whole ? size : null;
}

function avifSize(bytes) {
  const data = view(bytes);
  const inside = (box, name, skip = 0) => boxesIn(bytes, box.content + skip, box.end).find((each) => each.name === name);
  const meta = boxesOf(bytes).find(({ name }) => name === 'meta');
  const list = inside(inside(meta, 'iprp', 4), 'ipco');
  const properties = boxesIn(bytes, list.content, list.end);
  const [size] = properties
    .filter(({ name }) => name === 'ispe')
    .map(({ content }) => ({ width: data.getUint32(content + 4), height: data.getUint32(content + 8) }))
    .sort((a, b) => b.width * b.height - a.width * a.height);
  return upright(
    size,
    properties.some(({ name, content }) => name === 'irot' && bytes[content] % 2 === 1),
  );
}

const brand = (bytes) => (text(bytes, 4, 4) === 'ftyp' ? text(bytes, 8, 4) : '');

const KINDS = [
  { extension: 'png', encodingFormat: 'image/png', type: 'ImageObject', is: (b) => text(b, 0, 8) === '\x89PNG\r\n\x1a\n', size: pngSize },
  { extension: 'jpg', encodingFormat: 'image/jpeg', type: 'ImageObject', is: (b) => text(b, 0, 3) === '\xff\xd8\xff', size: jpegSize },
  {
    extension: 'gif',
    encodingFormat: 'image/gif',
    type: 'ImageObject',
    is: (b) => /^GIF8[79]a$/.test(text(b, 0, 6)),
    size: (b) => ({ width: view(b).getUint16(6, true), height: view(b).getUint16(8, true) }),
  },
  {
    extension: 'webp',
    encodingFormat: 'image/webp',
    type: 'ImageObject',
    is: (b) => text(b, 0, 4) === 'RIFF' && text(b, 8, 4) === 'WEBP',
    size: webpSize,
  },
  { extension: 'avif', encodingFormat: 'image/avif', type: 'ImageObject', is: (b) => ['avif', 'avis'].includes(brand(b)), size: avifSize },
  { extension: 'mov', encodingFormat: 'video/quicktime', type: 'VideoObject', is: (b) => brand(b) === 'qt  ' },
  {
    extension: 'mp4',
    encodingFormat: 'video/mp4',
    type: 'VideoObject',
    is: (b) => /^(isom|iso\d|mp4\d|avc1|M4V |MSNV|dash)$/.test(brand(b)),
  },
  {
    extension: 'webm',
    encodingFormat: 'video/webm',
    type: 'VideoObject',
    is: (b) => text(b, 0, 4) === '\x1a\x45\xdf\xa3' && text(b, 0, 64).includes('webm'),
  },
  { extension: 'pdf', encodingFormat: 'application/pdf', type: 'MediaObject', is: (b) => text(b, 0, 5) === '%PDF-' },
  { extension: 'zip', encodingFormat: 'application/zip', type: 'MediaObject', is: (b) => text(b, 0, 4) === 'PK\x03\x04' },
];

/** The `encodingFormat` of a file a site takes, by its extension. @param {string} extension @returns {string | undefined} */
export const encodingFormatOf = (extension) => KINDS.find((kind) => kind.extension === extension)?.encodingFormat;

/**
 * What a file is, read from its first bytes and never from its name: the schema.org type of its media record, its file extension, and a
 * picture's width and height as it is shown. Nothing for a type a site doesn't take, or a picture whose size can't be read.
 *
 * @param {Uint8Array} bytes
 * @returns {{ type: 'ImageObject' | 'VideoObject' | 'MediaObject', extension: string, width?: number, height?: number } | null}
 */
export function mediaFile(bytes) {
  const kind = KINDS.find(({ is }) => is(bytes));
  if (!kind) return null;
  const { type, extension, size } = /** @type {any} */ (kind);
  if (!size) return { type, extension };
  try {
    const { width, height } = size(bytes);
    return width && height ? { type, extension, width, height } : null;
  } catch {
    return null;
  }
}
