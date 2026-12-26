const text = (bytes, at, length) => String.fromCharCode(...bytes.subarray(at, at + length));
const view = (bytes) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function jpegSize(bytes) {
  const data = view(bytes);
  let turned = false;
  for (let at = 2; bytes[at] === 0xff; at += 2 + data.getUint16(at + 2)) {
    const marker = bytes[at + 1];
    if (marker === 0xe1 && text(bytes, at + 4, 4) === 'Exif') turned = jpegTurned(bytes.subarray(at + 10));
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      const [height, width] = [data.getUint16(at + 5), data.getUint16(at + 7)];
      return turned ? { width: height, height: width } : { width, height };
    }
  }
  return null;
}

function jpegTurned(exif) {
  const data = view(exif);
  const little = text(exif, 0, 2) === 'II';
  const start = data.getUint32(4, little);
  for (let i = 0; i < data.getUint16(start, little); i++) {
    const entry = start + 2 + i * 12;
    if (data.getUint16(entry, little) === 0x0112) return data.getUint16(entry + 8, little) >= 5;
  }
  return false;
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

function avifSize(bytes) {
  const data = view(bytes);
  let size = null;
  for (let at = 0; at + 16 <= bytes.length && at < 65536; at++) {
    if (text(bytes, at, 4) !== 'ispe') continue;
    const found = { width: data.getUint32(at + 8), height: data.getUint32(at + 12) };
    if (!size || found.width * found.height > size.width * size.height) size = found;
  }
  return size;
}

const brand = (bytes) => (text(bytes, 4, 4) === 'ftyp' ? text(bytes, 8, 4) : '');

const KINDS = [
  {
    extension: 'png',
    type: 'ImageObject',
    is: (b) => text(b, 0, 8) === '\x89PNG\r\n\x1a\n',
    size: (b) => ({ width: view(b).getUint32(16), height: view(b).getUint32(20) }),
  },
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
