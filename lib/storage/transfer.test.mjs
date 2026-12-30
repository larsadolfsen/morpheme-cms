import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { openStorage } from './storage.mjs';
import { exportDocuments, importDocuments } from './transfer.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', creativeWorkStatus: 'Published' };
const draft = { '@type': 'WebPage', '@id': 'p4d2x', url: '/soon/', name: 'Soon', creativeWorkStatus: 'Draft' };
const consent = { '@type': 'AgreeAction', '@id': 'a9c3', creativeWorkStatus: 'Published' };

const open = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  return gatewayStorage(storage);
};

test('an export moves to a new site with drafts still hidden, and leaves private documents out', async () => {
  const from = await open();
  await from.save(
    writer,
    [page, draft, consent].map((document) => ({ document, openedAt: null })),
  );
  await from.publish(writer, 'p3k9w');
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));

  const before = (await from.list(writer, {})).value.length;
  assert.equal(await exportDocuments(from, folder), before - 1);
  assert.deepEqual((await readdir(folder)).includes('a9c3.json'), false);
  assert.equal(JSON.parse(await readFile(join(folder, 'p3k9w.json'), 'utf8')).name, 'Pricing');

  const to = await open();
  await importDocuments(to, folder);
  assert.equal((await to.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
  assert.equal((await to.get(visitor, { url: '/soon/' })).value, null);
  assert.equal((await to.get(writer, { url: '/soon/' })).value.name, 'Soon');
});

test('importing again over saved documents changes them without a conflict', async () => {
  const site = await open();
  await site.save(writer, [{ document: page, openedAt: null }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(site, folder);
  await importDocuments(site, folder);
  assert.equal((await site.get(writer, { id: 'p3k9w' })).ok, true);
});

test('--private adds private documents to the export', async () => {
  const site = await open();
  await site.save(writer, [{ document: consent, openedAt: null }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(site, folder, { includePrivate: true });
  assert.equal((await readdir(folder)).includes('a9c3.json'), true);
});

test('a live page with unpublished edits stays live as it was, and its edits come back as a draft', async () => {
  const from = await open();
  const { value } = await from.save(writer, [{ document: page, openedAt: null }]);
  await from.publish(writer, 'p3k9w');
  await from.save(writer, [{ document: { ...page, name: 'Half written', creativeWorkStatus: 'Draft' }, openedAt: value[0].dateModified }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(from, folder);

  const to = await open();
  await importDocuments(to, folder);
  assert.equal((await to.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
  assert.equal((await to.get(writer, { url: '/pricing/' })).value.name, 'Half written');
});

test("an export without --private leaves a person's email out", async () => {
  const site = await open();
  await site.save(writer, [{ document: { '@type': 'Person', '@id': 'u5n2', name: 'Ada', email: 'ada@example.com' }, openedAt: null }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-export-'));
  await exportDocuments(site, folder);
  assert.equal(JSON.parse(await readFile(join(folder, 'u5n2.json'), 'utf8')).email, undefined);
  assert.equal(JSON.parse(await readFile(join(folder, 'u5n2.json'), 'utf8')).name, 'Ada');
});

test('an import reads Markdown files as pages and posts, and refuses a block with no model form', async () => {
  const to = await open();
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  await mkdir(join(folder, 'blog'));
  await writeFile(join(folder, 'about.md'), '---\ntitle: About\npath: /about/\n---\nHello\n');
  await writeFile(join(folder, 'blog', 'first.md'), '---\ntitle: First\ndate: 2026-01-02\n---\nPost\n');
  const { count } = await importDocuments(to, folder);
  const listed = await to.list(visitor, {});
  assert.equal(count, 2);
  await importDocuments(to, folder);
  assert.equal((await to.list(visitor, {})).value.length, listed.value.length);
  assert.deepEqual(
    listed.value
      .map((each) => each['@type'])
      .filter((type) => type === 'BlogPosting' || type === 'WebPage')
      .sort(),
    ['BlogPosting', 'WebPage'],
  );

  await writeFile(join(folder, 'bad.md'), '---\ntitle: Bad\npath: /bad/\n---\n<div data-block="testimonials"></div>\n');
  await assert.rejects(importDocuments(await open(), folder), /Nothing was saved/);
});

test('an import keeps the IDs in page files, gives a copy without its id line its own, and refuses two files with one ID', async () => {
  const to = await open();
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  const file = (title, id = '') =>
    `---\n${id}title: ${title}\n---\n\n:::block{#blk1}\n{ "@type": "ItemList", "componentType": "FilledButton" }\n:::\n`;
  await writeFile(join(folder, 'plans.md'), file('Plans', 'id: pge1\n'));
  await writeFile(join(folder, 'copy.md'), file('Copy', 'id: pge1\n'));
  await assert.rejects(importDocuments(await open(), folder), /plans\.md.*copy\.md|copy\.md.*plans\.md/);
  await writeFile(join(folder, 'copy.md'), file('Copy'));
  assert.equal((await importDocuments(to, folder)).count, 4);
  const pages = (await to.list(visitor, { type: 'WebPage' })).value;
  assert.deepEqual(pages.map(({ name }) => name).sort(), ['Copy', 'Plans']);
  const plans = pages.find(({ name }) => name === 'Plans');
  assert.deepEqual([plans['@id'], plans.text], ['pge1', '::block{#blk1}']);
});

test('a per-page import saves the files it can and leaves the one with an unmodelled block as a file', async () => {
  const to = await open();
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  await writeFile(join(folder, 'about.md'), '---\ntitle: About\npath: /about/\n---\nHello\n');
  await writeFile(
    join(folder, 'bad.md'),
    '---\ntitle: Bad\npath: /bad/\nimage: /images/x.webp\n---\n<div data-block="testimonials"></div>\n',
  );
  await writeFile(join(folder, 'templated.md'), '---\ntitle: Templated\npath: /templated/\ntemplate: sidebar-left\n---\nHi\n');
  for (const name of ['one.md', 'two.md']) await writeFile(join(folder, name), '---\nid: pge1\ntitle: Same\n---\nHi\n');
  const { count, stay, notes } = await importDocuments(to, folder, { perPage: true });
  assert.equal(count, 1);
  assert.deepEqual(stay.sort(), ['bad.md', 'one.md', 'templated.md', 'two.md']);
  assert.match(notes.join('\n'), /have the same ID, pge1/);
  assert.match(notes.join('\n'), /templated.md stays a file: templated: the template "sidebar-left"/);
  assert.match(notes.join('\n'), /bad.md stays a file/);
  assert.equal((await to.get(visitor, { url: '/about/' })).value.name, 'About');
  assert.equal((await to.get(visitor, { url: '/bad/' })).value, null);
  assert.equal(
    (await to.list(writer, {})).value.some((each) => each.contentUrl === '/images/x.webp'),
    false,
  );
});
