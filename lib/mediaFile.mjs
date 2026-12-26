const text = (bytes, at, length) => String.fromCharCode(...bytes.subarray(at, at + length));
const view = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

const upright = ({ width, height }, turned) => (turned ? { width: height, height: width } : { width, height });

function exifTurned(exif) {
  const data = view(exif);
  const little = text(exif, 0, 2) === 'II';
  try {
    const start = data.getUint32(4, little);
    for (let i = 0; i < data.getUint16(start, little); i++) {
      const entry = start + 2 + i * 12;
      if (data.getUint16(entry, little) === 0x0112) return data.getUint16(entry + 8, little) >= 5;
    }
  } catch {}
  return false;
}

function jpegSize(bytes) {
  const data = view(bytes);
  let turned;
  for (let at = 2; bytes[at] === 0xff;) {
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    if (turned === undefined && marker === 0xe1 && text(bytes, at + 4, 4) === 'Exif')
      turned = exifTurned(bytes.subarray(at + 10, at + 2 + data.getUint16(at + 2)));
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
      return upright({ width: data.getUint16(at + 7), height: data.getUint16(at + 5) }, turned);
    at += 2 + data.getUint16(at + 2);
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

function webpSize(bytes) {
  const data = view(bytes);
  const three = (at) => (data.getUint16(at, true) | (bytes[at + 2] << 16)) + 1;
  const kind = text(bytes, 12, 4);
  if (kind === 'VP8X') return { width: three(24), height: three(27) };
  if (kind === 'VP8L') {
    const bits = data.getUint32(21, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  return kind === 'VP8 ' ? { width: data.getUint16(26, true) & 0x3fff, height: data.getUint16(28, true) & 0x3fff } : null;
}

function boxesIn(bytes) {
  const data = view(bytes);
  const boxes = [];
  for (let at = 0; at + 8 <= bytes.length;) {
    const length = data.getUint32(at) || bytes.length - at;
    if (length < 8) break;
    boxes.push({ name: text(bytes, at + 4, 4), content: bytes.subarray(at + 8, at + length) });
    at += length;
  }
  return boxes;
}

function avifSize(bytes) {
  const inside = (content, name) => boxesIn(content).find((box) => box.name === name)?.content ?? new Uint8Array();
  const properties = boxesIn(inside(inside(inside(bytes, 'meta').subarray(4), 'iprp'), 'ipco'));
  const sizes = properties
    .filter(({ name }) => name === 'ispe')
    .map(({ content }) => ({ width: view(content).getUint32(4), height: view(content).getUint32(8) }))
    .sort((a, b) => b.width * b.height - a.width * a.height);
  return upright(
    sizes[0],
    properties.some(({ name, content }) => name === 'irot' && content[0] % 2 === 1),
  );
}

const brand = (bytes) => (text(bytes, 4, 4) === 'ftyp' ? text(bytes, 8, 4) : '');

const KINDS = [
  { extension: 'png', type: 'ImageObject', is: (b) => text(b, 0, 8) === '\x89PNG\r\n\x1a\n', size: pngSize },
  { extension: 'jpg', type: 'ImageObject', is: (b) => text(b, 0, 3) === '\xff\xd8\xff', size: jpegSize },
  {
    extension: 'gif',
    type: 'ImageObject',
    is: (b) => /^GIF8[79]a$/.test(text(b, 0, 6)),
    size: (b) => ({ width: view(b).getUint16(6, true), height: view(b).getUint16(8, true) }),
  },
  { extension: 'webp', type: 'ImageObject', is: (b) => text(b, 0, 4) === 'RIFF' && text(b, 8, 4) === 'WEBP', size: webpSize },
  { extension: 'avif', type: 'ImageObject', is: (b) => ['avif', 'avis'].includes(brand(b)), size: avifSize },
  { extension: 'mov', type: 'VideoObject', is: (b) => brand(b) === 'qt  ' },
  { extension: 'mp4', type: 'VideoObject', is: (b) => /^(isom|iso\d|mp4\d|avc1|M4V |MSNV|dash)$/.test(brand(b)) },
  { extension: 'webm', type: 'VideoObject', is: (b) => text(b, 0, 4) === '\x1a\x45\xdf\xa3' && text(b, 0, 64).includes('webm') },
  { extension: 'pdf', type: 'MediaObject', is: (b) => text(b, 0, 5) === '%PDF-' },
  { extension: 'zip', type: 'MediaObject', is: (b) => text(b, 0, 4) === 'PK\x03\x04' },
];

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
