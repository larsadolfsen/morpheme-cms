import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { blockHtml } from '../blocks.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { isPageFilePath, pageFiles } from './pageFiles.mjs';
import { openStorage } from './storage.mjs';
import { importDocuments } from './transfer.mjs';

const visitor = { kind: 'visitor' };
const cards = blockHtml('cards', { items: [{ title: 'Fast', text: 'Served from the edge' }] });
const about = `---\ntitle: "About"\npath: "/about-us/"\n---\n\nHello\n\n${cards}\n`;

const site = async () => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  const gateway = gatewayStorage(storage);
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
  assert.deepEqual([await shown('/about-us/'), await shown('/about/')], [false, true]);
});

test('removing a page archives it, and it comes back only by its id', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/blog/first.md';
  const opened = await fileAt(files, path);
  await files.remove({ path, oid: opened.oid });
  assert.equal(await fileAt(files, path), undefined);
  assert.equal((await gateway.get(visitor, { url: '/first/' })).value, null);
  const [gone] = await files.archived();
  assert.equal(gone.path, path);
  await files.restore(gone.id);
  assert.equal((await gateway.get(visitor, { url: '/first/' })).value.name, 'First');
});

test('a new page at an archived page’s address is its own page, and never brings the old one back', async () => {
  const { gateway, files } = await site();
  const path = 'src/content/pages/about-us.md';
  const old = (await gateway.get(visitor, { url: '/about-us/' })).value;
  await files.remove({ path, oid: (await fileAt(files, path)).oid });
  await files.save({ path, text: '---\ntitle: New about\nstatus: draft\n---\n\nSoon\n', oid: null });
  assert.equal((await gateway.get(visitor, { url: '/about-us/' })).value, null);
  assert.equal((await files.history(path)).length, 1);
  const [gone] = await files.archived();
  assert.equal(gone.id, old['@id']);
  await assert.rejects(files.restore(gone.id), { code: 'exists' });
  await files.remove({ path, oid: (await fileAt(files, path)).oid });
  const ids = (await files.archived()).map((file) => file.id);
  assert.equal(new Set(ids).size, 2);
  await files.restore(gone.id);
  const back = (await gateway.get(visitor, { url: '/about-us/' })).value;
  assert.deepEqual([back['@id'], back.name, back.text], [old['@id'], old.name, old.text]);
});

test('the history of a page lists its revisions, and a revision comes back as the text it had', async () => {
  const { files } = await site();
  const path = 'src/content/pages/about-us.md';
  const opened = await fileAt(files, path);
  await files.save({ path, text: opened.text.replace('Hello', 'Second'), oid: opened.oid });
  const revisions = await files.history(path);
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
