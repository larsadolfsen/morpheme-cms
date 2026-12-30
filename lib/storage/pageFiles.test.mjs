import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { blockHtml } from '../blocks.mjs';
import { gatewaySchedule } from '../gateway/schedule.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { isPageFilePath, pageFiles, WRITER } from './pageFiles.mjs';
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

test('a block that another page also uses is not rewritten by saving this page', async () => {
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
  await assert.rejects(files.save({ path, text: opened.text.replace('Hello', 'Hi'), oid: opened.oid }), {
    code: 'refused',
    message: /also used somewhere else/,
  });
});
