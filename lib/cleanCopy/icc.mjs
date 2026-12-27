import { text, view } from './bytes.mjs';

const COLORS =
  'rXYZ gXYZ bXYZ rTRC gTRC bTRC kTRC wtpt bkpt chad A2B0 A2B1 A2B2 B2A0 B2A1 B2A2 D2B0 D2B1 D2B2 D2B3 B2D0 B2D1 B2D2 B2D3 gamt cicp'.split(
    ' ',
  );
const REQUIRED = ['desc', 'cprt'];

/** A color profile with only its colors, in the same length: no names, dates, copyright or serial number of a screen. Nothing for a profile that can't be read. @param {Uint8Array} profile @returns {Uint8Array | null} */
export function cleanIcc(profile) {
  const clean = new Uint8Array(profile.length);
  try {
    if (text(profile, 36, 4) !== 'acsp') return null;
    const from = view(profile);
    const to = view(clean);
    clean.set(profile.subarray(0, 128));
    for (const [start, end] of [
      [4, 8],
      [24, 36],
      [40, 44],
      [48, 56],
      [80, 128],
    ])
      clean.fill(0, start, end);
    const left = new Set([...COLORS, ...REQUIRED]);
    let count = 0;
    for (let i = 0; i < from.getUint32(128); i++) {
      const entry = 132 + i * 12;
      const name = text(profile, entry, 4);
      const start = from.getUint32(entry + 4);
      const length = from.getUint32(entry + 8);
      if (start + length > profile.length) return null;
      if (!left.delete(name)) continue;
      clean.set(profile.subarray(entry, entry + 12), 132 + count++ * 12);
      clean.set(profile.subarray(start, start + (COLORS.includes(name) ? length : 4)), start);
    }
    to.setUint32(128, count);
    return clean;
  } catch {
    return null;
  }
}
