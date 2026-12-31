import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromItemList, isItemList } from '../lib/itemList.mjs';
import { CONTAINER_COLORS } from '../lib/color-pairs.mjs';
import { editorTextOf } from '../lib/storage/pageFileBlocks.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

export const legacyBlocks = {
  checklist: 'Check lists are typed in the text (lib/remark-checklist.mjs); the block stays for hidden lists and lists without points.',
};

export function editorBlocks(dir = join(root, 'src/standard')) {
  const offered = [];
  const former = [];
  for (const d of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, d.name, 'index.tsx');
    if (!d.isDirectory() || !existsSync(file)) continue;
    const source = readFileSync(file, 'utf8');
    if (/^\s*promotion:\s*true/m.test(source)) continue;
    (/^\s*former:\s*true/m.test(source) ? former : offered).push(d.name);
  }
  return { offered: offered.sort(), former: former.sort() };
}

export const typesOnPage = (text) => [...new Set([...text.matchAll(/data-block="([^"]+)"/g)].map((m) => m[1]))].sort();

export function demoBlocksProblems(text, { offered, former }, legacy = legacyBlocks) {
  const problems = [];
  const onPage = typesOnPage(text);
  for (const type of onPage) {
    if (type in legacy) problems.push(`Blocks pages show "${type}", a legacy block the editor no longer offers (${legacy[type]}).`);
    else if (!offered.includes(type)) problems.push(`Blocks pages show "${type}", which is not an editor block.`);
  }
  for (const type of offered) {
    if (!onPage.includes(type)) problems.push(`The editor offers "${type}", but the Blocks pages have no example of it.`);
  }
  for (const type of former) {
    if (!(type in legacy))
      problems.push(`"${type}" is marked former in the editor but not listed in legacyBlocks (scripts/demo-blocks.mjs).`);
  }
  for (const type of Object.keys(legacy)) {
    if (!former.includes(type))
      problems.push(`legacyBlocks lists "${type}", which is not a former block in the editor; remove it or show it.`);
  }
  return problems;
}

export function offeredValues(source, name) {
  const at = source.search(new RegExp(`name:\\s*'${name}'`));
  if (at < 0) return [];
  const from = source.indexOf('options: [', at);
  const close = from < 0 ? -1 : source.slice(from).search(/\n\s*\],/);
  const end = close < 0 ? -1 : from + close;
  if (end < 0) return [];
  return [...source.slice(from, end).matchAll(/value:\s*'([^']*)'/g)].map((m) => m[1]);
}

export const styleChecks = [
  ['cards', 'design', ''],
  ['cards', 'color', '', undefined, ['', ...CONTAINER_COLORS]],
  ['cards', 'media', 'icon'],
  ['carousel', 'layout', 'multi-browse'],
  ['carousel', 'design', ''],
  ['list', 'design', '', 'rows/listParts.ts'],
  ['expand', 'design', '', 'rows/listParts.ts'],
  ['posts', 'design', ''],
  ['tabs', 'design', ''],
  ['posts', 'show', 'categories'],
];

const propsOf = (text, type) =>
  [...text.matchAll(/data-block="([^"]+)" data-props="([^"]*)"/g)]
    .filter((m) => m[1] === type)
    .map((m) => JSON.parse(m[2].replaceAll('&quot;', '"').replaceAll('&amp;', '&')))
    .map((props) => (isItemList(props) ? fromItemList(type, props) : props));

export function styleProblems(text, dir = join(root, 'src/standard')) {
  const problems = [];
  const buttons = propsOf(text, 'buttons').flatMap((p) => p.items ?? []);
  const view = readFileSync(join(dir, 'view.tsx'), 'utf8');
  const kinds = [...(view.match(/blockButtonKinds = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  if (!kinds.length) problems.push('blockButtonKinds not found in src/standard/view.tsx.');
  for (const k of kinds) {
    if (!buttons.some((b) => (b.kind ?? 'filled') === k)) problems.push(`The Buttons example shows no "${k}" button.`);
  }
  for (const [type, prop, empty, source, offered] of styleChecks) {
    const file = join(dir, source ?? join(type, 'index.tsx'));
    const values = offered ?? (existsSync(file) ? offeredValues(readFileSync(file, 'utf8'), prop) : []);
    if (!values.length) {
      problems.push(`No options found for "${prop}" of "${type}" in its code; fix styleChecks (scripts/demo-blocks.mjs).`);
      continue;
    }
    const blocks = propsOf(text, type);
    for (const v of values) {
      if (!blocks.some((p) => (p[prop] || empty) === v))
        problems.push(`The Blocks pages show no "${type}" with ${prop} "${v || 'default'}".`);
    }
  }
  const tables = propsOf(text, 'table');
  if (!tables.some((p) => p.header === false)) problems.push('The Blocks pages show no table without a header row.');
  if (!tables.some((p) => p.striped === true)) problems.push('The Blocks pages show no striped table.');
  return problems;
}

export const blockPages = {
  buttons: { title: 'Buttons', kind: 'basic', types: ['buttons'], via: '@theme/ui/Button' },
  cards: { title: 'Cards', kind: 'basic', types: ['cards'], via: '@theme/ui/Card' },
  'image-and-text': { title: 'Image and text', kind: 'basic', types: ['imageandtext'], via: '@theme/ui/Card' },
  carousel: { title: 'Carousel', kind: 'basic', types: ['carousel'], via: '@theme/ui/Carousel' },
  lists: { title: 'Lists', kind: 'basic', types: ['list', 'expand'], via: '@theme/ui/List' },
  steps: { title: 'Steps', kind: 'basic', types: ['steps'], via: '@theme/ui/Steps' },
  tabs: { title: 'Tabs', kind: 'basic', types: ['tabs'], via: '@theme/ui/Tabs' },
  tables: { title: 'Tables', kind: 'basic', types: ['table', 'cookies'], via: '@theme/ui/DataTable' },
  'blog-posts': { title: 'Blog posts', kind: 'special', types: ['posts'] },
  video: { title: 'Video', kind: 'special', types: ['video'] },
  search: { title: 'Search', kind: 'special', types: ['search'] },
  'site-title': { title: 'Site title', kind: 'special', types: ['sitetitle'] },
  menu: { title: 'Menu', kind: 'special', types: ['navigationsidebar'] },
  'section-colours': { title: 'Section colours', kind: 'sections', types: [] },
  'item-types': { title: 'Item types', kind: 'sections', types: [] },
  promotions: { title: 'Promotions', kind: 'sections', types: [] },
};

const pagesDir = join(root, 'demo/src/content/pages');

export const blockPageFile = (slug) => `blocks-${slug}.md`;

export function demoBlockPages(dir = pagesDir) {
  const files = readdirSync(dir)
    .filter((f) => /^blocks-.+\.md$/.test(f))
    .sort();
  const read = (file) => editorTextOf(readFileSync(join(dir, file), 'utf8'));
  return {
    index: read('blocks.md'),
    pages: Object.fromEntries(files.map((f) => [f.slice('blocks-'.length, -'.md'.length), read(f)])),
  };
}

const withoutFrontMatter = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, '');

export const demoBlocksPage = (dir = pagesDir) =>
  Object.values(demoBlockPages(dir).pages)
    .map((text) => withoutFrontMatter(text))
    .join('\n');

export function demoBlocksTestBody(dir = pagesDir) {
  const { pages } = demoBlockPages(dir);
  const slugs = [...Object.keys(blockPages).filter((slug) => slug in pages), ...Object.keys(pages).filter((slug) => !(slug in blockPages))];
  const body = slugs
    .filter((slug) => blockPages[slug]?.kind !== 'sections')
    .map((slug) => withoutFrontMatter(pages[slug]).replace(/^## /gm, '### ').replace(/^# /m, '## ').trim());
  return `# Blocks\n\n${body.join('\n\n')}\n`;
}

export function blockReaches(type, needle, themeDir = join(root, 'theme')) {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file) || !existsSync(file)) return false;
    seen.add(file);
    const code = readFileSync(file, 'utf8');
    if (code.includes(needle)) return true;
    for (const [, path] of code.matchAll(/from '@theme\/((?:blocks|components)\/[^']+)'/g))
      for (const ext of ['.tsx', '.ts']) if (walk(join(themeDir, `${path}${ext}`))) return true;
    return false;
  };
  const folder = join(themeDir, 'blocks', type);
  return existsSync(folder) && readdirSync(folder).some((f) => /\.tsx?$/.test(f) && walk(join(folder, f)));
}

const examplesOf = (text) => [...withoutFrontMatter(text).matchAll(/^<div data-block="([^"]+)"(?: data-props="([^"]*)")?/gm)];

export function pageProblems({ index, pages }, registry = blockPages, check = { code: true }) {
  const problems = [];
  const slugs = Object.keys(registry);
  for (const slug of slugs)
    if (!(slug in pages)) problems.push(`The Blocks page "${registry[slug].title}" has no file (${blockPageFile(slug)}).`);
  for (const slug of Object.keys(pages))
    if (!(slug in registry)) problems.push(`${blockPageFile(slug)} is not in blockPages (scripts/demo-blocks.mjs).`);
  const home = new Map();
  for (const [slug, page] of Object.entries(registry))
    for (const type of page.types) {
      if (home.has(type))
        problems.push(`"${type}" is on two Blocks pages ("${home.get(type)}" and "${slug}"); its examples are all on one.`);
      home.set(type, slug);
    }
  const seen = new Map();
  for (const [slug, text] of Object.entries(pages)) {
    const page = registry[slug];
    if (!page) continue;
    if (!text.includes(`\npath: "/blocks/${slug}/"\n`))
      problems.push(`${blockPageFile(slug)} is not at /blocks/${slug}/ (its front matter path).`);
    if (!text.includes(`\n# ${page.title}\n`)) problems.push(`${blockPageFile(slug)} has no "# ${page.title}" heading.`);
    if (!text.includes('\n[All blocks](/blocks/)\n'))
      problems.push(`${blockPageFile(slug)} has no link back to the index ("[All blocks](/blocks/)").`);
    if (new RegExp(`\\n# ${page.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n+\\[All blocks\\]\\(/blocks/\\)\\n`).test(text))
      problems.push(`${blockPageFile(slug)} starts with the link back to the index; its first paragraph says what the page shows.`);
    for (const [, type, props = ''] of examplesOf(text)) {
      const here = page.types.includes(type);
      if (page.kind !== 'sections' && !here)
        problems.push(
          `An example of "${type}" is on the "${page.title}" page; it belongs on "${registry[home.get(type)]?.title || 'no page'}".`,
        );
      const key = `${type}${props}`;
      if (page.kind !== 'sections' && seen.has(key))
        problems.push(`An example of "${type}" is on two Blocks pages ("${seen.get(key)}" and "${slug}").`);
      seen.set(key, slug);
    }
  }
  for (const slug of slugs)
    if (!index.includes(`/blocks/${slug}/`))
      problems.push(`The Blocks index does not list the "${registry[slug].title}" page (/blocks/${slug}/).`);
  for (const [, type, props = ''] of examplesOf(index)) {
    const hrefs = [...props.matchAll(/&quot;(?:href|url)&quot;:&quot;([^&]*)&quot;/g)].map((m) => m[1]);
    if (type !== 'list' || !hrefs.length || hrefs.some((href) => !slugs.some((slug) => href === `/blocks/${slug}/`)))
      problems.push(`The Blocks index shows an example of "${type}"; it only lists the pages (a List of links).`);
  }
  if (check.code)
    for (const page of Object.values(registry))
      if (page.kind === 'basic')
        for (const type of page.types)
          if (!blockReaches(type, page.via))
            problems.push(`"${type}" is on the "${page.title}" page, but its code does not draw with ${page.via}.`);
  return problems;
}

export function exampleProblems(text) {
  const problems = [];
  const seen = new Map();
  const headings = new Set();
  let heading = '';
  let section = '';
  for (const line of text.split('\n')) {
    const m = line.match(/^<div data-block="([^"]+)"(?: data-props="([^"]*)")?/);
    if (!m) {
      if (line.startsWith('# ')) heading = section = '';
      if (line.startsWith('## ')) heading = section = line.slice(3).trim();
      if (line.startsWith('### ')) heading = `${section}, ${line.slice(4).trim()}`;
      continue;
    }
    const [, type, props = ''] = m;
    const list = seen.get(type) ?? [];
    list.push({ props, heading });
    seen.set(type, list);
    heading = '';
  }
  for (const [type, list] of seen) {
    for (const [i, e] of list.entries()) {
      if (!e.heading) problems.push(`Example ${i + 1} of "${type}" on the Blocks pages has no "##" subheading naming it.`);
      else if (headings.has(e.heading)) problems.push(`Two examples on the Blocks pages share the subheading "${e.heading}".`);
      headings.add(e.heading);
      if (list.findIndex((o) => o.props === e.props) !== i)
        problems.push(
          `Two examples of "${type}" on the Blocks pages are the same${e.heading ? ` ("${e.heading}")` : ''}; show a real difference.`,
        );
    }
  }
  return problems;
}
