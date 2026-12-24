import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { lazyGateway } from './lazyGateway.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { entriesWithRows, readingWithFiles } from './pageBody.mjs';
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
  const unknown = { '@id': 'unknown1', '@type': 'Unheard', creativeWorkStatus: 'Published' };
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    [{ ...stored, text: `${stored.text}\n\n::block{#unknown1}` }, ...all.slice(1), unknown].map((document) => ({
      document,
      openedAt: null,
    })),
  );
  for (const document of [...all, unknown]) await gateway.publish(writer, document['@id']);

  const [entry] = await entriesWithRows(gateway, [], { type: 'WebPage', addressOf: () => '' });
  assert.doesNotMatch(entry.body, /data-block=/);
  await entry.load();
  const file = markdownFromDocuments(stored, new Map(all.map((row) => [row['@id'], row])), { slug });
  assert.ok(file.endsWith(`\n\n${entry.body.trimEnd()}\n`), 'the text is the file text');
  assert.equal(entry.data.title, stored.name);
  assert.equal(entry.data.path, stored.url);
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
