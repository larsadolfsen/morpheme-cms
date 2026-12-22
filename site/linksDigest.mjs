import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { loadLinks } from './autolinks.mjs';

export function linksDigest() {
  const { enabled, maxPerPage, words } = loadLinks();
  const text = JSON.stringify([enabled, maxPerPage, [...words], fs.readFileSync(new URL('./autolinks.mjs', import.meta.url), 'utf8')]);
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}
