import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Adds the Typography page's script to `dist/demo-scripts.json` (addNamesView writes it). @param {string} site the demo site's folder */
export function addTypeView(site) {
  const file = join(site, 'dist/demo-scripts.json');
  const scripts = JSON.parse(readFileSync(file, 'utf8'));
  scripts['/typography/'] = `${scripts['/typography/'] ?? scripts['*']}<script src="/demo-type.js" defer></script>`;
  writeFileSync(file, JSON.stringify(scripts));
}
