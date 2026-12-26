import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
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
mkdirSync(join(site, 'src/site'), { recursive: true });
writeFileSync(join(site, 'src/site/config.ts'), 'export const config = { booking: { thanks: [] } };');
mkdirSync(join(site, 'src/data'), { recursive: true });
mkdirSync(join(site, 'src/content/pages'), { recursive: true });
writeFileSync(join(site, 'src/data/internal-links.json'), '{"maxPerPage":3}');
writeFileSync(
  join(site, 'src/data/image-manifest.json'),
  JSON.stringify({ '/images/a.jpg': { width: 800, height: 600, variants: [{ src: '/images/a-400.webp', w: 400 }] } }),
);
writeFileSync(join(site, 'src/content/pages/about.md'), '---\ntitle: "About"\nkeyword: "our story"\n---\n\nHi\n');
symlinkSync(join(process.cwd(), 'node_modules'), join(site, 'node_modules'));
process.chdir(site);

const { createMarkdownProcessor } = await import('@astrojs/markdown-remark');
const { pageHtml } = await import('./pageMarkdown.mjs');
const { rehypePlugins, remarkPlugins } = await import('./markdownPlugins.mjs');
const { responsive } = await import('./images.mjs');
const { gatewayStorage } = await import('../lib/gateway/storage.mjs');
const { inRequest } = await import('../lib/requestOnce.mjs');
const { sqliteConnection } = await import('../lib/storage/connection.mjs');
const { entriesWithRows } = await import('../lib/storage/pageBody.mjs');
const { openStorage } = await import('../lib/storage/storage.mjs');

const build = createMarkdownProcessor({ syntaxHighlight: false, remarkPlugins, rehypePlugins: rehypePlugins() });
const atBuild = async (markdown, frontmatter) => (await (await build).render(markdown, { frontmatter })).code.trim();

test('a page text comes out the same from the Worker and from the build', async () => {
  const text = [
    '# Welcome',
    '- [x] done\n- [ ] to do',
    '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="A video"></iframe>',
    '![A picture](/images/a.jpg)',
    'Some "quoted" text -- read our story.',
    '| a | b |\n| - | - |\n| 1 | 2 |',
    '<script>alert(1)</script>',
  ].join('\n\n');
  const frontmatter = { path: '/welcome/' };
  const html = await pageHtml(text, { frontmatter });
  assert.equal(html, await atBuild(text, frontmatter));
  assert.match(html, /<a href="\/about\/"[^>]*>our story<\/a>/);
  assert.match(html, /<h1 id="welcome">/);
  assert.match(html, /srcset="\/images\/a-400.webp 400w/);
  assert.doesNotMatch(html, /<script/);
});

test('an uploaded image on a page gets the smaller sizes of its media record, and one without a size gets none', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const writer = { kind: 'account', id: 'u5n2' };
  const at = (file) => `/media/2026/12/${file}`;
  const encoding = [480, 800].map((width) => ({ '@type': 'ImageObject', contentUrl: at(`m1-${width}.webp`), width, height: width / 2 }));
  const documents = [
    { '@type': 'ImageObject', '@id': 'm1', contentUrl: at('m1.jpg'), width: 1000, height: 500, encoding },
    { '@type': 'ImageObject', '@id': 'm2', contentUrl: at('m2.jpg'), width: 90, height: 60 },
    { '@type': 'ImageObject', '@id': 'm3', contentUrl: at('m3.jpg') },
    { '@type': 'ItemList', '@id': 'b1', itemListElement: ['m1', 'm3'].map((id) => ({ '@type': 'ListItem', image: { '@id': id } })) },
    { '@type': 'WebPage', '@id': 'p1', url: '/photos/', name: 'Photos', image: { '@id': 'm2' }, text: '::block{#b1}' },
  ];
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  for (const document of documents) await gateway.publish(writer, document['@id']);

  await inRequest(async () => {
    const [page] = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
    await page.load();
    const srcset = `${at('m1-480.webp')} 480w, ${at('m1-800.webp')} 800w, ${at('m1.jpg')} 1000w`;
    assert.deepEqual(responsive(at('m1.jpg')), { srcset, width: 1000, height: 500 });
    assert.deepEqual(responsive(at('m2.jpg')), { srcset: `${at('m2.jpg')} 90w`, width: 90, height: 60 });
    assert.deepEqual(responsive(at('m3.jpg')), {});
    const html = await pageHtml(`![A market](${at('m1.jpg')})`);
    assert.ok(html.includes(`srcset="${srcset}"`), html);
    assert.match(html, /width="1000" height="500"/);
  });
});
