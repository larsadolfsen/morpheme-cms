import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** @param {string} site the demo site's folder @returns {number} pages that got the script (1, or 0 when the demo has no Typography page) */
export function addTypeView(site) {
  const file = join(site, 'dist/typography/index.html');
  if (!existsSync(file)) return 0;
  const html = readFileSync(file, 'utf8');
  if (!html.includes('</body>') || html.includes('/demo-type.js')) return 0;
  writeFileSync(file, html.replace('</body>', '<script src="/demo-type.js" defer></script></body>'));
  return 1;
}
