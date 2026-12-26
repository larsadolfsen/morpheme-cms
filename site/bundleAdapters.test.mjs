import { strict as assert } from 'node:assert';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const PACKAGE = '@morphemecms/cms/';
const pkg = new URL('../', import.meta.url);
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith(PACKAGE) ? next(new URL(specifier.slice(PACKAGE.length), pkg).href, context) : next(specifier, context),
});

const site = mkdtempSync(join(tmpdir(), 'site-'));
mkdirSync(join(site, 'src/data'), { recursive: true });
writeFileSync(join(site, 'src/data/theme.json'), JSON.stringify({ theme: 'saturn' }));
symlinkSync(join(process.cwd(), 'node_modules'), join(site, 'node_modules'));
process.chdir(site);
const { BUNDLE_ADAPTERS, themePlugin } = await import('./theme.mjs');

const exported = (file) =>
  [...readFileSync(file, 'utf8').matchAll(/export (?:const|function|async function) (?:\{([^}]+)\}|(\w+))|export \{([^}]+)\}/g)]
    .flatMap((m) =>
      m[2]
        ? [m[2]]
        : (m[1] ?? m[3]).split(',').map((name) =>
            name
              .trim()
              .split(/\s+as\s+/)
              .at(-1),
          ),
    )
    .sort();

test('a bundle gets the same names from each adapter as Node does from the module it replaces', () => {
  for (const [node, { file }] of Object.entries(BUNDLE_ADAPTERS)) assert.deepEqual(exported(file), exported(node), file);
});

const environmentOf = (name, conditions = []) => ({ name, config: { resolve: { conditions } } });
const DEV_WORKER = { command: 'serve', conditions: ['workerd', 'worker', 'module', 'browser'] };

const resolution = async (node, source, { command = 'build', environment = 'ssr', conditions } = {}) => {
  const plugin = themePlugin();
  plugin.config({}, { command });
  return plugin.resolveId.call(
    { environment: environmentOf(environment, conditions), resolve: async () => ({ id: node }) },
    source,
    '/site/src/x.ts',
    {},
  );
};
const adapterOf = (name) => Object.entries(BUNDLE_ADAPTERS).find(([node]) => node.endsWith(name));

test('a bundle takes the adapter wherever the Node module is imported, and nothing else is changed', async () => {
  const [node, { file }] = adapterOf('siteConfig.mjs');
  assert.equal(await resolution(node, './siteConfig.mjs'), file);
  assert.equal(await resolution(node, '@morphemecms/cms/site/siteConfig.mjs', { command: 'serve', environment: 'prerender' }), file);
  assert.equal(await resolution('/elsewhere/siteConfig.mjs', './siteConfig.mjs'), null);
});

test('an installed package gets the adapter in the dev server, where Vite adds a version to its files', async () => {
  const [node, { file }] = adapterOf('siteConfig.mjs');
  assert.equal(await resolution(`${node}?v=1a2b3c4d`, './siteConfig.mjs', { command: 'serve' }), file);
});

test('the dev server that runs the Worker takes what the built Worker takes', async () => {
  for (const [node, { file }] of Object.entries(BUNDLE_ADAPTERS)) {
    assert.equal(await resolution(node, node, DEV_WORKER), file);
    assert.equal(
      await resolution(node, node, { ...DEV_WORKER, environment: 'prerender' }),
      adapterOf('siteConfig.mjs')[0] === node ? file : null,
    );
  }
});

test('the Worker takes the text renderer without shiki; the pages made at build time and a dev server in Node keep shiki', async () => {
  const [node, { file }] = adapterOf('inline.ts');
  assert.equal(await resolution(node, '@morphemecms/cms/lib/inline'), file);
  assert.equal(await resolution(node, '../lib/inline', { environment: 'prerender' }), null);
  assert.equal(await resolution(node, '../lib/inline', { command: 'serve' }), null);
});

const symbols = async ({ command, environment, conditions }) => {
  const plugin = themePlugin();
  plugin.config({}, { command });
  return plugin.load.call({ environment: environmentOf(environment, conditions) }, '\0virtual:material-symbols-ssr', { ssr: true });
};

test('the Worker has none of Material Symbols in its bundle; the pages made at build time and the dev server draw any icon', async () => {
  assert.equal(await symbols({ command: 'build', environment: 'ssr' }), 'export default {};');
  assert.match(
    await symbols({ command: 'build', environment: 'prerender' }),
    /^export default \{"\/node_modules\/@material-symbols\/svg-400\/outlined\/10k-fill\.svg"/,
  );
  assert.match(await symbols({ command: 'serve', environment: 'ssr' }), /outlined\/10k-fill\.svg/);
  assert.match(await symbols({ ...DEV_WORKER, environment: 'ssr' }), /outlined\/10k-fill\.svg/);
});

test('the Worker reads the picture data from the build; the pages made at build time and a dev server in Node read the folder', async () => {
  const [node, { file }] = adapterOf('imageData.mjs');
  assert.equal(await resolution(node, './imageData.mjs'), file);
  assert.equal(await resolution(node, './imageData.mjs', { environment: 'prerender' }), null);

  mkdirSync(join(site, 'src/data/files'), { recursive: true });
  mkdirSync(join(site, 'src/site'), { recursive: true });
  writeFileSync(join(site, 'src/site/config.ts'), 'export const config = {};');
  writeFileSync(join(site, 'src/data/image-manifest.json'), JSON.stringify({ '/a.jpg': { width: 4, height: 3, variants: [] } }));
  writeFileSync(join(site, 'src/data/files/a.json'), '{"src":"/a.jpg"}');
  writeFileSync(join(site, 'src/data/files/note.txt'), 'not a record');
  const plugin = themePlugin();
  const module = await plugin.load.call({}, '\0virtual:image-data', {});
  assert.deepEqual(JSON.parse(module.replace(/^export default |;$/g, '')), {
    manifest: { '/a.jpg': { width: 4, height: 3, variants: [] } },
    folder: 'src/data/files',
    files: [{ path: 'src/data/files/a.json', oid: '', text: '{"src":"/a.jpg"}' }],
  });
});

test("the Worker reads the video's play button and stills from the build; the pages made at build time read the folder", async () => {
  const [node, { file }] = adapterOf('videoFiles.mjs');
  assert.equal(await resolution(node, './videoFiles.mjs'), file);
  assert.equal(await resolution(node, './videoFiles.mjs', { environment: 'prerender' }), null);

  mkdirSync(join(site, 'public/images/_video'), { recursive: true });
  writeFileSync(join(site, 'public/images/_video/youtube-abc-960.webp'), 'x');
  const plugin = themePlugin();
  const module = await plugin.load.call({}, '\0virtual:video-data', {});
  const data = JSON.parse(module.replace(/^export default |;$/g, ''));
  assert.deepEqual(data.stills, ['youtube-abc-960.webp']);
  assert.match(data.play, /^<svg/);
});

test('the Worker reads the internal links from the build; the pages made at build time read the folder', async () => {
  const [node, { file }] = adapterOf('autolinkData.mjs');
  assert.equal(await resolution(node, './autolinkData.mjs'), file);
  assert.equal(await resolution(node, './autolinkData.mjs', { environment: 'prerender' }), null);

  mkdirSync(join(site, 'src/content/pages'), { recursive: true });
  mkdirSync(join(site, 'src/content/blog'), { recursive: true });
  writeFileSync(join(site, 'src/data/internal-links.json'), '{"maxPerPage":3}');
  writeFileSync(
    join(site, 'src/content/pages/about.md'),
    '---\ntitle: "About"\nkeyword: "story"\nkeywords: "a, b"\nstatus: draft\n---\n\nHi\n',
  );
  writeFileSync(join(site, 'src/content/blog/post.md'), '---\ntitle: "Post"\nkeyword: "news"\n---\n\nHi\n');
  const plugin = themePlugin();
  const module = await plugin.load.call({}, '\0virtual:autolink-data', {});
  assert.deepEqual(JSON.parse(module.replace(/^export default |;$/g, '')), {
    links: { maxPerPage: 3 },
    standard: {},
    entries: [
      { href: '/about/', keyword: 'story', keywords: 'a, b', status: 'draft' },
      { href: '/post/', keyword: 'news' },
    ],
  });
});

test("the Worker draws a page in the site's colours; the pages made at build time run the apps' page colours", async () => {
  const [node, { file }] = adapterOf('pageColors.ts');
  assert.equal(await resolution(node, './pageColors'), file);
  assert.equal(await resolution(node, '@morphemecms/cms/site/pageColors', { environment: 'prerender' }), null);
  assert.equal(await resolution(node, '@morphemecms/cms/site/pageColors', { command: 'serve' }), null);
});
