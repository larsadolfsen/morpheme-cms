import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { blockHtml } from '../lib/blocks.mjs';
import { demoBlocksTestBody } from './demo-blocks.mjs';

export const CORE_PAGE_ID = 'morpheme-check-page';
export const CORE_PAGE_FILE = `src/content/pages/${CORE_PAGE_ID}.md`;

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

const isPageBlock = (type) => {
  const definition = here(`../src/standard/${type}/index.tsx`);
  return existsSync(definition) && !/^\s*promotion: true,$/m.test(readFileSync(definition, 'utf8'));
};

/** The types of the core blocks a page can have: the folders in src/standard/ with an index.tsx, but not the promotion blocks. @returns {string[]} */
export const coreBlockTypes = () =>
  readdirSync(here('../src/standard'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && isPageBlock(d.name))
    .map((d) => d.name)
    .sort();

export const EXTRA_BLOCKS = {
  checklist: { items: ['First point', 'Second point'] },
  rows: { from: 'highlights', howMany: 3 },
};

/** The text of the test page: the examples of the demo's Blocks pages (every component page, one after the other) with this page's own front matter, and the blocks they lack at the end. @returns {string} */
export function coreBlocksPage() {
  const body = demoBlocksTestBody();
  const shown = new Set([...body.matchAll(/data-block="([a-z]+)"/g)].map((m) => m[1]));
  const extra = coreBlockTypes()
    .filter((type) => !shown.has(type))
    .map((type) => `## ${type}\n\n${blockHtml(type, EXTRA_BLOCKS[type] ?? {})}`);
  return `---\ntitle: "Morpheme check page"\ndescription: "Every core block, for the checks."\nnoindex: true\nnofollow: true\n---\n${body.trimEnd()}\n\n${extra.join('\n\n')}\n`;
}

/**
 * What the temporary copy needs besides the page: the demo's images the page shows and the demo's Library entries for them (their alt
 * texts), for what the site does not have, and the demo's header, whose phone button and breakpoints the header checks read. Library
 * entries are given by name, so one the site has is not replaced.
 * @param {string} root the site's root
 * @returns {{ files: Record<string, string>, copies: { from: string, to: string }[] }}
 */
export function coreTestSite(root) {
  const library = here('../demo/src/data/files');
  const header = 'src/data/header.json';
  const files = { [CORE_PAGE_FILE]: coreBlocksPage(), [header]: readFileSync(here(`../demo/${header}`), 'utf8') };
  for (const name of existsSync(library) ? readdirSync(library) : [])
    if (!existsSync(`${root}/src/data/files/${name}`)) files[`src/data/files/${name}`] = readFileSync(`${library}/${name}`, 'utf8');
  const saturn = 'src/content/pages/carousel-saturn.md';
  if (!existsSync(`${root}/${saturn}`)) files[saturn] = readFileSync(here(`../demo/${saturn}`), 'utf8');
  return {
    files,
    copies: [
      { from: here('../demo/public/images/uploads'), to: 'public/images/uploads' },
      { from: here('../demo/public/images/editions'), to: 'public/images/editions' },
    ],
  };
}
