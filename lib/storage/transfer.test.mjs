import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { blockIdsOf } from '../blocks.mjs';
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
  return { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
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

  for (const body of ['<div data-block="testimonials"></div>', ':::block{#odd}\n{"@type":"Odd"}\n:::']) {
    await writeFile(join(folder, 'bad.md'), `---\ntitle: Bad\npath: /bad/\n---\n${body}\n`);
    await assert.rejects(importDocuments(await open(), folder), /Nothing was saved/, body);
  }

  const unknown = { '@type': 'WebPageElement', componentType: 'Beacon', text: 'Hi' };
  await writeFile(join(folder, 'bad.md'), `---\ntitle: Odd\npath: /odd/\n---\n:::block{#odd1}\n${JSON.stringify(unknown)}\n:::\n`);
  await importDocuments(to, folder);
  assert.partialDeepStrictEqual((await to.get(visitor, { id: 'odd1' })).value, unknown);

  const block = { '@type': 'ItemList', '@id': 'b7k2', componentType: 'Steps', itemListElement: [], creativeWorkStatus: 'Published' };
  await writeFile(join(folder, 'bad.md'), '---\ntitle: Good\npath: /good/\n---\n::block{#b7k2}\n');
  await writeFile(join(folder, 'b7k2.json'), JSON.stringify(block));
  await importDocuments(to, folder);
  assert.equal((await to.get(visitor, { url: '/good/' })).value.text, '::block{#b7k2}');
});

test('an imported page gets a copy of a block another page places, and keeps its own IDs when it is imported again', async () => {
  const to = await open();
  const block = (id, name) => ({
    '@type': 'ItemList',
    '@id': id,
    componentType: 'Steps',
    itemListElement: [{ '@type': 'ListItem', '@id': `${id}e`, item: { '@type': 'Thing', name } }],
    creativeWorkStatus: 'Draft',
  });
  const old = {
    '@type': 'WebPage',
    '@id': 'old',
    url: '/old/',
    name: 'Old',
    text: '::block{#shared}\n\n::block{#line}',
    creativeWorkStatus: 'Draft',
  };
  const originals = [old, block('shared', 'Shared'), block('line', 'Line')];
  await to.save(
    writer,
    originals.map((document) => ({ document, openedAt: null })),
  );
  const saved = () => Promise.all(['old', 'shared', 'line'].map(async (id) => (await to.get(writer, { id })).value));
  const before = await saved();

  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  const section = (id, name) =>
    `:::block{#${id}}\n${JSON.stringify({ ...block(id, name), '@id': undefined, creativeWorkStatus: undefined })}\n:::`;
  const body = [section('shared', 'Changed'), section('mine', 'Mine'), '::block{#line}', '::block{#nowhere}'].join('\n\n');
  await writeFile(join(folder, 'new.md'), `---\nid: new1\ntitle: New\npath: /new/\n---\n\n${body}\n`);
  await writeFile(
    join(folder, 'json.json'),
    JSON.stringify({ ...old, '@id': 'json', url: '/json/', text: '::block{#shared}\n\n::block{#nowhere}' }),
  );
  await importDocuments(to, folder);
  assert.deepEqual(await saved(), before);
  const placed = async (id) => blockIdsOf((await to.get(writer, { id })).value);
  const nameOf = async (id) => (await to.get(visitor, { id })).value?.itemListElement[0].item.name;
  const [changed, mine, line, nowhere] = await placed('new1');
  assert.deepEqual([mine, nowhere], ['mine', 'nowhere']);
  assert.deepEqual(await Promise.all([changed, mine, line].map(nameOf)), ['Changed', 'Mine', 'Line']);
  assert.equal(new Set([changed, line, 'shared', 'line']).size, 4);
  const [json] = await placed('json');
  assert.ok(![changed, 'shared'].includes(json));

  await importDocuments(to, folder);
  assert.deepEqual(await saved(), before);
  assert.deepEqual(await placed('new1'), [changed, mine, line, nowhere]);
  assert.deepEqual(await placed('json'), [json, 'nowhere']);
});

test('an import keeps a block with the file that holds it, and the unpublished changes of a block it copies', async () => {
  const from = await open();
  const block = {
    '@type': 'ItemList',
    '@id': 'steps',
    componentType: 'Steps',
    itemListElement: [],
    name: 'Live',
    creativeWorkStatus: 'Published',
  };
  const holder = { '@type': 'WebPage', '@id': 'one', url: '/one/', name: 'One', text: '::block{#steps}', creativeWorkStatus: 'Published' };
  await from.save(
    writer,
    [holder, block].map((document) => ({ document, openedAt: null })),
  );
  await from.publish(writer, 'one');
  const { dateModified: openedAt } = (await from.get(writer, { id: 'steps' })).value;
  await from.save(writer, [{ document: { ...block, name: 'Waiting' }, openedAt }]);
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  await exportDocuments(from, folder);
  await writeFile(join(folder, 'a.md'), '---\nid: aaa1\ntitle: A\n---\n\n::block{#held}\n');
  await writeFile(
    join(folder, 'b.md'),
    '---\nid: bbb1\ntitle: B\n---\n\n:::block{#held}\n{ "@type": "ItemList", "componentType": "Steps" }\n:::\n',
  );

  const to = await open();
  await to.save(
    writer,
    [
      { ...holder, '@id': 'two', url: '/two/' },
      { ...block, name: 'Theirs' },
    ].map((document) => ({ document, openedAt: null })),
  );
  await importDocuments(to, folder);
  const blockOf = async (reader, id) => {
    const [placed] = blockIdsOf((await to.get(reader, { id })).value);
    return (await to.get(reader, { id: placed })).value;
  };
  assert.equal((await blockOf(visitor, 'one')).name, 'Live');
  assert.equal((await blockOf(writer, 'one')).name, 'Waiting');
  assert.equal((await blockOf(writer, 'two')).name, 'Theirs');
  assert.equal((await blockOf(visitor, 'bbb1'))['@id'], 'held');
  assert.notEqual((await blockOf(visitor, 'aaa1'))['@id'], 'held');
});

test('an import asks which of two files with the same ID is the original, and the other gets new IDs', async () => {
  const to = await open();
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-md-'));
  const file = (title) =>
    `---\nid: pge1\ntitle: ${title}\n---\n\n:::block{#blk1}\n{ "@type": "ItemList", "componentType": "FilledButton" }\n:::\n`;
  await writeFile(join(folder, 'plans.md'), file('Plans'));
  await writeFile(join(folder, 'a-copy-of-plans.md'), file('Copy'));
  await assert.rejects(importDocuments(to, folder), /Nothing was saved: a-copy-of-plans\.md and plans\.md have the same ID/);
  assert.deepEqual((await to.list(visitor, { type: 'WebPage' })).value, []);
  const asked = [];
  const askOriginal = async (files) => {
    asked.push(files);
    return 'a-copy-of-plans.md';
  };
  assert.equal((await importDocuments(to, folder, { askOriginal })).count, 4);
  assert.deepEqual(asked, [['a-copy-of-plans.md', 'plans.md']]);
  const pages = (await to.list(visitor, { type: 'WebPage' })).value;
  const [plans, copy] = ['Plans', 'Copy'].map((title) => pages.find(({ name }) => name === title));
  assert.deepEqual([copy['@id'], copy.text], ['pge1', '::block{#blk1}']);
  assert.notEqual(plans['@id'], 'pge1');
  assert.ok(!plans.text.includes('blk1'));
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
  const { count, stay, notes } = await importDocuments(to, folder, { perPage: true });
  assert.equal(count, 1);
  assert.deepEqual(stay.sort(), ['bad.md', 'templated.md']);
  assert.match(notes.join('\n'), /templated.md stays a file: templated: the template "sidebar-left"/);
  assert.match(notes.join('\n'), /bad.md stays a file/);
  assert.equal((await to.get(visitor, { url: '/about/' })).value.name, 'About');
  assert.equal((await to.get(visitor, { url: '/bad/' })).value, null);
  assert.equal(
    (await to.list(writer, {})).value.some((each) => each.contentUrl === '/images/x.webp'),
    false,
  );
});

test('a scheduled Markdown page is a draft with its time to publish, and is live when that time has passed', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-markdown-'));
  await mkdir(join(folder, 'pages'));
  const text = (name, time) => `---\ntitle: ${name}\npath: /${name}/\nstatus: scheduled\npublishAt: "${time}"\n---\n\nHello\n`;
  await writeFile(join(folder, 'pages', 'later.md'), text('later', '2999-01-01T08:00:00Z'));
  await writeFile(join(folder, 'pages', 'past.md'), text('past', '2020-01-01T08:00:00Z'));
  const to = await open();
  await importDocuments(to, folder);
  const later = (await to.get(writer, { url: '/later/' })).value;
  assert.equal((await to.get(visitor, { url: '/later/' })).value, null);
  assert.deepEqual((await to.schedule.list(writer)).value, [{ id: later['@id'], publishTime: '2999-01-01T08:00:00.000Z' }]);
  assert.equal((await to.get(visitor, { url: '/past/' })).value.datePublished, '2020-01-01T08:00:00Z');

  await writeFile(join(folder, 'pages', 'later.md'), '---\ntitle: later\npath: /later/\nstatus: draft\n---\n\nHello\n');
  await importDocuments(to, folder);
  assert.deepEqual((await to.schedule.list(writer)).value, [], 'imported again as a draft, the page has no time');
});
