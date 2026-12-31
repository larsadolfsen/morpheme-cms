import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { blockHtml, blockIdsOf, parseBlock } from '../blocks.mjs';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { footerFile } from './footerFile.mjs';
import { isPageFilePath, must, pageFiles, WRITER } from './pageFiles.mjs';
import { openStorage } from './storage.mjs';
import { importDocuments } from './transfer.mjs';
import { unpublish } from '../versions.mjs';

const visitor = { kind: 'visitor' };
const cards = blockHtml('cards', { items: [{ title: 'Fast', text: 'Served from the edge' }] });
const about = `---\ntitle: "About"\npath: "/about-us/"\n---\n\nHello\n\n${cards}\n`;

const site = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
  const folder = await mkdtemp(join(tmpdir(), 'morpheme-pages-'));
  await mkdir(join(folder, 'pages'));
  await mkdir(join(folder, 'blog'));
  await writeFile(join(folder, 'pages', 'about.md'), about);
  await writeFile(join(folder, 'blog', 'first.md'), '---\ntitle: First\ndate: 2026-01-02\ncategories: [news]\n---\n\nPost\n');
  await importDocuments(gateway, folder);
  return { gateway, files: pageFiles(gateway) };
};

const draft = (id, type, fields) => ({ '@type': type, '@id': id, creativeWorkStatus: 'Draft', ...fields });
const tabs = (id, item) =>
  draft(id, 'ItemList', { componentType: 'PrimaryTabs', itemListElement: [{ '@type': 'ListItem', '@id': `${id}e`, item }] });
const put = async (gateway, ...documents) =>
  must(
    await gateway.save(
      WRITER,
      documents.map((document) => ({ document, openedAt: null })),
    ),
  );

const fileAt = async (files, path) => (await files.list()).files.find((file) => file.path === path);

test('the pages and posts of the database are listed as the files the editor reads, with a stable id for each', async () => {
  const { files } = await site();
  const { files: listed, token } = await files.list();
  assert.deepEqual(listed.map((file) => file.path).sort(), ['src/content/blog/first.md', 'src/content/pages/about-us.md']);
  assert.match(
    listed.find((file) => file.path.endsWith('about-us.md')).text,
    /^---\ntitle: About\n---\n\nHello\n\n<div data-block="cards"/,
  );
  assert.equal((await files.list()).token, token);
  assert.equal(isPageFilePath('src/content/pages/about-us.md'), true);
  assert.equal(isPageFilePath('src/data/site.json'), false);
});

test('saving the live file publishes it, keeps the ids, and a stale id is a conflict', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const opened = await fileAt(files, path);
  const before = (await gateway.get(visitor, { url: '/about-us/' })).value;
  const text = opened.text.replace('Hello', 'Hello again');
  const saved = await files.save({ path, text, oid: opened.oid });
  assert.equal(saved.placed, 'database');
  assert.notEqual(saved.oid, opened.oid);
  const after = (await gateway.get(visitor, { url: '/about-us/' })).value;
  assert.match(after.text, /^Hello again/);
  assert.equal(after['@id'], before['@id']);
  assert.equal(after.text.match(/::block\{#(\w+)\}/)[1], before.text.match(/::block\{#(\w+)\}/)[1]);
  await assert.rejects(files.save({ path, text, oid: opened.oid }), { code: 'conflict' });
  assert.equal((await fileAt(files, path)).oid, saved.oid);
});

test('unpublishing from the editor takes the page off the site and keeps the changes that waited as its draft', async () => {
  for (const changed of [false, true]) {
    const { gateway, files } = await site();
    const live = await fileAt(files, 'src/content/pages/about-us.md');
    if (changed) await files.save({ path: 'src/drafts/pages/about-us.md', text: live.text.replace('Hello', 'Soon'), oid: null });
    const waiting = await fileAt(files, 'src/drafts/pages/about-us.md');
    const drafts = waiting ? { waiting: waiting.text } : {};
    const [page, removed] = unpublish({ path: live.path, text: live.text, drafts });
    const changes = [
      ...(removed ? [{ path: removed.path, text: null, oid: waiting.oid }] : []),
      { path: page.path, text: page.text, oid: live.oid },
    ];
    await files.check(changes);
    for (const change of changes) await (change.text === null ? files.remove(change) : files.save(change));
    assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value, null);
    const { files: left } = await files.list();
    const [draft] = left.filter((file) => file.path.endsWith('about-us.md'));
    assert.equal(draft.path, live.path);
    assert.equal(draft.published, false);
    assert.match(draft.text, changed ? /status: draft[\s\S]*Soon/ : /status: draft[\s\S]*Hello/);
    assert.equal(left.length, 2);
  }
});

test('a waiting version stays out of the live page, and the live file cannot be saved over it', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const waitingPath = 'src/drafts/pages/about-us.md';
  const opened = await fileAt(files, path);
  assert.equal(await fileAt(files, waitingPath), undefined);
  const saved = await files.save({ path: waitingPath, text: opened.text.replace('Hello', 'Soon'), oid: null });
  assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value.text.startsWith('Hello'), true);
  assert.equal((await fileAt(files, waitingPath)).oid, saved.oid);
  assert.equal((await fileAt(files, path)).text, opened.text);
  await assert.rejects(files.save({ path, text: opened.text, oid: opened.oid }), { code: 'refused' });
  await files.remove({ path: waitingPath, oid: saved.oid });
  assert.equal(await fileAt(files, waitingPath), undefined);
});

const path = 'src/content/pages/about-us.md';
const waitingPath = 'src/drafts/pages/about-us.md';
const january = '2999-01-01T08:00:00.000Z';
const february = '2999-02-01T08:00:00.000Z';

test('a page gets a time to publish and a time to unpublish, and each can be moved and cancelled', async () => {
  const { gateway, files } = await site();
  const { text } = await fileAt(files, path);
  await files.save({ path: waitingPath, text: text.replace('Hello', 'New prices'), oid: null });
  const times = async () => (await fileAt(files, path)).times;
  assert.deepEqual(await times(), {});
  const { token } = await files.list();

  const post = 'src/content/blog/first.md';
  const both = { publishTime: january, unpublishTime: february, redirect: post };
  assert.deepEqual(await files.schedule({ path, ...both }), both);
  assert.deepEqual(await times(), both);
  assert.notEqual((await files.list()).token, token);
  assert.doesNotMatch((await fileAt(files, waitingPath)).text, /publishAt/);

  await files.schedule({ path, unpublishTime: '2999-03-01T08:00:00.000Z' });
  assert.deepEqual(await times(), { ...both, unpublishTime: '2999-03-01T08:00:00.000Z' });
  await files.schedule({ path, publishTime: null });
  await files.schedule({ path, unpublishTime: null });
  assert.deepEqual(await times(), {});

  await files.schedule({ path, publishTime: '2020-01-01T08:00:00.000Z' });
  const [{ id, publishTime }] = (await gateway.schedule.list(WRITER)).value;
  assert.equal((await gateway.publish(WRITER, id, { scheduledTime: publishTime })).ok, true);
  assert.match((await fileAt(files, path)).text, /New prices/);
  assert.equal(await fileAt(files, waitingPath), undefined);
});

test('a time that is refused says why and changes nothing', async () => {
  const { files } = await site();
  const both = await files.schedule({ path, publishTime: january, unpublishTime: february });
  await assert.rejects(files.schedule({ path, unpublishTime: '2998-01-01T08:00:00.000Z' }), /unpublish comes after the time to publish/);
  await assert.rejects(files.schedule({ path, redirect: 'src/content/pages/gone.md' }), { code: 'refused' });
  await assert.rejects(files.schedule({ path: 'src/content/pages/gone.md', publishTime: january }), { code: 'conflict' });
  assert.deepEqual((await fileAt(files, path)).times, both);
});

test('a draft and its times are saved together or not at all, and a time someone else set is a conflict', async () => {
  const { files } = await site();
  const { text } = await fileAt(files, path);
  const change = { path: waitingPath, text: text.replace('Hello', 'Half finished'), oid: null };
  await files.schedule({ path, publishTime: january });
  await assert.rejects(files.save({ ...change, publishTime: null }), { code: 'conflict' });
  await assert.rejects(
    files.save({ ...change, publishTime: january, times: { unpublishTime: '2998-01-01T08:00:00.000Z' } }),
    /comes after/,
  );
  assert.equal(await fileAt(files, waitingPath), undefined);
  await files.save({ ...change, publishTime: january, times: { publishTime: february } });
  assert.match((await fileAt(files, waitingPath)).text, /Half finished/);
  assert.deepEqual((await fileAt(files, path)).times, { publishTime: february });
});

test('a time in the text of a page is refused, so it is never lost', async () => {
  const { files } = await site();
  const text = (await fileAt(files, 'src/content/pages/about-us.md')).text.replace(
    'title: About',
    'title: About\npublishAt: "2099-01-01T08:00:00.000Z"',
  );
  await assert.rejects(files.save({ path: 'src/drafts/pages/about-us.md', text, oid: null }), { code: 'refused' });
});

test('editing a page keeps its times, and discarding its changes cancels only the time to publish', async () => {
  const { files } = await site();
  const { text } = await fileAt(files, path);
  await files.schedule({ path, publishTime: january, unpublishTime: february });
  assert.equal(await fileAt(files, waitingPath), undefined);
  const { oid } = await files.save({ path: waitingPath, text: text.replace('Hello', 'New'), oid: null });
  assert.deepEqual((await fileAt(files, path)).times, { publishTime: january, unpublishTime: february });
  await files.remove({ path: waitingPath, oid });
  assert.deepEqual((await fileAt(files, path)).times, { unpublishTime: february });
});

test('a page that was never published gets a time to publish, and a time to unpublish only with it', async () => {
  const { files } = await site();
  const soon = 'src/content/pages/new.md';
  await files.save({ path: soon, text: '---\ntitle: New\nstatus: draft\n---\n\nSoon\n', oid: null });
  await assert.rejects(files.schedule({ path: soon, unpublishTime: february }), /needs a time to publish/);
  await files.schedule({ path: soon, publishTime: january, unpublishTime: february });
  assert.equal((await fileAt(files, soon)).published, false);
  await files.schedule({ path: soon, publishTime: null });
  assert.deepEqual((await fileAt(files, soon)).times, {});
});

test('a page is unpublished with a page to send its visitors to, and a stale id is a conflict', async () => {
  const { gateway, files } = await site();
  const { text, oid } = await fileAt(files, path);
  await files.save({ path: waitingPath, text: text.replace('Hello', 'Soon'), oid: null });
  await assert.rejects(files.unpublish({ path, oid: '0'.repeat(40) }), { code: 'conflict' });
  const draft = await files.unpublish({ path, oid, redirect: 'src/content/blog/first.md' });
  assert.equal(draft.published, false);
  assert.match(draft.text, /status: draft[\s\S]*Soon/);
  assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value.name, 'First');
});

test('a new page is created, and a new page with something the database cannot hold is left to git', async () => {
  const { gateway, files } = await site();
  const created = await files.save({ path: 'src/content/pages/contact.md', text: '---\ntitle: Contact\n---\n\nWrite to us\n', oid: null });
  assert.equal((await gateway.get(visitor, { url: '/contact/' })).value.name, 'Contact');
  await assert.rejects(files.save({ path: 'src/content/pages/contact.md', text: 'x', oid: null }), { code: 'exists' });
  await assert.rejects(
    files.save({ path: 'src/content/pages/news.md', text: '---\ntitle: News\n---\n<div data-block="posts"></div>\n', oid: null }),
    { code: 'git', message: /"posts" block has no data model form/ },
  );
  await assert.rejects(
    files.save({ path: 'src/content/pages/templated.md', text: '---\ntitle: T\ntemplate: sidebar-left\n---\nx\n', oid: null }),
    { code: 'git', message: /template/ },
  );
  assert.ok(created.oid);
});

test('a draft save never moves or hides the live page, and publishing it does move it', async () => {
  const { gateway, files } = await site();
  const waitingPath = 'src/drafts/pages/about-us.md';
  const opened = await fileAt(files, 'src/content/pages/about-us.md');
  const shown = async (url) => !!(await gateway.get(visitor, { url })).value;
  const id = (await gateway.get(visitor, { url: '/about-us/' })).value['@id'];
  let oid = null;
  for (const line of ['status: draft', 'date: 2030-01-01', 'path: /about/']) {
    const text = opened.text.replace('title: About', `title: About\n${line}`);
    ({ oid } = await files.save({ path: waitingPath, text, oid }));
    assert.deepEqual([await shown('/about-us/'), await shown('/about/')], [true, false], line);
    assert.equal((await fileAt(files, waitingPath))?.oid, oid, line);
  }
  const taken = { path: 'src/content/pages/other.md', text: '---\ntitle: Other\npath: /about-us/\n---\n', oid: null };
  await assert.rejects(files.save(taken), { code: 'exists' });
  const published = await gateway.publish({ kind: 'account', id: 'editor' }, id);
  assert.equal(published.ok, true);
  const moved = (await gateway.get(visitor, { url: '/about-us/' })).value;
  assert.deepEqual([moved.url, moved.previousUrls.map((old) => old.url)], ['/about/', ['/about-us/']]);

  const now = await fileAt(files, 'src/content/pages/about.md');
  const text = /^path:/m.test(now.text)
    ? now.text.replace(/^path:.*$/m, 'path: /about-us/')
    : now.text.replace('title:', 'path: /about-us/\ntitle:');
  await files.save({ path: 'src/drafts/pages/about.md', text, oid: null });
  assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value?.url, '/about/');
});

test('a post with a new address stays the same document, with its history, and its old addresses lead to it', async () => {
  const { gateway, files } = await site();
  const first = 'src/content/blog/first.md';
  const second = 'src/content/blog/second.md';
  const before = (await gateway.get(visitor, { url: '/first/' })).value;
  const opened = await fileAt(files, first);
  await assert.rejects(files.save({ path: second, from: first, text: opened.text, oid: 'stale' }), { code: 'conflict' });
  const moved = await files.save({ path: second, from: first, text: opened.text.replace('Post', 'Moved'), oid: opened.oid });
  const after = (await gateway.get(visitor, { url: '/first/' })).value;
  assert.deepEqual([after['@id'], after.url, after.previousUrls.map((old) => old.url)], [before['@id'], '/second/', ['/first/']]);
  assert.equal(await fileAt(files, first), undefined);
  assert.deepEqual(await files.archived(), []);
  assert.ok((await files.history(second)).revisions.length >= 2);

  const back = await files.save({ path: first, from: second, text: opened.text, oid: moved.oid });
  const again = (await gateway.get(visitor, { url: '/second/' })).value;
  assert.deepEqual([again.url, again.previousUrls.map((old) => old.url)], ['/first/', ['/second/']]);
  await files.save({ path: 'src/content/blog/third.md', text: opened.text, oid: null });
  await assert.rejects(files.save({ path: 'src/content/blog/third.md', from: first, text: opened.text, oid: back.oid }), {
    code: 'exists',
  });
});

test('removing a page archives it, and restoring it by its id brings it back', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/blog/first.md';
  const opened = await fileAt(files, path);
  await files.remove({ path, oid: opened.oid });
  assert.equal(await fileAt(files, path), undefined);
  assert.equal((await gateway.get(visitor, { url: '/first/' })).value, null);
  const [gone] = await files.archived();
  assert.equal(gone.path, path);
  await files.save({ path, text: gone.text, oid: null, restore: gone.id });
  const back = (await gateway.get(visitor, { url: '/first/' })).value;
  assert.deepEqual([back.name, back['@id']], ['First', gone.id]);
});

test('a restored page is a draft again when it was one, and keeps the changes that waited', async () => {
  const { gateway, files } = await site();
  const restored = async (path) => {
    await files.remove({ path, oid: (await fileAt(files, path)).oid });
    const [gone] = await files.archived();
    const changes = [{ path, text: gone.text, oid: null, restore: gone.id }];
    await files.check(changes);
    const saved = await files.save(changes[0]);
    assert.equal(saved.oid, (await fileAt(files, path)).oid);
  };
  const soon = 'src/content/pages/soon.md';
  await files.save({ path: soon, text: '---\ntitle: Soon\nstatus: draft\n---\n\nNot yet\n', oid: null });
  await restored(soon);
  assert.equal((await gateway.get(visitor, { url: '/soon/' })).value, null);
  assert.match((await fileAt(files, soon)).text, /^status: draft$/m);

  const path = 'src/content/pages/about-us.md';
  const live = await fileAt(files, path);
  await files.save({ path: 'src/drafts/pages/about-us.md', text: live.text.replace('Hello', 'Changed'), oid: null });
  await restored(path);
  assert.match((await gateway.get(visitor, { url: '/about-us/' })).value.text, /^Hello/);
  assert.match((await fileAt(files, 'src/drafts/pages/about-us.md')).text, /Changed/);
});

test('a line for a block of another page places a copy, and a line for no block stays as text', async () => {
  const { gateway, files } = await site();
  await put(
    gateway,
    draft('other', 'WebPage', { url: '/other/', name: 'Other', text: '::block{#tabs1}' }),
    tabs('tabs1', { name: 'Tab', text: '::block{#intab}' }),
    tabs('intab', { name: 'In a tab' }),
  );
  const path = 'src/content/pages/about-us.md';
  const originals = async () => Promise.all(['other', 'tabs1', 'intab'].map(async (id) => (await gateway.get(WRITER, { id })).value));
  const before = await originals();
  const { text, oid } = await fileAt(files, path);
  const lines = ['nowhere', 'tabs1', 'intab', 'other'].map((id) => `::block{#${id}}`);
  const inTab = blockHtml('tabs', { '@type': 'ItemList', ...tabs('x', { name: 'Tab', text: lines.join('\n\n') }) });
  const first = await files.save({ path, text: `${text}\n${lines.join('\n\n')}\n\n${inTab}\n`, oid });
  await footerFile(gateway).save({ text: lines.join('\n\n') }, null);
  assert.deepEqual(await originals(), before);

  const placed = async (id) => {
    const document = (await gateway.get(WRITER, { id })).value;
    return blockIdsOf(document);
  };
  const page = (await gateway.get(visitor, { url: '/about-us/' })).value['@id'];
  const copies = [];
  for (const areas of [(await placed(page)).slice(1, 5), await placed((await placed(page))[5]), await placed('footer')]) {
    const [nowhere, outer, inner, other] = areas;
    assert.deepEqual([nowhere, other], ['nowhere', 'other']);
    copies.push(outer, inner, ...(await placed(outer)));
    const saved = (await gateway.get(WRITER, { id: inner })).value;
    assert.equal(saved.itemListElement[0].item.name, 'In a tab');
    assert.notEqual(saved.itemListElement[0]['@id'], 'intabe');
  }
  assert.equal(new Set([...copies, 'tabs1', 'intab']).size, 11);

  const opened = await fileAt(files, path);
  assert.equal(opened.oid, first.oid);
  await files.save({ path, text: opened.text.replace('Hello', 'Hi'), oid: opened.oid });
  assert.deepEqual((await placed(page)).slice(2, 4), copies.slice(0, 2));

  const other = await fileAt(files, 'src/content/pages/other.md');
  await files.save({ path: other.path, text: other.text.replace('title: Other', 'title: Mine'), oid: other.oid });
  assert.deepEqual([await placed('other'), await placed('tabs1')], [['tabs1'], ['intab']]);
});

test('a line with the ID of a page never archives that page', async () => {
  const { gateway, files } = await site();
  const { text, oid } = await fileAt(files, 'src/content/pages/about-us.md');
  const blog = (await gateway.list(visitor, { type: 'BlogPosting' })).value[0];
  const path = 'src/content/pages/about-us.md';
  const lines = `::block{#${blog['@id']}}\n\n::block{#footer}`;
  const first = await files.save({ path, text: `${text}\n${lines}\n`, oid });
  await files.save({ path, text: `${text}\n${lines}\n\nMore\n`, oid: first.oid });
  await files.save({ path, text, oid: (await fileAt(files, path)).oid });
  for (const id of [blog['@id'], 'footer']) assert.ok((await gateway.get(visitor, { id })).value, id);
});

test('a page saves when it places a block of its own twice, and when another block has a field that is no text', async () => {
  const { gateway, files } = await site();
  await put(
    gateway,
    draft('mine', 'WebPage', { url: '/mine/', name: 'Mine', text: 'Top\n\n::block{#tabs1}\n\n::block{#intab}' }),
    tabs('tabs1', { name: 'Tab', text: '::block{#intab}' }),
    tabs('intab', { name: 'In a tab' }),
    draft('map', 'WebPageElement', { blockType: 'acme/map', center: { latitude: 55 } }),
  );
  const mine = await fileAt(files, 'src/content/pages/mine.md');
  const text = `${mine.text.replace('Top', 'New')}\n${blockHtml('acme/map', { center: { latitude: 56 } })}\n`;
  await files.save({ path: mine.path, text, oid: mine.oid });
  assert.match((await gateway.get(WRITER, { id: 'mine' })).value.text, /^New/);
});

test('an earlier version brings back a removed block with the block in its text', async () => {
  const { gateway, files } = await site();
  await put(
    gateway,
    draft('mine', 'WebPage', { url: '/mine/', name: 'Mine', text: '::block{#panel}' }),
    draft('panel', 'WebPageElement', { blockType: 'acme/panel', text: '::block{#inner}' }),
    tabs('inner', { name: 'In a panel' }),
  );
  must(await gateway.publish(WRITER, 'mine'));
  const path = 'src/content/pages/mine.md';
  const { text, oid } = await fileAt(files, path);
  const placed = async (url) => {
    const [panel] = blockIdsOf((await gateway.get(visitor, { url })).value);
    const shown = panel && (await gateway.get(visitor, { id: panel })).value;
    const inner = shown && (await gateway.get(visitor, { id: blockIdsOf(shown)[0] })).value;
    return { panel, inner: inner?.['@id'], name: inner?.itemListElement[0].item.name };
  };
  const without = await files.save({ path, text: '---\ntitle: Mine\n---\n\nEmpty\n', oid });
  const draftPath = 'src/drafts/pages/mine.md';
  const waiting = await files.save({ path: draftPath, text: '---\ntitle: Mine\n---\n\n::block{#panel}\n', oid: null });
  const [panel] = blockIdsOf((await gateway.get(WRITER, { id: 'mine' })).value);
  assert.notEqual(panel, 'panel');
  assert.equal((await gateway.get(WRITER, { id: panel })).value.creativeWorkStatus, 'Draft');
  await files.remove({ path: draftPath, oid: waiting.oid });
  assert.equal((await gateway.get(visitor, { id: 'inner' })).value, null);
  await files.save({ path, text, oid: without.oid });
  const mine = await placed('/mine/');
  assert.equal(mine.name, 'In a panel');
  await files.save({ path: 'src/content/pages/new.md', text: text.replace('Mine', 'New'), oid: null });
  const copy = await placed('/new/');
  assert.equal(copy.name, 'In a panel');
  assert.equal(new Set([mine.panel, mine.inner, copy.panel, copy.inner]).size, 4);
  assert.deepEqual(await placed('/mine/'), mine);
});

test('a restored page gets a copy of a block another page places, and the block stays on the site', async () => {
  for (const [ofShown, ofGone] of [
    ['shared', 'shared'],
    ['panel1', 'panel2'],
  ]) {
    const { gateway, files } = await site();
    await put(
      gateway,
      draft('shown', 'WebPage', { url: '/shown/', name: 'Shown', text: `::block{#${ofShown}}` }),
      draft('gone', 'WebPage', { url: '/gone/', name: 'Gone', text: `::block{#${ofGone}}` }),
      ...['panel1', 'panel2'].map((id) => draft(id, 'WebPageElement', { blockType: 'acme/panel', text: '::block{#shared}' })),
      tabs('shared', { name: 'Tab' }),
    );
    must(await gateway.publish(WRITER, 'shown'));
    const shared = async () => (await gateway.get(visitor, { id: 'shared' })).value;
    const before = await shared();
    const path = 'src/content/pages/gone.md';
    await files.remove({ path, oid: (await fileAt(files, path)).oid });
    assert.deepEqual(await shared(), before);
    const [{ id, text }] = await files.archived();
    await files.save({ path, text, oid: null, restore: id });
    assert.deepEqual(await shared(), before);
    const ids = [];
    for (let [next] = blockIdsOf((await gateway.get(WRITER, { id: 'gone' })).value); next;) {
      const block = (await gateway.get(WRITER, { id: next })).value;
      assert.equal(block.creativeWorkStatus, 'Draft');
      ids.push(next);
      [next] = blockIdsOf(block);
    }
    assert.equal(ids.length, ofGone === 'shared' ? 1 : 2);
    assert.ok(!ids.includes('shared'));
  }
});

test('a save keeps what the Markdown has no place for, like old addresses and the author', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const page = (await gateway.get(WRITER, { url: '/about-us/' })).value;
  const kept = { previousUrls: [{ '@id': 'r1', url: '/old/' }], author: { '@id': 'u1' } };
  await gateway.save(WRITER, [{ document: { ...page, ...kept, description: 'Gone' }, openedAt: page.dateModified }]);
  await gateway.publish(WRITER, page['@id']);
  const file = await fileAt(files, path);
  await files.save({ path, text: file.text.replace(/^description: .*\n/m, ''), oid: file.oid });
  const saved = (await gateway.get(visitor, { url: '/old/' })).value;
  assert.deepEqual([saved.previousUrls, saved.author, saved.description], [kept.previousUrls, kept.author, undefined]);
});

test('a copied block never gets the ID of an image’s record', async () => {
  const copyId = async (image) => {
    const { gateway, files } = await site();
    if (image) await gateway.save(WRITER, [{ document: image, openedAt: null }]);
    const { path, text, oid } = await fileAt(files, 'src/content/pages/about-us.md');
    await files.save({ path, text: `${text}\n${blockHtml('cards', { items: [], '@id': 'made-in-the-editor' })}\n`, oid });
    const page = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    if (image) assert.equal((await gateway.get(WRITER, { id: image['@id'] })).value.description, 'A cat');
    return page.text.match(/\{#(\w+)\}$/)[1];
  };
  const free = await copyId();
  assert.notEqual(await copyId({ '@type': 'ImageObject', '@id': free, contentUrl: '/media/cat.jpg', description: 'A cat' }), free);
});

test('a save elsewhere on the page keeps a Media block’s images as uses of their records', async () => {
  const { gateway, files } = await site();
  const image = (id, own) => ({ '@type': 'ImageObject', '@id': id, ...own });
  const records = [
    image('m1', { contentUrl: '/media/a.jpg', description: 'A', width: 900, height: 600 }),
    image('m2', { contentUrl: '/media/b.jpg', width: 900, height: 600 }),
    image('m3', { contentUrl: '/media/c.jpg', description: 'C', decorative: true }),
  ];
  const items = [
    image('m1', { description: 'Own', keywords: ['harbor'] }),
    image('m1', { decorative: true }),
    image('m2'),
    image('m3'),
    image('m3', { decorative: false }),
  ];
  const itemListElement = items.map((item, i) => ({ '@type': 'ListItem', '@id': `e${i}`, position: i + 1, item }));
  const block = { '@type': 'ItemList', '@id': 'b1', componentType: 'FilledCard', itemListElement };
  const page = { '@type': 'WebPage', '@id': 'p1', url: '/p/', name: 'P', text: 'Hello\n\n::block{#b1}' };
  for (const document of [...records, block, page]) {
    await gateway.save(WRITER, [{ document, openedAt: null }]);
    await gateway.publish(WRITER, document['@id']);
  }
  const { path, text, oid } = await fileAt(files, 'src/content/pages/p.md');
  await files.save({ path, text: text.replace('Hello', 'Hi'), oid });
  const saved = async (id) => (await gateway.get(WRITER, { id })).value.itemListElement.map(({ item }) => item);
  assert.deepEqual(await saved('b1'), items);

  const copy = 'src/content/pages/copy.md';
  await files.save({ path: copy, text: text.replace('path: /p/\n', ''), oid: null });
  const made = (await gateway.get(WRITER, { url: '/copy/' })).value;
  assert.deepEqual(await saved(/block\{#([^}]+)/.exec(made.text)[1]), items);
});

test('a new page takes the address of an archived page, which stays archived and is not restored over it', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  await files.remove({ path, oid: (await fileAt(files, path)).oid });
  const [gone] = await files.archived();
  await files.save({ path, text: '---\ntitle: New about\n---\n\nNew\n', oid: null });
  const made = (await gateway.get(visitor, { url: '/about-us/' })).value;
  assert.equal(made.name, 'New about');
  assert.notEqual(made['@id'], gone.id);
  const [still] = await files.archived();
  assert.deepEqual([still.id, still.text], [gone.id, gone.text]);
  await assert.rejects(files.save({ path, text: gone.text, oid: null, restore: gone.id }), { code: 'exists' });
  assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value.name, 'New about');
});

test('the history of a page lists its revisions, and a revision comes back as the text it had', async () => {
  const { files } = await site();
  const path = 'src/content/pages/about-us.md';
  const opened = await fileAt(files, path);
  await files.save({ path, text: opened.text.replace('Hello', 'Second'), oid: opened.oid });
  const { revisions } = await files.history(path);
  assert.equal(revisions.length >= 2, true);
  const [newest, ...older] = revisions;
  assert.match(await files.revisionText(path, newest.id), /Second/);
  assert.match(await files.revisionText(path, older[0].id), /Hello/);
});

test('a waiting version of a page that is a file goes to git, and a named version of a database page is refused', async () => {
  const { files } = await site();
  await assert.rejects(files.save({ path: 'src/drafts/pages/in-git.md', text: '---\ntitle: G\n---\nx\n', oid: null }), { code: 'git' });
  await assert.rejects(files.save({ path: 'src/drafts/pages/about-us/spring.md', text: '---\ntitle: G\n---\nx\n', oid: null }), {
    code: 'refused',
    message: /named version/,
  });
});

test('a page in the database is not saved with something it cannot hold', async () => {
  const { files } = await site();
  const path = 'src/content/pages/about-us.md';
  const opened = await fileAt(files, path);
  await assert.rejects(files.save({ path, text: opened.text.replace('title: About', 'title: About\ntemplate: wide'), oid: opened.oid }), {
    code: 'refused',
    message: /template/,
  });
});

test('blocks keep their IDs when one is added, moved or removed between them, on a page and in the footer', async () => {
  const { gateway, files } = await site();
  const block = (title) => blockHtml('cards', { items: [{ title }] });
  const blocksOf = async (query) => {
    const document = (await gateway.get(WRITER, query)).value;
    const ids = [...document.text.matchAll(/::block\{#(\w+)\}/g)].map((match) => match[1]);
    const rows = await Promise.all(ids.map(async (id) => (await gateway.get(WRITER, { id })).value));
    return new Map(rows.map(({ '@id': id, itemListElement: [entry] }) => [entry.item.name, [id, entry['@id']]]));
  };
  const path = 'src/content/pages/about-us.md';
  const footer = footerFile(gateway);
  const page = {
    blocks: () => blocksOf({ url: '/about-us/' }),
    async save(edit) {
      const { text, oid } = await fileAt(files, path);
      await files.save({ path, text: `${text.slice(0, text.indexOf('\n---\n'))}\n---\n\n${edit(text)}\n`, oid });
    },
  };
  const foot = {
    blocks: () => blocksOf({ id: 'footer' }),
    async save(edit) {
      const opened = await footer.read();
      await footer.save({ text: edit(opened ? JSON.parse(opened.text).text : '') }, opened?.oid ?? null);
    },
  };
  const divs = (text) => text.match(/<div data-block[^>]*><\/div>/g);
  for (const { save, blocks } of [page, foot]) {
    await save(() => [block('One'), block('Two'), block('Three')].join('\n\n'));
    const first = await blocks();
    await save((text) => [divs(text)[0], block('New'), ...divs(text).slice(1)].join('\n\n'));
    const added = await blocks();
    for (const name of ['One', 'Two', 'Three']) assert.deepEqual(added.get(name), first.get(name), name);
    assert.equal(new Set([...added.values()].flat()).size, 8);
    await save((text) => [divs(text)[3], divs(text)[1], divs(text)[2]].join('\n\n'));
    const moved = await blocks();
    assert.deepEqual(
      [...moved],
      [
        ['Three', first.get('Three')],
        ['New', added.get('New')],
        ['Two', first.get('Two')],
      ],
    );
  }
});

test('a save writes only the blocks of its own page', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const post = (await gateway.get(WRITER, { url: '/first/' })).value;
  const section = (id) =>
    `:::block{#${id}}\n${JSON.stringify({ '@type': 'ItemList', componentType: 'FilledCard', itemListElement: [] })}\n:::`;
  const entry = (id) => blockHtml('cards', { items: [{ '@id': id, title: 'In' }] });
  const save = async (body) => {
    const { oid } = await fileAt(files, path);
    await files.save({ path, text: `---\ntitle: About\n---\n\n${body}\n`, oid });
  };
  await save(`a\u2028${section(post['@id'])}`);
  assert.deepEqual((await gateway.get(WRITER, { id: post['@id'] })).value, post);
  for (const between of ['\u2028', '\n\n'])
    await assert.rejects(save(`a${between}:::block{#${post['@id']}}\n{"@type":"WebPage"}\n:::`), { code: 'refused' });
  await save(`a ${entry(post['@id'])} b`);
  await save(`a ${entry(post['@id'])} b\n\n${section(post['@id'])}`);
  assert.deepEqual((await gateway.get(WRITER, { id: post['@id'] })).value, post);
});

test('a block never takes the ID of a document it only points to', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const post = (await gateway.get(WRITER, { url: '/first/' })).value;
  const card = (id) => blockHtml('cards', { ...(id ? { '@id': id } : {}), source: { '@id': post['@id'] }, items: [{ title: 'One' }] });
  const footer = footerFile(gateway);
  for (const id of [undefined, post['@id']]) {
    const { oid } = await fileAt(files, path);
    await files.save({ path, text: `---\ntitle: About\n---\n\n${card(id)}\n`, oid });
    await footer.save({ text: card(id) }, (await footer.read())?.oid ?? null);
  }
  const { text } = (await gateway.get(WRITER, { url: '/about-us/' })).value;
  assert.ok(!text.includes(post['@id']) && !(await gateway.get(WRITER, { id: 'footer' })).value.text.includes(post['@id']));
  assert.deepEqual((await gateway.get(WRITER, { id: post['@id'] })).value, post);
});

test('publishing by hand removes only the publish time, and saving a draft again removes neither', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/soon.md';
  const text = '---\ntitle: Soon\nstatus: draft\n---\n\nSoon\n';
  const { oid } = await files.save({ path, text, oid: null });
  const { '@id': id } = (await gateway.get(WRITER, { url: '/soon/' })).value;
  const [publishTime, unpublishTime] = ['2999-01-01T08:00:00.000Z', '2999-02-01T08:00:00.000Z'];
  assert.equal((await gateway.schedule.save(WRITER, id, { publishTime, unpublishTime })).ok, true);
  const times = async () => (await gateway.schedule.list(WRITER)).value.map((each) => [each.publishTime, each.unpublishTime]);
  const later = await files.save({ path, text: text.replace('\nSoon\n', '\nSooner\n'), oid });
  assert.deepEqual(await times(), [[publishTime, unpublishTime]]);
  await files.save({ path, text: text.replace('status: draft\n', ''), oid: later.oid });
  assert.deepEqual(await times(), [[undefined, unpublishTime]]);
});

test('a page unpublished without its waiting version loses the time of that version', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/soon.md';
  const text = '---\ntitle: Soon\n---\n\nSoon\n';
  await files.save({ path, text, oid: null });
  const { '@id': id } = (await gateway.get(WRITER, { url: '/soon/' })).value;
  assert.equal((await gateway.schedule.save(WRITER, id, { publishTime: '2999-01-01T08:00:00.000Z' })).ok, true);
  const { oid } = await fileAt(files, path);
  const waiting = await files.save({ path: 'src/drafts/pages/soon.md', text: text.replace('Soon\n---', 'Later\n---'), oid: null });
  const change = { path, text: text.replace('---\n\n', 'status: draft\n---\n\n'), oid };
  await assert.rejects(files.save({ ...change, waiting: null }), { code: 'conflict' });
  await files.save({ ...change, waiting: waiting.oid });
  assert.deepEqual((await gateway.schedule.list(WRITER)).value, []);
});

test('a new block that points to the same page as another never takes its ID', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const list = (id, name) => {
    const own = id ? { '@id': id } : {};
    const itemListElement = [
      { '@type': 'ListItem', ...own, position: 1, item: { '@id': 'p123' } },
      { '@type': 'ListItem', position: 2, item: { '@type': 'Thing', name } },
    ];
    return blockHtml('list', { '@type': 'ItemList', componentType: 'StandardList', itemListElement });
  };
  const save = async (body) => {
    const { oid } = await fileAt(files, path);
    await files.save({ path, text: `---\ntitle: About\n---\n\n${body}\n`, oid });
    const { text } = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    const ids = [...text.matchAll(/::block\{#(\w+)\}/g)].map((match) => match[1]);
    return Promise.all(ids.map(async (id) => [id, (await gateway.get(WRITER, { id })).value.itemListElement[0]['@id']]));
  };
  const [[block, entry]] = await save(list('', 'One'));
  const [added, old] = await save(`${list('', 'New')}\n\n${list(entry, 'Changed')}`);
  assert.deepEqual(old, [block, entry]);
  assert.ok(added[0] !== block && added[1] !== entry);
});

test('a block that only shows a menu keeps its ID when it is moved and edited', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const tabs = (menu, showIcons) =>
    blockHtml('tabs', { '@type': 'ItemList', componentType: 'PrimaryTabs', source: { '@id': menu }, showIcons });
  const save = async (...blocks) => {
    const { oid } = await fileAt(files, path);
    await files.save({ path, text: `---\ntitle: About\n---\n\n${blocks.join('\n\n')}\n`, oid });
    const { text } = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    return [...text.matchAll(/::block\{#(\w+)\}/g)].map((match) => match[1]);
  };
  const [first, second] = await save(tabs('m1', false), tabs('m2', false));
  assert.deepEqual(await save(tabs('m2', true), tabs('m1', true)), [second, first]);
  const added = await save(tabs('m3', true), tabs('m2', false), tabs('m1', false));
  assert.deepEqual(added.slice(1), [second, first]);
});

test('a block on a line with text keeps its ID when a block of its type is added or removed', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const save = async (edit) => {
    const { text, oid } = await fileAt(files, path);
    const body = text.slice(text.indexOf('\n---\n') + 5).trim();
    await files.save({ path, text: `---\ntitle: About\n---\n\n${edit(body)}\n`, oid });
    const { text: stored } = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    return { stored, inText: stored.match(/a ::block\{#(\w+)\} b/)[1] };
  };
  const card = (title) => blockHtml('cards', { items: [{ title }] });
  const { inText } = await save(() => `a ${card('In')} b`);
  assert.equal((await save((body) => `${body}\n\n${card('After')}`)).inText, inText);
  assert.equal((await save((body) => `${card('Before')}\n\n${body}`)).inText, inText);
  const { stored, inText: last } = await save((body) => body.slice(body.indexOf('\n\n')).trim());
  assert.equal(last, inText);
  assert.equal(new Set(stored.match(/#\w+/g)).size, 2);
  const { text, oid } = await fileAt(files, path);
  await files.save({ path, text: text.replace(/^a (.*) b$/m, '$1'), oid });
  assert.ok((await gateway.get(WRITER, { url: '/about-us/' })).value.text.startsWith(`::block{#${inText}}\n`));
});

test('blocks and their entries keep their IDs when one joins a line of text or leaves it', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const save = async (edit) => {
    const { text, oid } = await fileAt(files, path);
    const body = text.slice(text.indexOf('\n---\n') + 5).trim();
    await files.save({ path, text: `---\ntitle: About\n---\n\n${edit(body)}\n`, oid });
    const { text: stored } = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    const ids = [...stored.matchAll(/::block\{#(\w+)\}/g)].map((match) => match[1]);
    return Promise.all(ids.map(async (id) => [id, (await gateway.get(WRITER, { id })).value.itemListElement[0]['@id']]));
  };
  const card = (title) => blockHtml('cards', { items: [{ title }] });
  const first = await save(() => `${card('X')}\n\nc ${card('Y')} d`);
  assert.deepEqual(await save((body) => `a ${body}`), first);
  assert.deepEqual(await save((body) => body.replace(/^a /, '')), first);
  const twins = await save(() => `${card('X')}\n\n${card('X')}`);
  assert.deepEqual(await save((body) => body.slice(body.lastIndexOf('<div'))), twins.slice(1));
});

test('an entry added first to a block in a line of text gets an ID of its own', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const save = async (edit) => {
    const { text, oid } = await fileAt(files, path);
    await files.save({ path, text: edit(text), oid });
    const page = (await gateway.get(WRITER, { url: '/about-us/' })).value;
    const block = (await gateway.get(WRITER, { id: page.text.match(/a ::block\{#(\w+)/)[1] })).value;
    return block.itemListElement.map((entry) => entry['@id']);
  };
  const cardsOf = (...titles) => blockHtml('cards', { items: titles.map((title) => ({ title })) });
  const first = await save((text) => `${text.trimEnd()}\n\na ${cardsOf('X', 'Y')} b\n`);
  const next = await save((text) => text.replace(/a <div data-block.*<\/div>/, `a ${cardsOf('New', 'X', 'Y')}`));
  assert.deepEqual(next.slice(1), first);
  assert.equal(new Set(next).size, 3);
});

test("a block another page still publishes stays as it is, and this page's save gets a copy", async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const live = await fileAt(files, path);
  await files.save({ path, text: `${live.text.trimEnd()}\n\n${blockHtml('cards', { items: [{ title: 'One' }] })}\n`, oid: live.oid });
  const [, id] = (await gateway.get(WRITER, { url: '/about-us/' })).value.text.match(/#(\w+)\}$/);
  await files.save({ path: 'src/drafts/pages/about-us.md', text: live.text, oid: null });
  const other = 'src/content/pages/other.md';
  const page = {
    '@type': 'WebPage',
    '@id': 'other',
    url: '/other/',
    name: 'Other',
    text: `::block{#${id}}`,
    creativeWorkStatus: 'Published',
  };
  await gateway.save(WRITER, [{ document: page, openedAt: null }]);
  await gateway.publish(WRITER, 'other');
  const { text, oid } = await fileAt(files, other);
  await files.save({ path: other, text: text.replace('One', 'Two'), oid });
  const nameIn = async (block) => (await gateway.get(visitor, { id: block })).value.itemListElement[0].item.name;
  assert.equal(await nameIn(id), 'One');
  assert.equal(await nameIn(blockIdsOf((await gateway.get(visitor, { url: '/other/' })).value)[0]), 'Two');
});

test('a copied block gets an ID of its own on the first save, and keeps it', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const save = async (edit) => {
    const { text, oid } = await fileAt(files, path);
    await files.save({ path, text: edit(text), oid });
    return (await gateway.get(WRITER, { url: '/about-us/' })).value.text.match(/#\w+/g);
  };
  const block = blockHtml('cards', { items: [{ title: 'One' }] });
  const [original] = await save((text) => `${text.trimEnd()}\n\n${block}\n`);
  const [div] = (await fileAt(files, path)).text.match(/<div data-block.*<\/div>/);
  const copy = div.replace('data-props="{', 'data-props="{&quot;@id&quot;:&quot;c0py&quot;,');
  let sent;
  const first = await save((text) => (sent = text.replace(div, `${copy}\n\n${div}`)));
  assert.equal(first[1], original);
  assert.ok(![original, '#c0py'].includes(first[0]));
  assert.deepEqual(await save(() => sent), first);
  assert.deepEqual(await save((text) => text.replace('One', 'Two')), first);
});

test('an entry a waiting version removed keeps its ID when it comes back', async () => {
  const { files } = await site();
  const path = 'src/content/pages/about-us.md';
  const waitingPath = 'src/drafts/pages/about-us.md';
  const cardsOf = (...titles) => `---\ntitle: About\n---\n\n${blockHtml('cards', { items: titles.map((title) => ({ title })) })}\n`;
  await files.save({ path, text: cardsOf('One', 'Two'), oid: (await fileAt(files, path)).oid });
  const live = await fileAt(files, path);
  await files.save({ path: waitingPath, text: cardsOf('One'), oid: null });
  await files.save({ path: waitingPath, text: live.text, oid: (await fileAt(files, waitingPath)).oid });
  assert.equal(await fileAt(files, waitingPath), undefined);
});

test('a waiting version is saved when only the live page has a block the editor cannot show', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const waitingPath = 'src/drafts/pages/about-us.md';
  const text = `---\ntitle: About\n---\n\n${blockHtml('cards', { items: [{ title: 'One' }] })}\n`;
  await files.save({ path, text, oid: (await fileAt(files, path)).oid });
  const page = (await gateway.get(WRITER, { url: '/about-us/' })).value;
  const block = (await gateway.get(WRITER, { id: page.text.match(/#(\w+)/)[1] })).value;
  const [entry] = block.itemListElement;
  const image = { '@id': 'img1', caption: 'Ours' };
  await gateway.save(WRITER, [
    { document: { '@type': 'ImageObject', '@id': 'img1', contentUrl: '/a.webp', description: 'A' }, openedAt: null },
    { document: { ...block, itemListElement: [{ ...entry, item: { ...entry.item, image } }] }, openedAt: block.dateModified },
  ]);
  await gateway.publish(WRITER, page['@id']);
  await gateway.save(WRITER, [{ document: { ...page, text: 'Hi' }, openedAt: page.dateModified }]);
  const waiting = await fileAt(files, waitingPath);
  await files.save({ path: waitingPath, text: waiting.text.replace('Hi', 'Hello'), oid: waiting.oid });
  const changed = await fileAt(files, waitingPath);
  assert.match(changed.text, /Hello/);
  const [back] = (await fileAt(files, path)).text.match(/<div data-block.*<\/div>/);
  const edited = changed.text.replace('Hello', back.replace('One', 'Two'));
  await assert.rejects(files.save({ path: waitingPath, text: edited, oid: changed.oid }), { code: 'refused' });
});

test('a block and an entry added in a waiting version keep their IDs when it is published', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const waitingPath = 'src/drafts/pages/about-us.md';
  const live = await fileAt(files, path);
  const cardsOf = (titles) => blockHtml('cards', { items: titles.map((title) => ({ title })) });
  await files.save({ path: waitingPath, text: `---\ntitle: About\n---\n\n${cardsOf(['One', 'Two'])}\n\n${cardsOf(['New'])}\n`, oid: null });
  const waiting = await fileAt(files, waitingPath);
  const rows = async (reader) => {
    const { text } = (await gateway.get(reader, { url: '/about-us/' })).value;
    const ids = [...text.matchAll(/::block\{#(\w+)\}/g)].map((match) => match[1]);
    const blocks = await Promise.all(ids.map(async (id) => (await gateway.get(reader, { id })).value));
    return blocks.map(({ '@id': id, itemListElement }) => [id, itemListElement.map((entry) => entry['@id'])]);
  };
  const before = await rows(WRITER);
  const change = { path, text: waiting.text, oid: live.oid };
  await assert.rejects(files.save({ ...change, waiting: live.oid }), { code: 'conflict' });
  await files.check([{ ...change, waiting: waiting.oid }]);
  await files.save({ ...change, waiting: waiting.oid });
  assert.deepEqual(await rows(visitor), before);
  assert.equal(await fileAt(files, waitingPath), undefined);
});

test('a copy has what visitors see of a block, and the other page keeps its own unpublished changes', async () => {
  const { gateway, files } = await site();
  await put(
    gateway,
    draft('theirs', 'WebPage', { url: '/theirs/', name: 'Theirs', text: '::block{#shared}' }),
    draft('mine', 'WebPage', { url: '/mine/', name: 'Mine', text: '::block{#shared}' }),
    draft('other', 'WebPage', { url: '/other/', name: 'Other', text: 'Empty' }),
    tabs('shared', { name: 'Live' }),
  );
  for (const id of ['theirs', 'mine', 'other']) must(await gateway.publish(WRITER, id));
  const nameOf = async (reader, id) => (await gateway.get(reader, { id })).value.itemListElement[0].item.name;
  const mine = await fileAt(files, 'src/content/pages/mine.md');
  const waiting = await files.save({ path: 'src/drafts/pages/mine.md', text: `${mine.text}\nMore\n`, oid: null });
  const stored = (await gateway.get(WRITER, { id: 'shared' })).value;
  must(await gateway.save(WRITER, [{ document: tabs('shared', { name: 'Secret' }), openedAt: stored.dateModified }]));

  const other = await fileAt(files, 'src/content/pages/other.md');
  await files.save({ path: other.path, text: `${other.text}\n::block{#shared}\n`, oid: other.oid });
  const [copy] = blockIdsOf((await gateway.get(visitor, { id: 'other' })).value);
  assert.notEqual(copy, 'shared');
  assert.equal(await nameOf(visitor, copy), 'Live');

  await files.remove({ path: 'src/drafts/pages/mine.md', oid: waiting.oid });
  assert.equal(await nameOf(WRITER, 'shared'), 'Secret');
  assert.equal(await nameOf(visitor, 'shared'), 'Live');
});

test('a copy keeps the fields of a block that the editor has no place for', async () => {
  const { gateway, files } = await site();
  const video = {
    '@type': 'VideoObject',
    name: 'Tour',
    embedUrl: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    description: 'A tour of the shop',
    uploadDate: '2026-01-02',
  };
  const block = draft('clip', 'ItemList', {
    componentType: 'FilledCard',
    itemListElement: [{ '@type': 'ListItem', '@id': 'clipe', item: video }],
  });
  const of = (id) => draft(id, 'WebPage', { url: `/${id}/`, name: id, text: 'Hello\n\n::block{#clip}' });
  await put(gateway, of('one'), of('two'), block);
  const { path, text, oid } = await fileAt(files, 'src/content/pages/one.md');
  await files.save({ path, text: text.replace('Hello', 'Hi'), oid });
  const [copy] = blockIdsOf((await gateway.get(WRITER, { id: 'one' })).value);
  assert.notEqual(copy, 'clip');
  assert.deepEqual((await gateway.get(WRITER, { id: copy })).value.itemListElement[0].item, video);
});

test('a page keeps a block of a kind the editor does not know, through a save, a move, a hide and a restore', async () => {
  const { gateway, files } = await site();
  const image = { '@type': 'ImageObject', '@id': 'img1', contentUrl: '/a.webp', description: 'A' };
  const entry = {
    '@type': 'ListItem',
    '@id': 'holoe',
    item: { name: 'One', image: { '@id': 'img1', caption: 'Ours', name: 'Logo', width: 400 }, odd: [1, { deep: true, '@id': 'deep1' }] },
  };
  const photos = [{ '@id': 'img1', caption: 'A' }];
  const kinds = [
    draft('holo', 'ItemList', { componentType: 'Hologram', image: photos, itemListElement: [entry] }),
    draft('beacon', 'Event', {
      componentType: 'Beacon',
      blockType: 'beacon',
      image: photos,
      icon: { image: 'hero' },
      text: '::block{#inside}',
    }),
    draft('agenda', 'OfferCatalog', {
      blockType: 'gone/agenda',
      image: { '@id': 'img1', caption: 'Theirs' },
      itemListElement: [
        { '@type': 'Offer', '@id': 'offer', position: 2, price: 2 },
        { '@id': 'first', position: 1, item: { name: 'One' } },
      ],
    }),
    draft('words', 'ItemList', {
      blockType: 'gone/words',
      breakpoints: ['a'],
      itemListElement: ['a', null, { '@id': 'c', item: 'c' }, { '@id': 'd', item: ['d'] }],
    }),
    draft('single', 'ItemList', {
      componentType: 'Single',
      image: { '@type': 'ImageObject', contentUrl: '/b.webp', width: 400 },
      itemListElement: { '@type': 'ListItem', item: { text: '::block{#lamp}' } },
    }),
    draft('pictures', 'ItemList', {
      componentType: 'Pictures',
      itemListElement: [{ '@id': 'p', item: { '@type': 'ImageObject', contentUrl: '/b.webp' } }],
    }),
  ];
  const lines = kinds.map((block) => `::block{#${block['@id']}}`);
  await gateway.save(WRITER, [{ document: image, openedAt: null }]);
  await put(
    gateway,
    ...kinds,
    tabs('inside', { name: 'In it' }),
    tabs('lamp', { name: 'In one' }),
    draft('odd', 'WebPage', { url: '/odd/', name: 'Odd', text: ['Hello', ...lines].join('\n\n') }),
  );
  must(await gateway.publish(WRITER, 'odd'));
  const stored = async (id) => {
    const {
      dateModified: _modified,
      dateCreated: _created,
      creativeWorkStatus: _status,
      ...rest
    } = (await gateway.get(WRITER, { id })).value;
    return rest;
  };
  const all = [...kinds.map((block) => block['@id']), 'inside', 'lamp'];
  const before = await Promise.all(all.map(stored));

  const opened = await fileAt(files, 'src/content/pages/odd.md');
  const [holo, beacon, agenda] = opened.text.match(/<div data-block.*<\/div>/g);
  const saved = await files.save({
    path: opened.path,
    text: opened.text.replace('Hello', 'Hi').replace(`${holo}\n\n${beacon}\n\n${agenda}`, `${agenda}\n\n${beacon}\n\n${holo}`),
    oid: opened.oid,
  });
  assert.deepEqual(blockIdsOf(await stored('odd')), ['agenda', 'beacon', 'holo', 'words', 'single', 'pictures']);
  assert.deepEqual(await Promise.all(all.map(stored)), before);

  const moved = await fileAt(files, opened.path);
  const last = moved.text.match(/<div data-block.*<\/div>/g)[2];
  const { type, props } = parseBlock(last);
  await files.save({ path: opened.path, text: moved.text.replace(last, blockHtml(type, { ...props, hidden: true })), oid: saved.oid });
  assert.deepEqual(await stored('holo'), { ...before[0], hidden: true });

  const { text, oid } = await fileAt(files, opened.path);
  await files.save({ path: opened.path, text: text.replace(/<div data-block.*<\/div>/g, ''), oid });
  const { revisions } = await files.history(opened.path);
  assert.match(await files.revisionText(opened.path, revisions[1].id), /Hologram/);
});

test('a block that another page also uses is copied when this page is saved', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const opened = await fileAt(files, path);
  const page = (await gateway.get(visitor, { url: '/about-us/' })).value;
  const block = page.text.match(/::block\{#(\w+)\}/)[1];
  await gateway.save({ kind: 'account', id: 'other' }, [
    {
      document: {
        '@type': 'WebPage',
        '@id': 'shr01',
        url: '/shared/',
        name: 'Shared',
        text: `::block{#${block}}`,
        creativeWorkStatus: 'Draft',
      },
      openedAt: null,
    },
  ]);
  const before = (await gateway.get(WRITER, { id: block })).value;
  await files.save({ path, text: opened.text.replace('Hello', 'Hi'), oid: opened.oid });
  assert.deepEqual((await gateway.get(WRITER, { id: block })).value, before);
  const [copy] = blockIdsOf((await gateway.get(visitor, { url: '/about-us/' })).value);
  assert.notEqual(copy, block);
  assert.equal((await gateway.get(visitor, { id: copy })).value.itemListElement[0].item.name, 'Fast');
});

test("an app's block of another type stays a block of its page, and a page that places it gets a copy", async () => {
  const { gateway, files } = await site();
  const agenda = blockHtml('events/agenda', { '@type': 'Event', name: 'Fair' });
  const path = 'src/content/pages/fair.md';
  await files.save({ path, text: `---\ntitle: Fair\n---\n\nHi\n\n${agenda}\n`, oid: null });
  const block = parseBlock((await fileAt(files, path)).text.split('\n\n').at(-1));
  assert.equal(block?.type, 'events/agenda');
  assert.equal(block.props['@type'], 'Event');
  const [id] = blockIdsOf((await gateway.get(visitor, { url: '/fair/' })).value);
  await files.save({ path: 'src/content/pages/copy.md', text: `---\ntitle: Copy\n---\n\n::block{#${id}}\n`, oid: null });
  const [copy] = blockIdsOf((await gateway.get(visitor, { url: '/copy/' })).value);
  assert.notEqual(copy, id);
  assert.equal((await gateway.get(visitor, { id: copy })).value.name, 'Fair');
});
