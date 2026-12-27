import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { add, check, joined, number, text, view } from './bytes.mjs';
import { cleanExif } from './exif.mjs';
import { cleanIcc } from './icc.mjs';

const KEPT = 'IHDR PLTE IDAT tRNS gAMA cHRM sRGB cICP mDCV cLLI sBIT bKGD pHYs acTL fcTL fdAT'.split(' ');
const PROFILE_MAX_BYTES = 8 * 1024 * 1024;

const chunk = (name, content) => {
  const named = joined([name, content]);
  return joined([number(content.length, 4), named, number(crc32(named), 4)]);
};

function cleanProfile(content) {
  try {
    const start = content.indexOf(0) + 2;
    const profile = cleanIcc(new Uint8Array(inflateSync(content.subarray(start), { maxOutputLength: PROFILE_MAX_BYTES })));
    return profile ? chunk('iCCP', joined(['icc\0\0', deflateSync(profile)])) : '';
  } catch {
    return '';
  }
}

/** @param {Uint8Array} bytes */
export function cleanPng(bytes) {
  const data = view(bytes);
  const kept = [bytes.subarray(0, 8)];
  let profile;
  for (let at = 8; at < bytes.length;) {
    const end = at + 12 + data.getUint32(at);
    check(end <= bytes.length);
    const name = text(bytes, at + 4, 4);
    if (name === 'IEND') break;
    const content = bytes.subarray(at + 8, end - 4);
    if (KEPT.includes(name)) add(kept, bytes.subarray(at, end));
    else if (name === 'iCCP' && profile === undefined) add(kept, (profile = cleanProfile(content)));
    else if (name === 'eXIf') {
      const upright = cleanExif(content);
      if (upright) add(kept, chunk('eXIf', upright));
    }
    at = end;
  }
  return joined([...kept, chunk('IEND', '')]);
}
