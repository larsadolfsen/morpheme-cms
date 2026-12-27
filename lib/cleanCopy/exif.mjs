import { joined, number, text, view } from './bytes.mjs';

/** Which way up a picture is shown, 1 to 8, from its Exif data. @param {Uint8Array} exif */
export function orientationOf(exif) {
  try {
    const data = view(exif);
    const little = text(exif, 0, 2) === 'II';
    const start = data.getUint32(4, little);
    for (let i = 0; i < data.getUint16(start, little); i++) {
      const entry = start + 2 + i * 12;
      if (data.getUint16(entry, little) !== 0x0112) continue;
      const orientation = data.getUint16(entry + 8, little);
      return orientation >= 1 && orientation <= 8 ? orientation : 1;
    }
  } catch {}
  return 1;
}

/** Exif data that holds only which way up the picture is shown; nothing when that is as it is. @param {Uint8Array} exif */
export function cleanExif(exif) {
  const orientation = orientationOf(exif);
  if (orientation === 1) return null;
  return joined(['MM\0*', number(8, 4), number(1, 2), '\x01\x12\0\x03', number(1, 4), number(orientation, 2), '\0\0', number(0, 4)]);
}
