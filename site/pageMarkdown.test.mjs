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
const { responsive, shareImage } = await import('./images.mjs');
const { gatewayStorage } = await import('../lib/gateway/storage.mjs');
const { inRequest, tagsRead } = await import('../lib/requestOnce.mjs');
const { sqliteConnection } = await import('../lib/storage/connection.mjs');
const { blockHtml } = await import('../lib/blocks.mjs');
const { documentsFromMarkdown, idMaker } = await import('../lib/storage/markdownImport.mjs');
const { drawable, entriesWithRows } = await import('../lib/storage/pageBody.mjs');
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

test('an uploaded image gets the smaller sizes of its media record wherever a page has it, cropped or not', async () => {
  const at = (file) => `/media/2026/12/a-${file}`;
  const encoding = [480, 800].map((width) => ({ '@type': 'ImageObject', contentUrl: at(`m1-${width}.webp`), width, height: width / 2 }));
  const sized = { '@type': 'ImageObject', '@id': 'm1', contentUrl: at('m1.jpg'), width: 1000, height: 500, encoding };
  const unsized = { '@type': 'ImageObject', '@id': 'm2', contentUrl: at('m2.jpg') };
  const cropped = `${at('m1.jpg')}#format=3:2&crop=0,0,50,50`;
  const bodies = {
    card: blockHtml('cards', { media: 'image', items: [{ title: 'A', image: at('m1.jpg'), alt: 'A market' }] }),
    crop: blockHtml('cards', { media: 'image', items: [{ title: 'A', image: cropped }] }),
    media: blockHtml('carousel', { items: [{ itemType: 'ImageObject', image: at('m1.jpg') }] }),
    text: `![A market](${at('m1.jpg')})\n\n![A street](${at('m2.jpg')})`,
  };
  const media = new Map([sized, unsized].map((record) => [record.contentUrl, record]));
  const newId = idMaker(new Set(['m1', 'm2']));
  const pages = Object.entries(bodies).map(([slug, body]) =>
    documentsFromMarkdown(`---\ntitle: ${slug}\npath: /${slug}/\n---\n\n${body}\n`, { kind: 'page', slug, newId, media }),
  );
  const copy = { ...sized, '@id': 'copy', encoding: [{ ...encoding[0], contentUrl: 'https://example.org/x.webp' }] };
  const other = { '@type': 'WebPage', '@id': 'p8', url: '/other/', name: 'Other', image: { '@id': 'copy' } };
  const documents = [...media.values(), ...pages.flatMap((page) => page.documents), copy, other];
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const writer = { kind: 'account', id: 'u5n2' };
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  for (const {
    documents: [page],
  } of pages)
    await gateway.publish(writer, page['@id']);
  await gateway.publish(writer, 'p8');

  const lookups = [];
  const counted = {
    ...gateway,
    list: (reader, query) => {
      if (query.type === 'ImageObject') lookups.push(query);
      return gateway.list(reader, query);
    },
  };
  const srcset = `${at('m1-480.webp')} 480w, ${at('m1-800.webp')} 800w, ${at('m1.jpg')} 1000w`;
  for (const slug of Object.keys(bodies))
    await inRequest(async () => {
      const entries = await entriesWithRows(counted, [], { type: 'WebPage', addressOf: () => '' });
      const page = entries.find((entry) => entry.data.path === `/${slug}/`);
      assert.deepEqual(responsive(at('m1.jpg')), {}, slug);
      await page.load();
      assert.deepEqual(responsive(at('m1.jpg')), { srcset, width: 1000, height: 500 }, slug);
      assert.deepEqual(responsive(at('m2.jpg')), {}, slug);
      assert.ok(tagsRead().includes('m1'), slug);
      assert.equal(lookups.splice(0).length, ['card', 'media'].includes(slug) ? 0 : 1, slug);
      const html = await pageHtml(page.body);
      if (slug === 'text') assert.ok(html.includes(`srcset="${srcset}"`), html);
    });

  const featured = { '@type': 'WebPage', '@id': 'p9', url: '/featured/', name: 'Featured', image: { '@id': 'm1' } };
  await gateway.save(writer, [{ document: featured, openedAt: null }]);
  await gateway.publish(writer, 'p9');
  await inRequest(async () => {
    const entries = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
    await entries.find((entry) => entry.data.path === '/text/').load();
    assert.ok(tagsRead().includes('m1'), 'an image another page shows too');
  });
});

test('a page kept as a file shows an uploaded image with the sizes of its media record and the alt text of the page', async () => {
  const src = '/media/2026/12/pier-k3p9x.jpg';
  const encoding = [{ '@type': 'ImageObject', contentUrl: '/media/2026/12/pier-k3p9x-480.webp', width: 480, height: 240 }];
  const image = { '@type': 'ImageObject', '@id': 'k3p9x', contentUrl: src, width: 1000, height: 500, encoding, description: 'A pier' };
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const writer = { kind: 'account', id: 'u5n2' };
  await gateway.save(writer, [{ document: image, openedAt: null }]);
  await gateway.publish(writer, 'k3p9x');

  const files = [
    { data: { path: '/pier/' }, body: `![Our pier](${src})` },
    { data: { path: '/about/' }, body: 'Hello' },
  ];
  const drawn = () =>
    inRequest(async () => {
      const entries = await entriesWithRows(gateway, files, { type: 'WebPage', addressOf: ({ data }) => data.path });
      const [page, plain] = entries.map((entry) => drawable(gateway, entry));
      assert.equal(plain, files[1]);
      await page.load();
      return { html: await pageHtml(page.body), tags: tagsRead() };
    });
  const { html, tags } = await drawn();
  assert.match(html, /srcset="\/media\/2026\/12\/pier-k3p9x-480\.webp 480w, \/media\/2026\/12\/pier-k3p9x\.jpg 1000w"/);
  assert.match(html, /width="1000" height="500"/);
  assert.match(html, /alt="Our pier"/);
  assert.ok(tags.includes('k3p9x'));

  await inRequest(async () => {
    const posts = [{ data: { image: src }, body: 'Hello' }];
    await entriesWithRows(gateway, posts, { type: 'BlogPosting', addressOf: () => '/first/' });
    assert.equal(responsive(src).width, 1000, 'a list of posts shows it before a post is opened');
    assert.deepEqual(shareImage(src), { src, width: 1000, height: 500, type: 'image/jpeg' });
  });
});
