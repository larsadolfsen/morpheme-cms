import assert from 'node:assert/strict';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';
import { workerModules } from '../scripts/worker-modules.mjs';
import { gatewaySchedule } from '../lib/gateway/schedule.mjs';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { pageFiles } from '../lib/storage/pageFiles.mjs';
import { openStorage } from '../lib/storage/storage.mjs';
import { importDocuments } from '../lib/storage/transfer.mjs';
import { d1 } from './fixtures/d1.mjs';

describe('an autosave of a page in the database is flushed to the database, not to git', () => {
  let flushText;
  let handleAutosave;
  let sweepAutosaves;
  let handleContent;
  before(async () => {
    [{ flushText, handleAutosave, sweepAutosaves }, { handleContent }] = await workerModules('autosave.js', 'editor-content.js');
  });

  const site = async () => {
    const storage = openStorage(sqliteConnection(':memory:'));
    await storage.setup();
    const gateway = { ...gatewayStorage(storage), schedule: gatewaySchedule(storage) };
    const folder = await mkdtemp(join(tmpdir(), 'morpheme-autosave-'));
    await mkdir(join(folder, 'pages'));
    await writeFile(join(folder, 'pages', 'about.md'), '---\ntitle: About\npath: /about/\n---\n\nHello\n');
    await writeFile(join(folder, 'pages', 'soon.md'), '---\ntitle: Soon\nstatus: draft\npath: /soon/\n---\n\nLater\n');
    await writeFile(
      join(folder, 'pages', 'later.md'),
      '---\ntitle: Later\nstatus: scheduled\npublishAt: "2099-01-01T10:00:00Z"\npath: /later/\n---\n\nSoon\n',
    );
    await importDocuments(gateway, folder);
    return pageFiles(gateway, { writer: { kind: 'account', id: 'autosave' } });
  };
  const flush = (pages, path, text, id = 'waiting', opts) => flushText({}, {}, path, id, text, 'token', opts, pages);
  const about = 'src/content/pages/about.md';

  test('the edits of a published page become its waiting version, and the same edits again are the same', async () => {
    const pages = await site();
    const [live] = await pages.get([about]);
    assert.equal((await flush(pages, about, live.text.replace('Hello', 'Hello again'))).result, 'committed');
    const [waiting] = await pages.get(['src/drafts/pages/about.md']);
    assert.match(waiting.text, /Hello again/);
    assert.equal((await pages.get([about]))[0].text, live.text);
    assert.equal((await flush(pages, about, waiting.text)).result, 'same');
    assert.equal((await flush(pages, about, live.text)).result, 'same');
  });

  test('an autosave never changes what goes live at a scheduled time', async () => {
    const pages = await site();
    const [live] = await pages.get([about]);
    const path = 'src/drafts/pages/about.md';
    await pages.save({ path, text: live.text.replace('Hello', 'New prices'), oid: null });
    await pages.schedule({ path: about, publishTime: '2999-01-01T08:00:00.000Z' });
    const [before] = await pages.get([path]);
    assert.equal((await flush(pages, about, live.text.replace('Hello', 'Half typ'))).result, 'moved');
    assert.deepEqual(await pages.get([path]), [before]);

    const soon = 'src/content/pages/soon.md';
    await pages.schedule({ path: soon, publishTime: '2999-01-01T08:00:00.000Z' });
    const [draft] = await pages.get([soon]);
    assert.equal((await flush(pages, soon, draft.text.replace('Later', 'Half typ'))).result, 'moved');
    assert.deepEqual(await pages.get([soon]), [draft]);
  });

  test('an autosave of a text with a time saves the draft without it', async () => {
    const pages = await site();
    const [live] = await pages.get([about]);
    const typed = live.text.replace('Hello', 'Half typed').replace('title: About', 'title: About\npublishAt: "2020-01-01T08:00:00.000Z"');
    assert.equal((await flush(pages, about, typed)).result, 'committed');
    const [waiting] = await pages.get(['src/drafts/pages/about.md']);
    assert.match(waiting.text, /Half typed/);
    assert.doesNotMatch(waiting.text, /publishAt/);
  });

  test('a page that was never published is changed in place, as a draft', async () => {
    const pages = await site();
    const soon = 'src/content/pages/soon.md';
    const [file] = await pages.get([soon]);
    assert.equal((await flush(pages, soon, file.text.replace('Later', 'Much later'))).result, 'committed');
    const [after] = await pages.get([soon]);
    assert.match(after.text, /Much later/);
    assert.match(after.text, /status: draft/);
  });

  test('a new page at the address of an archived page is kept in the database, and its next edits are saved', async (t) => {
    const empty = { ref: { target: { oid: 'c1', tree: { oid: 'empty' } } }, t0: { entries: [] } };
    t.mock.method(globalThis, 'fetch', async () => Response.json({ data: { repository: empty } }));
    const pages = await site();
    const [live] = await pages.get([about]);
    await pages.remove({ path: about, oid: live.oid });
    const ctx = { waitUntil() {} };
    const make = (text) => flushText({}, ctx, 'src/content/pages/new.md', 'waiting', text, 'token', { create: true, to: about }, pages);
    const block = '---\ntitle: New\n---\n\n<div data-block="posts"></div>\n';
    await assert.rejects(pages.save({ path: about, text: block, oid: null }), { code: 'refused' });
    await assert.rejects(pages.save({ path: 'src/drafts/pages/about.md', text: block, oid: null }), { code: 'conflict' });
    const made = await make('---\ntitle: New\n---\n\nFirst\n');
    assert.deepEqual(made, { result: 'committed', path: about });
    const [file] = await pages.get([about]);
    assert.match(file.text, /First/);
    assert.equal((await flush(pages, about, file.text.replace('First', 'Second'))).result, 'committed');
    assert.match((await pages.get([about]))[0].text, /Second/);
    const to = 'src/content/pages/newer.md';
    const retitled = await flushText({}, ctx, about, 'waiting', file.text.replace('New', 'Newer'), 'token', { to }, pages);
    assert.deepEqual(retitled, { result: 'committed', path: about });
    assert.equal((await pages.archived()).length, 1);
  });

  test('a draft in git stays at its own address when its new title is the address of an archived page', async (t) => {
    const pages = await site();
    const [live] = await pages.get([about]);
    await pages.remove({ path: about, oid: live.oid });
    const draft = 'src/content/pages/new-page.md';
    const commits = [];
    const entry = (name, oid, type) => ({ name, oid, type, mode: type === 'tree' ? 16384 : 33188, object: { isBinary: false } });
    const trees = {
      root: [entry('src', 'src', 'tree')],
      src: [entry('content', 'content', 'tree')],
      content: [entry('pages', 'pages', 'tree')],
    };
    trees.pages = [entry('new-page.md', 'draft', 'blob')];
    t.mock.method(globalThis, 'fetch', async (_url, init) => {
      const { query, variables } = JSON.parse(init.body);
      if (query.includes('createCommitOnBranch')) {
        commits.push(variables.input.fileChanges);
        const commit = { oid: 'c2', tree: { oid: 'root2' }, f0: { oid: 'saved', object: { isBinary: false } } };
        return Response.json({ data: { createCommitOnBranch: { commit } } });
      }
      const text = '---\ntitle: New page\nstatus: draft\n---\n\nHi\n';
      const asked = Object.entries(trees).filter(([oid]) => init.body.includes(`"${oid}"`) || init.body.includes(`\\"${oid}\\"`));
      const answer = Object.fromEntries(asked.map(([, entries], i) => [`t${i}`, { entries }]));
      return Response.json({
        data: {
          repository: {
            ref: { target: { oid: 'c1', tree: { oid: 'root' } } },
            b0: { text, isBinary: false, isTruncated: false },
            ...answer,
          },
        },
      });
    });
    const flushed = await flushText(
      {},
      { waitUntil() {} },
      draft,
      'waiting',
      '---\ntitle: About\n---\n\nHi\n',
      'token',
      { to: about },
      pages,
    );
    assert.deepEqual(flushed, { result: 'committed', path: draft });
    assert.deepEqual([commits[0].additions.map((file) => file.path), commits[0].deletions], [[draft], []]);
  });

  test('an autosave is saved in the name of the one who wrote it, whoever sends it on', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url, { headers }) =>
      Response.json(
        String(url).endsWith('/user') ? { login: headers.authorization.slice(7) } : { permissions: { pull: true, push: true } },
      ),
    );
    const held = new Map();
    const FILES = {
      get: async (key) => (held.has(key) ? { arrayBuffer: async () => new TextEncoder().encode(held.get(key)).buffer } : null),
      put: async (key, value) => void held.set(key, value),
      delete: async (key) => void held.delete(key),
      list: async () => ({ objects: [...held.keys()].map((key) => ({ key })), truncated: false }),
    };
    const env = { CONTENT: d1(), FILES, GITHUB_PUBLISH_TOKEN: 'site' };
    const send = (handler, person, path, body, method = 'POST') =>
      handler(
        new Request(`https://site.test/api/${path}`, {
          method,
          body: JSON.stringify(body),
          headers: { cookie: `editor_session=${person}` },
        }),
        env,
        {},
      );
    const text = (words) => `---\ntitle: About\npath: /about/\n---\n\n${words}\n`;
    await send(handleContent, 'cleo', 'content/save', { changes: [{ path: about, content: text('Hello'), oid: null }] });
    const last = () => env.CONTENT.db.prepare('SELECT saved_by FROM revisions ORDER BY rowid DESC LIMIT 1').get().saved_by;
    assert.equal(last(), 'cleo');
    await send(handleAutosave, 'anna', 'autosave', { path: about, text: text('By Anna') }, 'PUT');
    assert.equal((await send(handleAutosave, 'bob', 'autosave/flush', { path: about })).status, 200);
    assert.equal(last(), 'anna');
    await send(handleAutosave, 'bob', 'autosave', { path: about, text: text('By Bob') }, 'PUT');
    assert.equal((await sweepAutosaves(env, Date.now() + 24 * 3_600_000, { waitUntil() {} })).flushed, 1);
    assert.equal(last(), 'bob');
  });

  test('an autosave of a scheduled page stays where it is, so the schedule is kept', async () => {
    const pages = await site();
    const later = 'src/content/pages/later.md';
    const [file] = await pages.get([later]);
    assert.equal((await flush(pages, later, file.text.replace('Soon', 'Sooner'))).result, 'moved');
    assert.equal((await pages.get([later]))[0].text, file.text);
  });

  test('an autosave the database cannot hold stays where it is, and a named version is not kept in the database', async () => {
    const pages = await site();
    const [live] = await pages.get([about]);
    assert.equal((await flush(pages, about, `${live.text}\n<div data-block="posts"></div>\n`)).result, 'moved');
    assert.equal((await flush(pages, about, live.text, 'spring')).result, 'moved');
    assert.equal((await pages.get(['src/drafts/pages/about.md'])).length, 0);
  });
});
