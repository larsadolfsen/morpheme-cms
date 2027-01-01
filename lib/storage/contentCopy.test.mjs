import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from './connection.mjs';
import { entriesWithRows } from './pageBody.mjs';
import { openStorage } from './storage.mjs';
import { askFile, copyContent } from './contentCopy.mjs';

const WRITER = { kind: 'account', id: 'a' };
const BEFORE = 'SELECT 1';
const VISITOR = { kind: 'visitor' };

const open = async (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'morpheme-copy-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const live = join(folder, 'live.sqlite');
  const connection = sqliteConnection(live);
  const storage = openStorage(connection);
  await storage.setup();
  return { file: join(folder, 'build.sqlite'), gateway: gatewayStorage(storage), ask: askFile(live) };
};
const page = (id, url, name) => ({ '@type': 'WebPage', '@id': id, url, name, text: name, creativeWorkStatus: 'Draft' });
const save = async (gateway, document) => {
  const openedAt = (await gateway.get(WRITER, { id: document['@id'] })).value?.dateModified ?? null;
  const saved = await gateway.save(WRITER, [{ document, openedAt }]);
  assert.ok(saved.ok, saved.error?.message);
};

test('the build reads what a visitor reads: published pages and their old addresses, never a draft or a message', async (t) => {
  const { file, gateway, ask } = await open(t);
  await save(gateway, page('p1', '/old/', 'First'));
  await gateway.publish(WRITER, 'p1');
  await save(gateway, { ...page('p1', '/new/', 'Second'), previousUrls: [{ url: '/old/' }] });
  await gateway.publish(WRITER, 'p1');
  await save(gateway, { ...page('p1', '/new/', 'Unpublished edit'), previousUrls: [{ url: '/old/' }] });
  await save(gateway, page('p2', '/draft/', 'Draft text'));
  await save(gateway, { '@type': 'Person', '@id': 'a1', name: 'Ada', email: 'ada@example.com', creativeWorkStatus: 'Draft' });
  await gateway.publish(WRITER, 'a1');
  await save(gateway, { '@type': 'Message', '@id': 'm1', text: 'From a visitor', creativeWorkStatus: 'Draft' });

  await copyContent(ask, file, BEFORE);

  const copy = gatewayStorage(openStorage(sqliteConnection(file)));
  for (const read of [
    (from) => from.list(VISITOR, { type: 'WebPage' }),
    (from) => from.get(VISITOR, { url: '/old/' }),
    (from) => from.get(VISITOR, { url: '/draft/' }),
    (from) => from.urls(VISITOR),
  ])
    assert.deepEqual(await read(copy), await read(gateway));
  assert.equal((await copy.get(VISITOR, { url: '/old/' })).value.url, '/new/');
  assert.deepEqual(
    (await copy.list(VISITOR, { type: 'WebPage' })).value.map(({ name }) => name),
    ['Second'],
  );
  const held = JSON.stringify(new DatabaseSync(file).prepare('SELECT * FROM rows').all());
  for (const unseen of ['From a visitor', 'Unpublished edit', 'Draft text', 'ada@example.com']) assert.ok(!held.includes(unseen), unseen);
  assert.ok(held.includes('Ada'));
});

test('a database that cannot be read stops the build, and one that is not set up yet is empty', async (t) => {
  const { file } = await open(t);
  const failing = (message) => async () => {
    throw new Error(message);
  };
  await assert.rejects(copyContent(failing('Authentication error [code: 10000]'), file, BEFORE), /Authentication error/);
  for (const table of ['redirects', 'tasks'])
    await assert.rejects(copyContent(failing(`no such table: ${table}: SQLITE_ERROR`), file, BEFORE), new RegExp(table));
  for (const ask of [failing('no such table: rows: SQLITE_ERROR'), async () => null]) {
    assert.equal(await copyContent(ask, file, BEFORE), null);
    const copy = gatewayStorage(openStorage(sqliteConnection(file)));
    assert.deepEqual((await copy.list(VISITOR, { type: 'WebPage' })).value, []);
  }
});

test('a content file is not shown at an address that a page off the site holds, in the build as on a visit', async (t) => {
  const { file, gateway, ask } = await open(t);
  await save(gateway, page('p1', '/archived/', 'Archived'));
  await gateway.publish(WRITER, 'p1');
  await save(gateway, page('p1', '/archived-while-moving/', 'Archived'));
  await gateway.archive(WRITER, 'p1');
  await save(gateway, { ...page('p2', '/draft/', 'Draft'), previousUrls: [{ url: '/before-draft/' }] });

  await copyContent(ask, file, BEFORE);

  const copy = gatewayStorage(openStorage(sqliteConnection(file)));
  const files = ['/archived/', '/archived-while-moving/', '/draft/', '/before-draft/', '/free/'].map((path) => ({ data: { path } }));
  const shown = (from) => entriesWithRows(from, files, { type: 'WebPage', addressOf: (each) => each.data.path });
  assert.deepEqual(await shown(copy), [{ data: { path: '/free/' } }]);
  assert.deepEqual(await shown(copy), await shown(gateway));
  assert.deepEqual((await copy.urls(VISITOR)).value.sort(), (await gateway.urls(VISITOR)).value.sort());
});
