import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { editorTextOf } from '../lib/storage/pageFileBlocks.mjs';

const BLOCK = /<div data-block="([^"]+)"(?: data-props="([^"]*)")?\s*><\/div>/g;
const names = {};
let key = '';
for (const line of readFileSync(fileURLToPath(new URL('../src/i18n/en-US/blocks.ts', import.meta.url)), 'utf8').split('\n')) {
  const open = /^ {2}(\w+): \{$/.exec(line);
  if (open) key = open[1].toLowerCase();
  else if (key && !names[key]) {
    const label = /^ {4}label: '(.*)',$/.exec(line);
    if (label) names[key] = label[1].replace(/\\'/g, "'");
  }
}

const frontPath = (md) => /^path:\s*"([^"]+)"/m.exec(md)?.[1];

export function blockNames(md) {
  return [...md.matchAll(BLOCK)]
    .filter(([, , props]) => !/&quot;hidden&quot;:true/.test(props ?? ''))
    .map(([, type]) => `${type}=${names[type] ?? type}`);
}

const scriptOf = (list) => {
  const data = list.length ? ` data-blocks="${list.join('|').replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : '';
  return `<script src="/demo-names.js" defer${data}></script>`;
};

/** Puts the script in every built page of `dist` (not the editor's), and lists it in `dist/demo-scripts.json` for the pages the demo's
 * Worker draws. @param {string} site the demo site's folder */
export function addNamesView(site) {
  const pages = join(site, 'src/content/pages');
  const blocksOf = new Map();
  for (const file of readdirSync(pages).filter((f) => f.endsWith('.md'))) {
    const md = editorTextOf(readFileSync(join(pages, file), 'utf8'));
    const path = frontPath(md);
    if (path) blocksOf.set(path, blockNames(md));
  }
  const dist = join(site, 'dist');
  const scripts = { '*': scriptOf([]), ...Object.fromEntries([...blocksOf].map(([path, list]) => [path, scriptOf(list)])) };
  writeFileSync(join(dist, 'demo-scripts.json'), JSON.stringify(scripts));
  let n = 0;
  for (const file of readdirSync(dist, { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('.html') || file.split(/[\\/]/)[0] === 'editor') continue;
    const path = `/${file.replace(/\\/g, '/').replace(/index\.html$/, '')}`;
    const html = readFileSync(join(dist, file), 'utf8');
    if (!html.includes('</body>')) continue;
    writeFileSync(join(dist, file), html.replace('</body>', `${scripts[path] ?? scripts['*']}</body>`));
    n++;
  }
  return n;
}
