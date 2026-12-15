import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { chromium } from 'playwright';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { serveBuilt, virtualFile } from '../../built-site.mjs';
import { iconPack } from '@morphemecms/cms/site/theme.mjs';
import { packFolder } from '@morphemecms/cms/site/icons.mjs';
import { glyphProblems } from './icon-pack.mjs';

const i18nDir = fileURLToPath(new URL('../../../src/i18n/da-DK/', import.meta.url));
const bundled = await build({
  stdin: {
    contents: ['apps', 'app', 'cms', 'dashboard', 'common', 'library', 'text', 'blocks', 'forms']
      .map((name) => `export { ${name} } from './${name}.ts';`)
      .join('\n'),
    resolveDir: i18nDir,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  write: false,
  logLevel: 'silent',
});
const texts = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);
export const {
  apps: da,
  app: daApp,
  cms: daCms,
  dashboard: daDashboard,
  common: daCommon,
  library: daLibrary,
  text: daText,
  blocks: daBlocks,
  forms: daForms,
} = texts;

const enDir = fileURLToPath(new URL('../../../src/i18n/en-US/', import.meta.url));
const enBundled = await build({
  stdin: { contents: "export { blocks } from './blocks.ts';", resolveDir: enDir, loader: 'ts' },
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  write: false,
  logLevel: 'silent',
});
export const { blocks: enBlocks } = await import(
  `data:text/javascript;base64,${Buffer.from(enBundled.outputFiles[0].text).toString('base64')}`
);
export const blocksOf = (lang) => (String(lang).toLowerCase().startsWith('da') ? daBlocks : enBlocks);

const motionBundle = await build({
  entryPoints: [fileURLToPath(new URL('../../../lib/motion.ts', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  write: false,
  logLevel: 'silent',
});
export const { SPRINGS, springCss, isMotionScheme, DEFAULT_SCHEME } = await import(
  `data:text/javascript;base64,${Buffer.from(motionBundle.outputFiles[0].text).toString('base64')}`
);

export const ROOT = `${process.cwd()}/`;
const args = process.argv.slice(2);
const shardAt = args.indexOf('--shard');
export const [SHARD, SHARDS] = shardAt >= 0 ? args[shardAt + 1].split('/').map(Number) : [1, 1];
if (!(SHARDS >= 1 && SHARD >= 1 && SHARD <= SHARDS)) {
  console.error('--shard K/N needs 1 <= K <= N, for example --shard 2/4.');
  process.exit(1);
}
export const LIST_ONLY = args.includes('--list');
const onlyAt = args.indexOf('--only');
export const ONLY = onlyAt >= 0 ? args[onlyAt + 1] : null;
const areasAt = args.indexOf('--areas');
export const AREAS_ARG = areasAt >= 0 ? (args[areasAt + 1] ?? '') : null;
export const DIST = resolve(
  ROOT,
  args.find((a, i) => !a.startsWith('--') && !['--shard', '--only', '--areas'].includes(args[i - 1])) ?? 'dist',
);
if (!existsSync(join(DIST, 'editor/index.html'))) {
  console.error(`There is no built site in ${DIST}. Run npm run build first.`);
  process.exit(1);
}

export const missingIcon = (name) =>
  name
    ? `the icon "${name}" does not exist (a question mark instead): write it in packages/editor/src/icon.tsx`
    : 'an icon is not an SVG file (a question mark instead)';

const PHOSPHOR_OK = [
  {
    d: '<rect x="68" y="72"',
    why: "the text bar's own glyphs (src/icons/text-*.svg, drawn in Phosphor's 256 box, not Phosphor's): the toolbar worker (contextual-toolbar-2) owns the bar; follow-up 2",
  },
];
export const phosphorGlyph = (d) => !PHOSPHOR_OK.some((ok) => d.startsWith(ok.d));
export const PACK = iconPack();
export const PACK_FOLDER = packFolder(PACK);
export const phosphorProblems = (where, d) => glyphProblems(PACK, where, '<svg viewBox="0 0 256 256">', d, (x) => !phosphorGlyph(x));

export const fallbackIcon = (name) =>
  `the icon "${name}" is from the whole of Material Symbols (not in the icon pack in use): give the pack an icon of that name if it is to stay`;

export const problems = [];
const missingOn = new Map();
export const fallbackOn = new Map();
export const fallbackAt = (name, place) => fallbackOn.set(name, new Set([...(fallbackOn.get(name) ?? []), place]));
for (const entry of readdirSync(DIST, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = join(entry.parentPath, entry.name);
  for (const [, name] of readFileSync(file, 'utf8').matchAll(/data-icon-missing="([^"]*)"/g))
    missingOn.set(name, new Set([...(missingOn.get(name) ?? []), `/${relative(DIST, file)}`]));
  for (const [, name] of readFileSync(file, 'utf8').matchAll(/data-icon-fallback="([^"]*)"/g)) fallbackAt(name, `/${relative(DIST, file)}`);
  for (const [, tag, d] of readFileSync(file, 'utf8').matchAll(/(<svg[^>]*viewBox="[^"]*"[^>]*>)<path d="([^"]*)"/g))
    if (SHARD === 1) problems.push(...glyphProblems(PACK, `/${relative(DIST, file)}`, tag, d, (x) => !phosphorGlyph(x)));
}
for (const [name, pages] of SHARD === 1 ? missingOn : []) {
  const shown = [...pages].slice(0, 3).join(', ');
  problems.push(`${shown}${pages.size > 3 ? ` and ${pages.size - 3} more pages` : ''}: ${missingIcon(name)}`);
}

export const { server, site } = await serveBuilt(DIST);

const make = (path, text) => virtualFile(path, text);
export const has = (path) => existsSync(join(ROOT, path)) && readdirSync(join(ROOT, path)).length > 0;
const builtPages = existsSync(join(ROOT, 'src/content/pages'))
  ? readdirSync(join(ROOT, 'src/content/pages'))
      .filter(
        (f) =>
          f.endsWith('.md') &&
          f !== 'home.md' &&
          existsSync(join(DIST, f.slice(0, -3), 'index.html')) &&
          readFileSync(join(DIST, f.slice(0, -3), 'index.html'), 'utf8').includes('data-editor="text"'),
      )
      .sort()
  : [];
export const BUILT_PAGE = `src/content/pages/${builtPages.includes('about.md') ? 'about.md' : (builtPages[0] ?? 'about.md')}`;
export const block = (name, props) => `<div data-block="${name}" data-props="${JSON.stringify(props).replaceAll('"', '&quot;')}"></div>`;
export const LIST_PAGE = [
  '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n',
  block('list', {
    items: [
      { icon: 'schedule', title: 'One', text: 'First' },
      { icon: 'info', title: 'Two', text: 'Second' },
    ],
  }),
  block('expand', { items: [{ title: 'Row', text: 'Text' }] }),
  block('expand', { design: 'segmented', faq: true, items: [{ title: 'Why?', text: 'Because.' }] }),
].join('\n\n');
export const PAGE_SOURCE = '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n\n## Tinted\n\nTinted text.\n';
export const FIXTURE_PAGE = 'Check page';
make(
  'src/content/pages/zz-check-page.md',
  `---\ntitle: "${FIXTURE_PAGE}"\n---\n\n# ${FIXTURE_PAGE}\n\nMade by check:screens, never saved.\n`,
);
export const UNLISTED_POST = existsSync(join(ROOT, 'src/content/blog/not-on-the-blog.md'))
  ? 'A post only for those with the link'
  : 'Check post only for those with the link';
make('src/content/blog/zz-check-post.md', `---\ntitle: "Check post"\ndate: 2026-01-01\n---\n\nMade by check:screens, never saved.\n`);
make(
  'src/content/blog/zz-check-unlisted.md',
  `---\ntitle: "${UNLISTED_POST}"\ndate: 2026-01-02\nunlisted: true\n---\n\nMade by check:screens, never saved.\n`,
);
for (const list of ['highlights', 'testimonials'])
  if (!has(`src/data/${list}`)) {
    const from = fileURLToPath(new URL(`../../../demo/src/data/${list}/`, import.meta.url));
    for (const name of readdirSync(from)) make(`src/data/${list}/${name}`, readFileSync(join(from, name), 'utf8'));
  }

{
  let blocks = {};
  try {
    blocks = JSON.parse(readFileSync(join(ROOT, 'src/data/blocks.json'), 'utf8'));
  } catch {}
  if (!blocks.buttons?.items?.length)
    make(
      'src/data/blocks.json',
      JSON.stringify({
        ...blocks,
        buttons: { ...blocks.buttons, items: [{ label: '', to: 'booking', kind: 'filled', icon: 'arrow_forward' }] },
      }),
    );
}

export const browser = LIST_ONLY ? null : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
export const shots = process.env.SCREENS_DIR || join(tmpdir(), 'morpheme-screens');
mkdirSync(shots, { recursive: true });
export const opened = new Set();

export const settingsRows = () =>
  [...document.querySelectorAll('main a.mo-list__item-container')].map((a) => ({
    href: a.getAttribute('href'),
    text: a.innerText.trim().split('\n')[0],
  }));
export const shownItems = (selector) =>
  [...document.querySelectorAll(selector)]
    .map((e) => ({ href: e.getAttribute('href'), text: e.innerText.trim(), tag: e.tagName, ...e.getBoundingClientRect().toJSON() }))
    .filter((e) => e.width > 0 && e.height > 0);
