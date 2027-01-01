import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { workerModules } from '../../../../scripts/worker-modules.mjs';
import { gatewaySchedule } from '../../../../lib/gateway/schedule.mjs';
import { gatewayStorage } from '../../../../lib/gateway/storage.mjs';
import { sqliteConnection } from '../../../../lib/storage/connection.mjs';
import { openStorage } from '../../../../lib/storage/storage.mjs';
import { mediaBucket } from '../../../../lib/storage/mediaBucket.mjs';
import { importDocuments } from '../../../../lib/storage/transfer.mjs';

const OID = (n) => String(n).repeat(40).slice(0, 40);
const IN_GIT = 'src/content/pages/prices.md';
const PAGE_FILE = `---
id: pr1
title: Prices
---

:::block{#b1}
{ "@type": "ItemList", "componentType": "FilledCard", "itemListElement": [] }
:::
`;

describe('the editor saves pages of the database through /api/content and everything else to git', () => {
  let github;
  let handleContent;
  let gateway;
  const gitCommits = [];
  let gitFails = false;
  let updateFails = false;
  let removed = null;
  let contentSave;
  const kept = new Map();
  let files = null;
  const realFetch = globalThis.fetch;

  before(async () => {
    [{ handleContent }] = await workerModules('editor-content.js');
    const outfile = join(await mkdtemp(join(tmpdir(), 'github-client-')), 'github.mjs');
    await build({
      entryPoints: [new URL('./github.ts', import.meta.url).pathname],
      bundle: true,
      format: 'esm',
      platform: 'node',
      outfile,
      logLevel: 'silent',
      plugins: [
        {
          name: 'stubs',
          setup(b) {
            b.onResolve({ filter: /^@site\/config$|\/i18n$/ }, (args) => ({ path: args.path, namespace: 'stub' }));
            b.onLoad({ filter: /.*/, namespace: 'stub' }, (args) => ({
              contents:
                args.path === '@site/config'
                  ? "export const config = { repo: { owner: 'o', name: 'n', branch: 'main' }, colors: 'src/data/colors.json', cookieList: 'src/data/cookie-list', fileRecords: 'src/data/files', folders: { media: 'public/images/uploads' } };"
                  : "const any = new Proxy(function () { return 'text'; }, { get: () => any, apply: () => 'text' }); export const t = any;",
              loader: 'js',
            }));
          },
        },
      ],
    });
    github = await import(pathToFileURL(outfile).href);

    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const onLiveChange = async () => {
      if (updateFails) throw new Error('No deploy hook');
    };
    gateway = { ...gatewayStorage(storage, { onLiveChange }), schedule: gatewaySchedule(storage) };
    const folder = await mkdtemp(join(tmpdir(), 'morpheme-client-'));
    await mkdir(join(folder, 'pages'));
    await writeFile(join(folder, 'pages', 'about.md'), '---\ntitle: About\npath: /about/\n---\n\nHello\n');
    await importDocuments(gateway, folder);

    globalThis.fetch = async (url, init = {}) => {
      const asked = new URL(url, 'https://site.test');
      if (asked.pathname.endsWith('/save')) contentSave = JSON.parse(init.body);
      if (asked.pathname.startsWith('/api/content/'))
        return handleContent(new Request(asked, init), {}, {}, { mayEdit: async () => ({ push: true }), gateway, files, uses: storage });
      const route = asked.pathname.slice('/api/github/'.length);
      const body = init.body ? JSON.parse(init.body) : {};
      const json = (value) => new Response(JSON.stringify(value), { headers: { 'content-type': 'application/json' } });
      if (route === 'head') return json({ commit: 'c1', tree: OID(1) });
      if (route === 'files')
        return json({
          commit: 'c1',
          tree: OID(1),
          folders: (body.folders ?? []).map(() => []),
          paths: (body.paths ?? []).map((path) => (path === IN_GIT ? { path, oid: OID(6) } : null)),
        });
      if (route === 'texts') return json({ texts: Object.fromEntries(body.oids.map((oid) => [oid, PAGE_FILE])) });
      if (route === 'trees')
        return json({
          trees: body.at.map(({ root }) => ({
            oid: root === OID(3) ? OID(4) : OID(5),
            entries: root === OID(3) ? [] : [{ name: removed, type: 'blob', oid: OID(7), binary: false }],
          })),
        });
      if (route === 'commit') {
        if (gitFails) return new Response('{}', { status: 409 });
        gitCommits.push(body);
        return json({
          commit: 'c2',
          blobs: Object.fromEntries(body.changes.filter((c) => c.content !== null).map((c) => [c.path, OID(2)])),
        });
      }
      if (route === 'graphql') {
        const nodes = removed
          ? [
              {
                oid: 'c3',
                tree: { oid: OID(3) },
                committedDate: '2026-01-01T00:00:00Z',
                author: { name: 'A', user: null },
                parents: { nodes: [{ tree: { oid: OID(8) } }] },
              },
            ]
          : [];
        return json({ data: { repository: { ref: { target: { history: { nodes } } } } } });
      }
      return new Response('{}', { status: 404 });
    };
  });

  after(() => {
    globalThis.fetch = realFetch;
  });

  test('the head says what is in the database too, and the folders show its pages as files', async () => {
    const at = await github.head();
    assert.match(at.commit, /^c1\+[0-9a-f]{40}/);
    const { folders } = await github.loadFolders({ pages: 'src/content/pages', blog: 'src/content/blog' }, 3, at);
    assert.deepEqual(
      folders.pages.map((f) => f.path),
      ['src/content/pages/about.md'],
    );
    assert.match(folders.pages[0].text, /Hello/);
    assert.deepEqual(folders.blog, []);
  });

  test('a change that is published but may not show on the site says so, and is kept', async () => {
    const told = [];
    github.onWarning((text) => told.push(text));
    const save = async (from, to) => {
      const [page] = await github.loadFiles(['src/content/pages/about.md']);
      await github.commit('Edit', [{ path: page.path, content: page.text.replace(from, to), oid: page.oid }]);
      assert.match((await github.loadFiles([page.path]))[0].text, new RegExp(to));
    };
    await save('Hello', 'Good day');
    assert.deepEqual(told, []);
    updateFails = true;
    await save('Good day', 'Hello');
    updateFails = false;
    assert.deepEqual(told, ['The change may not show on the site yet: No deploy hook']);
  });

  test('a page of the database is saved through the route and the rest to git, and a save of only pages has no git commit', async () => {
    const [page] = await github.loadFiles(['src/content/pages/about.md']);
    const both = await github.commit('Edit', [
      { path: page.path, content: page.text.replace('Hello', 'Hi'), oid: page.oid },
      { path: 'src/data/site.json', content: '{}', oid: OID(9) },
    ]);
    assert.equal(both.commit, 'c2');
    assert.equal(both.blobs['src/data/site.json'], OID(2));
    assert.notEqual(both.blobs[page.path], page.oid);
    assert.deepEqual(
      gitCommits.at(-1).changes.map((c) => c.path),
      ['src/data/site.json'],
    );

    const [again] = await github.loadFiles([page.path]);
    assert.match(again.text, /Hi/);
    assert.equal(again.oid, both.blobs[page.path]);
    const only = await github.commit('Edit', [{ path: page.path, content: again.text.replace('Hi', 'Yo'), oid: again.oid }]);
    assert.equal(only.commit, '');
    assert.equal(gitCommits.length, 1);
  });

  test('the colors of a database site are saved in the database, not to git', async () => {
    const before = gitCommits.length;
    const content = await readFile(new URL('../../../../demo/src/data/colors.json', import.meta.url), 'utf8');
    const saved = await github.commit('Colors', [{ path: 'src/data/colors.json', content, oid: null }]);
    const [file] = await github.loadFiles(['src/data/colors.json']);
    assert.equal(file.oid, saved.blobs[file.path]);
    assert.equal(gitCommits.length, before);
  });

  test('a cookie is saved in the database and its folder no longer reads git', async () => {
    const before = gitCommits.length;
    const path = 'src/data/cookie-list/ga.json';
    const saved = await github.commit('Cookie', [{ path, content: '{ "name": "_ga", "provider": "Google" }', oid: null }]);
    const [file] = await github.loadFiles([path]);
    assert.equal(file.oid, saved.blobs[path]);
    assert.match(file.text, /_ga/);
    const renamed = await github.commit('Rename', [{ path, content: file.text.replace('_ga', '_gid'), oid: file.oid }]);
    const { versions } = await github.versionsOf(path);
    assert.equal(versions.length, 2);
    assert.equal(await github.versionText(versions[1], path), file.text);

    gitFails = true;
    await assert.rejects(
      github.commit('Uninstall', [
        { path: 'src/data/apps.json', content: '{}', oid: OID(9) },
        { path, content: null, oid: renamed.blobs[path] },
      ]),
    );
    gitFails = false;
    assert.equal((await github.loadFiles([path])).length, 1);

    await github.commit('Remove', [{ path, content: null, oid: renamed.blobs[path] }]);
    assert.deepEqual(await github.loadFiles([path]), []);
    const [deleted] = await github.deletedFiles('src/data/cookie-list');
    assert.deepEqual([deleted.path, deleted.text], [path, file.text.replace('_ga', '_gid')]);
    assert.equal(gitCommits.length, before);
  });

  test('a page that is a file opens with its blocks as the editor draws them, and its ID', async () => {
    const [file] = await github.loadFiles([IN_GIT]);
    assert.equal(file.oid, OID(6));
    assert.match(file.text, /^---\nid: pr1\ntitle: Prices\n---\n\n<div data-block="cards" data-props="[^"]+"><\/div>\n$/);
  });

  test('an uploaded file is one of the site’s files, and its alt text, its removal and its return stay out of git', async () => {
    const before = gitCommits.length;
    const document = { '@type': 'ImageObject', '@id': 'k3p9x', contentUrl: '/media/2026/12/harbor-k3p9x.webp' };
    await gateway.save({ kind: 'account', id: 'editor' }, [{ document, openedAt: null }]);
    const folders = { media: 'public/images/uploads', data: 'src/data' };
    const load = async () => {
      const { media, data } = (await github.loadFolders(folders)).folders;
      return [media, data.filter((file) => file.path.startsWith('src/data/files/'))];
    };
    const [[file], [record]] = await load();
    assert.deepEqual([file.path, record.path], [`public${document.contentUrl}`, 'src/data/files/k3p9x.json']);

    const content = JSON.stringify({ src: document.contentUrl, categories: [], removed: [], alt: 'A harbor' });
    const { blobs } = await github.commit('Alt text', [{ path: record.path, content, oid: record.oid }]);
    assert.equal((await github.loadFiles([record.path]))[0].oid, blobs[record.path]);

    await github.commit('Delete', [
      { path: file.path, content: null, oid: file.oid },
      { path: record.path, content: null, oid: blobs[record.path] },
    ]);
    assert.deepEqual(await load(), [[], []]);
    const [deleted] = await github.deletedFiles(folders.media, { text: false });
    assert.equal(deleted.path, file.path);
    await github.commit('Restore', [{ path: file.path, content: '', oid: null, restore: deleted.id }]);
    assert.equal((await load())[0].length, 1);

    const own = { path: 'src/data/files/abcd1234.json', content: '{"src":"/images/a.png"}', oid: null };
    await github.commit('Tags', [own]);
    assert.deepEqual([gitCommits.length, gitCommits.at(-1).changes[0].path], [before + 1, own.path]);
  });

  test('a new image goes to the file storage of a site that has one and not to git, and an upload that fails says why', async () => {
    const before = gitCommits.length;
    await github.head();
    assert.equal(github.takesUploads(), false);
    files = mediaBucket({
      put: async (key, bytes) => kept.set(key, bytes) && { key },
      delete: async (key) => void kept.delete(key),
    });
    await github.head();
    assert.equal(github.takesUploads(), true);
    const image = (width, height) =>
      sharp({ create: { width, height, channels: 3, background: '#246' } })
        .webp()
        .toBuffer();
    const [file, record] = await github.upload('Pier.jpg', new Blob([await image(600, 400)]), [new Blob([await image(480, 320)])]);
    assert.match(file.path, /^public\/media\/\d{4}\/\d\d\/pier-.+\.webp$/);
    assert.equal(JSON.parse(record.text).src, file.path.replace('public', ''));
    assert.equal(kept.size, 2);
    assert.deepEqual(await github.loadFiles([file.path, record.path]), [file, record]);
    await assert.rejects(github.upload('notes.txt', new Blob(['text'])), /this type/);
    assert.equal(gitCommits.length, before);
  });

  test('a page that is a file, and a new page the database cannot hold, are committed to git', async () => {
    const before = gitCommits.length;
    const saved = await github.commit('New', [
      { path: 'src/content/pages/in-git.md', content: 'x', oid: OID(5) },
      { path: 'src/content/pages/news.md', content: '---\ntitle: News\n---\n<div data-block="posts"></div>\n', oid: null },
    ]);
    assert.equal(saved.commit, 'c2');
    assert.deepEqual(
      gitCommits
        .at(-1)
        .changes.map((c) => c.path)
        .sort(),
      ['src/content/pages/in-git.md', 'src/content/pages/news.md'],
    );
    assert.equal(gitCommits.length, before + 1);
  });

  test('a stale page id is the same conflict the editor already handles', async () => {
    const [page] = await github.loadFiles(['src/content/pages/about.md']);
    await assert.rejects(
      github.commit('Edit', [{ path: page.path, content: 'x', oid: OID(7) }]),
      (e) => e.constructor.name === 'ConflictError',
    );
  });

  test('versions, saved times and deleted pages come from the database for its pages', async () => {
    const path = 'src/content/pages/about.md';
    const { versions, publications } = await github.versionsOf(path);
    assert.ok(versions.length >= 2);
    assert.equal(publications.at(-1).operation, 'publish');
    assert.ok(publications.at(-1).at instanceof Date);
    assert.equal(versions[0].tree, '');
    assert.match(await github.versionText(versions[0], path), /Yo/);
    assert.ok((await github.savedAt([path]))[path] instanceof Date);
    const [file] = await github.loadFiles([path]);
    await github.commit('Delete', [{ path, content: null, oid: file.oid }]);
    const deleted = await github.deletedFiles('src/content/pages');
    assert.deepEqual(
      deleted.map((d) => d.path),
      [path],
    );
    assert.match(deleted[0].text, /Yo/);
  });

  test('a deleted page file that is put back is saved as git held it, with its IDs', async () => {
    removed = 'gone.md';
    const path = `src/content/pages/${removed}`;
    const [file] = (await github.deletedFiles('src/content/pages')).filter((f) => f.path === path);
    assert.match(file.text, /<div data-block="cards"/);
    await github.commit('Restore', [{ path, content: file.text, oid: null }]);
    assert.deepEqual(
      contentSave.changes.map((c) => c.content),
      [PAGE_FILE],
    );
    removed = null;
  });
});
