import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { before, beforeEach, describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { workerModules } from '../scripts/worker-modules.mjs';

const PAGES = 'src/content/pages';
const ABOUT = `${PAGES}/about.md`;
const about = '---\nid: abpge\ntitle: About\n---\n\nOur text\n\n::block{#ablok}\n\n```block ablok\ncomponentType: FilledCard\n```\n';
const EDITOR = { kind: 'account', id: 'anna' };
const SITE = 'http://127.0.0.1:4321';

let localEditor;
let contentGateway;
let client;
let root;
let editor;

const put = (path, content) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};
const read = (path) => readFileSync(join(root, path), 'utf8');
const ask = (path, headers, init) =>
  editor(new Request(`${SITE}${path}`, { ...init, headers: { host: '127.0.0.1:4321', 'sec-fetch-site': 'same-origin', ...headers } }));

before(async () => {
  [{ localEditor }, { contentGateway }] = await workerModules('localEditor.js', 'editor-content.js');
  const dir = mkdtempSync(join(tmpdir(), 'local-editor-client-'));
  const site = {
    repo: { owner: 'me', name: 'site', branch: 'main' },
    folders: { pages: PAGES },
    colors: '',
    cookieList: 'src/data/cookie-list',
  };
  await build({
    entryPoints: [fileURLToPath(new URL('../src/editor/data/save/github.ts', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: join(dir, 'client.mjs'),
    logLevel: 'silent',
    plugins: [
      {
        name: 'client',
        setup(b) {
          b.onResolve({ filter: /^@site\/config$|\/i18n$/ }, ({ path }) => ({ path, namespace: 'stub' }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path }) => ({
            contents: path === '@site/config' ? `export const config = ${JSON.stringify(site)}` : 'export const t = { app: {} }',
          }));
        },
      },
    ],
  });
  globalThis.fetch = async (input, { headers, ...init } = {}) => {
    assert.match(String(input), /^\/api\//, 'the editor on your computer asked another computer');
    return ask(input, headers, init);
  };
  client = await import(pathToFileURL(join(dir, 'client.mjs')).href);
});

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'local-editor-'));
  put(ABOUT, about);
  put('.dev.vars', 'SECRET=example\n');
  put('node_modules/theme/readme.md', 'Theme\n');
  editor = localEditor(root).answer;
});

const openAbout = async () => {
  const { folders } = await client.loadFolders({ pages: PAGES }, 3, await client.head());
  return folders.pages.find(({ path }) => path === ABOUT);
};

test('a page that is a file in the site’s folder is saved in that file, without sign-in', async () => {
  assert.equal((await client.viewer()).canSave, true);
  const page = await openAbout();
  const { commit } = await client.commit('Edit', [{ ...page, content: page.text.replace('Our text', 'New text') }]);
  assert.equal(commit, '');
  assert.match(read(ABOUT), /New text/);
  assert.match((await openAbout()).text, /New text/);
  assert.ok((await client.savedAt([ABOUT]))[ABOUT] instanceof Date);
});

test('a file that was changed outside the editor is not overwritten', async () => {
  const page = await openAbout();
  put(ABOUT, about.replace('Our text', 'Text from another program'));
  await assert.rejects(client.commit('Edit', [{ ...page, content: page.text.replace('Our text', 'Late') }]), client.ConflictError);
  assert.match(read(ABOUT), /Text from another program/);
});

test('a page deleted in the editor can be put back as it was', async () => {
  const page = await openAbout();
  await client.commit('Delete', [{ ...page, content: null }]);
  assert.equal(existsSync(join(root, ABOUT)), false);
  editor = localEditor(root).answer;
  const [deleted, ...others] = await client.deletedFiles(PAGES);
  assert.deepEqual([deleted.path, others], [ABOUT, []]);
  await client.commit('Put back', [{ path: ABOUT, content: deleted.text, oid: null }]);
  assert.equal(read(ABOUT), about);
  assert.deepEqual(await client.deletedFiles(PAGES), []);
});

test('a page that moved to another address is not listed as deleted', async () => {
  const page = await openAbout();
  await client.commit('Move', [
    { ...page, content: null },
    { path: `${PAGES}/about-us.md`, content: page.text, oid: null },
  ]);
  assert.equal(existsSync(join(root, ABOUT)), false);
  assert.match(read(`${PAGES}/about-us.md`), /Our text/);
  assert.deepEqual(await client.deletedFiles(PAGES), []);
});

test('secrets, installed packages and files outside the folder can be neither read nor saved', async () => {
  const outside = mkdtempSync(join(tmpdir(), 'local-editor-outside-'));
  symlinkSync(outside, join(root, 'src/content/linked'));
  assert.deepEqual(await client.loadFiles(['.dev.vars', 'node_modules/theme/readme.md']), []);
  for (const path of ['.dev.vars', '.DEV.VARS', 'src/.env', 'node_modules/theme/new.md', '..\\new.md', 'src/content/linked/new.md'])
    await assert.rejects(client.commit('Add', [{ path, content: 'x', oid: null }]), path);
  assert.equal(read('.dev.vars'), 'SECRET=example\n');
  assert.equal(existsSync(join(outside, 'new.md')), false);
});

test('a save that can’t keep one of its files keeps none of them', async () => {
  symlinkSync(mkdtempSync(join(tmpdir(), 'local-editor-outside-')), join(root, 'src/linked'));
  put('src/data/list.json', '{}');
  const [list] = await client.loadFiles(['src/data/list.json']);
  for (const path of ['src/linked/new.json', 'src/data/list.json/new.json'])
    await assert.rejects(
      client.commit('Edit', [
        { ...list, content: '{"half":"done"}' },
        { path, content: 'x', oid: null },
      ]),
    );
  assert.equal(read('src/data/list.json'), '{}');
});

test('files that another program adds or removes don’t stop the editor', async () => {
  put('public/a.png', '\0picture');
  put('public/b.png', '\0picture');
  const page = await openAbout();
  const { folders } = await client.loadFolders({ all: 'public' }, 1);
  rmSync(join(root, 'public/b.png'));
  assert.equal((await ask(`/api/github/blob/${folders.all[0].oid}`)).status, 200);
  await client.commit('Delete', [{ ...page, content: null }]);
  put('.morpheme/deleted/.DS_Store', 'x');
  put('.morpheme/deleted/123/note.txt', 'x');
  assert.equal((await client.deletedFiles(PAGES)).length, 1);
});

describe('uploads', () => {
  const picture = async () => {
    const drawn = sharp({ create: { width: 600, height: 400, channels: 3, background: '#246' } });
    const size = await drawn.clone().resize(480, 320).webp().toBuffer();
    return client.upload('harbor.png', new Blob([await drawn.png().toBuffer()]), [new Blob([size])]);
  };
  const fileAt = (address) => join(root, '.morpheme', address);
  let site;

  beforeEach(async () => {
    site = { CONTENT: sqliteConnection(join(root, '.morpheme/site.sqlite')) };
    editor = localEditor(root, site).answer;
    await client.head();
  });

  test('an uploaded picture is kept in .morpheme/media and opens at its address with its smaller sizes', async () => {
    assert.equal(client.takesUploads(), true);
    await picture();
    const [record] = (await contentGateway(site).list(EDITOR, { type: 'ImageObject' })).value;
    const addresses = [record, ...record.encoding].map(({ contentUrl }) => contentUrl);
    assert.equal(addresses.length, 2);
    for (const address of addresses) {
      const answer = await ask(address, { 'sec-fetch-site': 'none' });
      assert.equal(answer.status, 200);
      assert.deepEqual(Buffer.from(await answer.arrayBuffer()), readFileSync(fileAt(address)));
    }

    const gateway = contentGateway(site);
    await gateway.archive(EDITOR, record['@id']);
    assert.equal((await gateway.delete(EDITOR, record['@id'])).ok, true);
    assert.deepEqual(addresses.map(fileAt).filter(existsSync), []);
  });

  test('a picture saved with a page of the repository stays in the repository', async () => {
    assert.equal(client.isLocal(), true);
    const path = 'public/images/uploads/2026/12/pier-ab1c.webp';
    const page = await openAbout();
    await client.commit('Edit', [
      { ...page, content: page.text.replace('Our text', '![Pier](/images/uploads/2026/12/pier-ab1c.webp)') },
      { path, content: new Uint8Array([1, 2, 3]), oid: null },
    ]);
    assert.deepEqual([...readFileSync(join(root, path))], [1, 2, 3]);
    assert.equal(existsSync(join(root, '.morpheme/media')), false);
  });

  test('an address outside the media folder opens nothing, and another host name gets no file', async () => {
    const [{ path }] = await picture();
    const address = path.replace('public', '');
    for (const outside of ['/media/../site.sqlite', '/media/2026/12/..%2F..%2F..%2Fsite.sqlite', '/media/2026/12/none-a1b2c.png'])
      assert.equal(await ask(outside), null, outside);
    assert.equal((await ask(address, { host: 'other.example' })).status, 403);
  });
});

test('an address of the site’s own is left to the site', async () => {
  assert.equal(await ask('/api/events.json', { 'sec-fetch-site': 'none' }), null);
});

test('another website and another host name get no answer', async () => {
  const body = JSON.stringify({ message: 'Edit', changes: [{ path: `${PAGES}/new.md`, content: 'eA==', oid: null }] });
  for (const headers of [
    { 'sec-fetch-site': 'cross-site' },
    { 'sec-fetch-site': 'same-site' },
    { 'sec-fetch-site': '', origin: 'https://other.example' },
    { host: 'other.example' },
  ])
    for (const [path, init] of [
      ['/api/github/head', {}],
      ['/api/github/commit', { method: 'POST', body }],
      ['/api/content/list', { method: 'POST', body: '{}' }],
    ])
      assert.equal((await ask(path, headers, init)).status, 403, `${path} ${JSON.stringify(headers)}`);
  assert.equal(existsSync(join(root, PAGES, 'new.md')), false);
});
