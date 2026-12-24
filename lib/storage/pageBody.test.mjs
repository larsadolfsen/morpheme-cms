import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { LISTS_TAG } from './cacheTags.mjs';
import { sqliteConnection } from './connection.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { lazyGateway } from './lazyGateway.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { entriesWithRows, pageFromDocument } from './pageBody.mjs';
import { openStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const CONTENT = new URL('../../demo/src/content/pages/', import.meta.url);

test('a page from the database comes out as its file: the same text with its blocks, the same fields, the rows it read as tags', async () => {
  const slug = 'blocks-cards';
  const source = await readFile(new URL(`${slug}.md`, CONTENT), 'utf8');
  const media = new Map();
  const { documents } = documentsFromMarkdown(source, { kind: 'page', slug, newId: idMaker(new Set()), media });
  const all = [...documents, ...media.values()].map((document) => ({ creativeWorkStatus: 'Published', ...document }));
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  await gateway.save(
    writer,
    all.map((document) => ({ document, openedAt: null })),
  );
  for (const document of all) await gateway.publish(writer, document['@id']);

  const [stored] = all;
  const { data, body, tags } = await pageFromDocument(gateway, stored);
  const rows = new Map(all.map((row) => [row['@id'], row]));
  const file = markdownFromDocuments(stored, rows, { slug });
  assert.equal(`---\n${''}`, file.slice(0, 4));
  assert.ok(file.endsWith(`\n\n${body}\n`), 'the text is the file text');
  assert.equal(data.title, stored.name);
  assert.equal(data.path, stored.url);
  assert.equal(data.order, stored.position ?? 0);
  assert.match(body, /data-block=/);
  for (const id of [...(stored.text ?? '').matchAll(/::block\{#([^}]+)\}/g)].map((match) => match[1])) assert.ok(tags.includes(id));
});

test('only a page whose list reads a content type is cleared by every change, not one that reads one menu', async () => {
  const block = (source) => ({ '@id': 'b1', '@type': 'ItemList', componentType: 'StandardList', entryMode: 'dynamic', source });
  const page = { '@id': 'p1', '@type': 'WebPage', url: '/x/', name: 'X', text: '::block{#b1}' };
  const tagsOf = async (source) => (await pageFromDocument({ list: async () => ({ ok: true, value: [block(source)] }) }, page)).tags;
  assert.ok((await tagsOf('/blog/')).includes(LISTS_TAG));
  assert.ok(!(await tagsOf({ '@id': 'menu' })).includes(LISTS_TAG));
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
