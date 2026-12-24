import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { LISTS_TAG } from './cacheTags.mjs';
import { sqliteConnection } from './connection.mjs';
import { markdownFromDocuments } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { pageFromDocument } from './pageBody.mjs';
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

test('only a page whose list fills itself is cleared by every change, not one with menu tabs', async () => {
  const block = (componentType) => ({ '@id': 'b1', '@type': 'ItemList', componentType, entryMode: 'dynamic', source: '/blog/' });
  const page = { '@id': 'p1', '@type': 'WebPage', url: '/x/', name: 'X', text: '::block{#b1}' };
  const tagsOf = async (componentType) => (await pageFromDocument({ list: async () => ({ ok: true, value: [block(componentType)] }) }, page)).tags;
  assert.ok((await tagsOf('StandardList')).includes(LISTS_TAG));
  assert.ok(!(await tagsOf('MenuTabs')).includes(LISTS_TAG));
});
