import { cleanGif } from './cleanCopy/gif.mjs';
import { cleanIso } from './cleanCopy/iso.mjs';
import { cleanJpeg } from './cleanCopy/jpeg.mjs';
import { cleanPng } from './cleanCopy/png.mjs';
import { cleanWebm } from './cleanCopy/webm.mjs';
import { cleanWebp } from './cleanCopy/webp.mjs';

/** @type {Record<string, (bytes: Uint8Array) => Uint8Array>} */
const CLEANERS = {
  jpg: cleanJpeg,
  png: cleanPng,
  gif: cleanGif,
  webp: cleanWebp,
  avif: cleanIso,
  mp4: cleanIso,
  mov: cleanIso,
  webm: cleanWebm,
};

/**
 * The copy of an image or a video that visitors get: what it shows is the same, and nothing a camera or a program wrote into the file is
 * in it. Each cleaner lists the parts it keeps, so a part it doesn't know is left out. Throws for a file it can't read.
 *
 * @param {Uint8Array} bytes @param {string} extension from `mediaFile`
 */
export const cleanCopy = (bytes, extension) => CLEANERS[extension](bytes);
