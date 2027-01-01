import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { inRequest, tagsRead } from '../requestOnce.mjs';
import { pageTags, tagsToClear } from './cacheTags.mjs';
import { sqliteConnection } from './connection.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { lazyGateway } from './lazyGateway.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { canBeBuilt, entriesWithRows, headerRows, readAt, readingWithFiles } from './pageBody.mjs';
import { openStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const CONTENT = new URL('../../demo/src/content/pages/', import.meta.url);

test('a page from the database comes out as its file once its blocks are loaded, and a block no renderer knows is left out', async () => {
  const slug = 'blocks-cards';
  const source = await readFile(new URL(`${slug}.md`, CONTENT), 'utf8');
  const media = new Map();
  const { documents } = documentsFromMarkdown(source, { kind: 'page', slug, newId: idMaker(new Set()), media });
  const all = [...documents, ...media.values()].map((document) => ({ creativeWorkStatus: 'Published', ...document }));
  const [stored] = all;
  const unknown = { '@id': 'unknown1', '@type': 'WebPageElement', componentType: 'Unheard', creativeWorkStatus: 'Published' };
  const typed = `::block{#${stored['@id']}}\n\n::block{#nowhere}`;
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    [{ ...stored, text: `${stored.text}\n\n::block{#unknown1}\n\n${typed}` }, ...all.slice(1), unknown].map((document) => ({
      document,
      openedAt: null,
    })),
  );
  for (const document of [...all, unknown]) await gateway.publish(writer, document['@id']);

  const [entry] = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
  assert.doesNotMatch(entry.body, /data-block=/);
  await entry.load();
  const file = markdownFromDocuments(stored, new Map(all.map((row) => [row['@id'], row])), { slug });
  assert.ok(entry.body.endsWith(typed), 'a line for no block is text');
  assert.ok(file.endsWith(`\n\n${entry.body.slice(0, -typed.length).trimEnd()}\n`), 'the text is the file text');
  assert.equal(entry.data.title, stored.name);
  assert.equal(entry.data.path, stored.url);
});

test('a card image with its own alt text, an image of a Media block with its own caption, and a decorative image are on the page', async () => {
  const record = { '@type': 'ImageObject', '@id': 'm1', contentUrl: '/media/lasagne.jpg', description: 'A lasagne' };
  const item = { '@type': 'Thing', name: 'Dinner', image: { '@id': 'm1', description: 'Our lasagne' } };
  const cards = {
    '@type': 'ItemList',
    '@id': 'b1',
    componentType: 'FilledCard',
    itemListElement: [{ '@type': 'ListItem', '@id': 'e1', item }],
  };
  const media = {
    ...cards,
    '@id': 'b2',
    itemListElement: [
      { '@type': 'ListItem', '@id': 'e2', item: { '@type': 'ImageObject', '@id': 'm1', caption: 'Lunch', keywords: ['harbor'] } },
      { '@type': 'ListItem', '@id': 'e4', item: { '@type': 'ImageObject', '@id': 'm2' } },
    ],
  };
  const untold = { '@type': 'ImageObject', '@id': 'm2', contentUrl: '/media/soup.jpg' };
  const decorative = {
    ...cards,
    '@id': 'b3',
    itemListElement: [{ '@type': 'ListItem', '@id': 'e3', item: { ...item, image: { '@id': 'm1', decorative: true } } }],
  };
  const page = { '@type': 'WebPage', '@id': 'p1', url: '/menu/', name: 'Menu', text: '::block{#b1}\n\n::block{#b2}\n\n::block{#b3}' };
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const documents = [record, untold, cards, media, decorative, page];
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  for (const document of documents) await gateway.publish(writer, document['@id']);
  const [entry] = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
  await entry.load();
  const [card, picture, plain] = entry.body.split('\n\n');
  assert.match(card, /\/media\/lasagne\.jpg.*Our lasagne/);
  assert.match(picture, /\/media\/lasagne\.jpg/);
  assert.match(picture, /Lunch/);
  assert.match(picture, /\/media\/soup\.jpg/);
  assert.match(plain, /\/media\/lasagne\.jpg/);
  assert.doesNotMatch(plain, /A lasagne/);
});

const FILES = ['/about/', '/draft/', '/moved-from/', '/only-a-file/'];
const options = { type: 'WebPage', addressOf: (file) => file.data.path };
const files = () => FILES.map((path) => ({ id: path.slice(1, -1), data: { path }, body: 'From a file' }));

test('a published row takes its file’s place, and a row of any status hides the file at its address, an old one too', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const page = (id, url, more) => ({ document: { '@type': 'WebPage', '@id': id, url, name: id, ...more }, openedAt: null });
  await gateway.save(writer, [
    page('p1', '/about/', { text: 'From a row' }),
    page('p2', '/draft/'),
    page('p3', '/moved-to/', { previousUrls: [{ url: '/moved-from/' }] }),
  ]);
  await gateway.publish(writer, 'p1');

  const entries = await entriesWithRows(gateway, files(), options);
  assert.deepEqual(
    entries.map(({ id, data, body }) => [id, data.path, body]),
    [
      ['only-a-file', '/only-a-file/', 'From a file'],
      ['about', '/about/', 'From a row'],
    ],
  );
});

test('a site with no database has its files as they are', async () => {
  const none = lazyGateway(async () => undefined);
  assert.deepEqual(await entriesWithRows(none, files(), options), files());
});

test('a dynamic list reads the rows and the files no row holds as one list, newest first', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const post = (id, url) => ({ document: { '@type': 'BlogPosting', '@id': id, url, name: id }, openedAt: null });
  await gateway.save(writer, [post('p1', '/row/'), post('p2', '/draft/')]);
  await gateway.publish(writer, 'p1');
  const found = ['/draft/', '/file/'].map((url) => ({ '@id': url, url, datePublished: '2020-01-01' }));
  const reading = readingWithFiles(gateway, { list: async () => ({ ok: true, value: found }) });

  const listed = await reading.list({ kind: 'visitor' }, { type: 'BlogPosting' });
  assert.deepEqual(
    listed.value.map((document) => document.url),
    ['/row/', '/file/'],
  );
});

test('a publish clears the drawn pages that show what changed, and no others', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  let cleared;
  const gateway = gatewayStorage(storage, {
    onLiveChange: async (ids) => void (cleared = tagsToClear(ids, await storage.urls(null, ids))),
  });
  const row = (id, url, type = 'WebPage') => ({ document: { '@type': type, '@id': id, url, name: id }, openedAt: null });
  await gateway.save(writer, [row('p1', '/about/'), row('p2', '/about/team/'), row('p3', '/contact/'), row('b1', '/news/', 'BlogPosting')]);
  for (const id of ['p1', 'p2', 'p3', 'b1']) await gateway.publish(writer, id);

  const drawn = (...lookups) =>
    inRequest(async () => {
      const entries = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
      for (const path of lookups)
        await readAt(
          path,
          entries.find((each) => each.data.path === path),
        )?.load();
      return pageTags(tagsRead());
    });
  const list = () =>
    inRequest(async () => {
      await readingWithFiles(gateway, { list: async () => ({ ok: true, value: [] }) }).list({ kind: 'visitor' }, { type: 'BlogPosting' });
      return pageTags(tagsRead());
    });
  const pages = {
    about: await drawn('/about/'),
    child: await drawn('/about/team/', '/about/'),
    contact: await drawn('/contact/'),
    missing: await drawn('/soon/'),
    list: await list(),
  };
  const shownAgain = async (id) => {
    await gateway.publish(writer, id);
    return Object.keys(pages).filter((name) => pages[name].some((tag) => cleared.includes(tag)));
  };

  assert.deepEqual(await shownAgain('p3'), ['contact', 'list']);
  assert.deepEqual(await shownAgain('b1'), ['list']);
  assert.deepEqual(await shownAgain('p1'), ['about', 'child', 'list']);
  assert.deepEqual(await shownAgain('site'), ['about', 'child', 'contact', 'missing', 'list']);
  await gateway.save(writer, [row('p4', '/soon/')]);
  assert.deepEqual(await shownAgain('p4'), ['missing', 'list']);
});

test('a page shows its own header, else the site’s default, and never a header that is not published', async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const header = (id, text) => ({ '@type': 'WPHeader', '@id': id, name: id, text: `::block{#${text}}`, source: { '@id': 'm1' } });
  const bar = (id, center) => ({ '@type': 'WebPageElement', '@id': id, componentType: 'SmallAppBar', center });
  const documents = [
    { ...(await gateway.get(writer, { id: 'site' })).value, '@type': 'WebSite', '@id': 'site', header: { '@id': 'main' } },
    header('main', 'bar1'),
    header('second', 'bar2'),
    header('draft', 'bar2'),
    bar('bar1', 'First'),
    bar('bar2', 'Second'),
  ];
  await gateway.save(
    writer,
    documents.map((document) => ({ document, openedAt: document.dateModified ?? null })),
  );
  for (const id of ['site', 'main', 'second', 'bar1', 'bar2']) await gateway.publish(writer, id);
  const drawn = async (pageHeader) => {
    const found = await headerRows(gateway, pageHeader);
    return found.rows.get(found.header.text.match(/#(\w+)/)[1]).center;
  };
  assert.equal(await drawn(undefined), 'First');
  assert.equal(await drawn('second'), 'Second');
  assert.equal(await drawn('draft'), 'First');
  assert.equal(await drawn('missing'), 'First');
  assert.ok((await inRequest(async () => (await drawn(), tagsRead()))).includes('m1'));
});

test('a page is left out of a build only when its address cannot be a file or be opened', () => {
  for (const path of ['/', '/about/', '/a b/', '/æøå/blog-1/', '/a+b&c/', '/blog/tags/Node.js/']) assert.ok(canBeBuilt(path), path);
  for (const path of ['/../outside/', '/x/%2e%2e/outside/', '/50%/', '/a//b/', '/q?x=1/', '/h#y/', `/${'æ'.repeat(140)}/`])
    assert.ok(!canBeBuilt(path), path);
  for (const path of [
    '/about.html/',
    '/a/index.html/',
    '/cafe\u0301/',
    '/a\0b/',
    '/a\tb/',
    '/a\u2028b/',
    '/a\u2029b/',
    '/plain',
    `/${'a/'.repeat(600)}`,
  ])
    assert.ok(!canBeBuilt(path), JSON.stringify(path));
});
