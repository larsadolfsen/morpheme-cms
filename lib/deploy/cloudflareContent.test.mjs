import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { copyContent } from './cloudflareContent.mjs';

const WRITER = { kind: 'account', id: 'a' };
const VISITOR = { kind: 'visitor' };

const open = async (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'morpheme-copy-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const live = join(folder, 'live.sqlite');
  const connection = sqliteConnection(live);
  const storage = openStorage(connection);
  await storage.setup();
  const ask = async (statements) => {
    const db = new DatabaseSync(live);
    const results = statements.map((sql) => db.prepare(sql).all());
    db.close();
    return results;
  };
  return { file: join(folder, 'build.sqlite'), gateway: gatewayStorage(storage), ask };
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

  await copyContent(ask, file);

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
  await assert.rejects(copyContent(failing('Authentication error [code: 10000]'), file), /Authentication error/);
  await assert.rejects(copyContent(failing("Couldn't find a D1 DB named 'given' (bound as 'CONTENT')"), file), /given/);
  await assert.rejects(copyContent(failing('no such table: redirects: SQLITE_ERROR'), file), /redirects/);
  for (const message of [
    'no such table: rows: SQLITE_ERROR',
    "Couldn't find an auto-provisioned D1 DB named 'a-content'",
    "Couldn't find a D1 DB with name or binding 'a-content'",
  ]) {
    await copyContent(failing(message), file);
    const copy = gatewayStorage(openStorage(sqliteConnection(file)));
    assert.deepEqual((await copy.list(VISITOR, { type: 'WebPage' })).value, []);
  }
});
