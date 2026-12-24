import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayStorage } from './storage.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing' };

const open = async (host) => {
  const storage = openStorage(sqliteConnection(':memory:'));
  await storage.setup();
  return gatewayStorage(storage, host);
};

test('an account saves, publishes and reads through the fixed shape', async () => {
  const gateway = await open();
  const saved = await gateway.save(writer, [{ document: page, openedAt: null }]);
  assert.equal(saved.ok, true);
  assert.equal(saved.value[0].name, 'Pricing');
  assert.deepEqual(await gateway.get(visitor, { url: '/pricing/' }), { ok: true, value: null });
  assert.equal((await gateway.publish(writer, 'p3k9w')).ok, true);
  assert.equal((await gateway.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
});

test('a visitor may read but never save, and nothing is written', async () => {
  const gateway = await open();
  const result = await gateway.save(visitor, [{ document: page, openedAt: null }]);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'denied');
  assert.equal((await gateway.get(writer, { id: 'p3k9w' })).value, null);
  assert.equal((await gateway.urls({ kind: 'app', id: 'a1' })).error.code, 'denied');
});

test('a stale save returns a conflict that names the documents', async () => {
  const gateway = await open();
  const { value } = await gateway.save(writer, [{ document: page, openedAt: null }]);
  await gateway.save(writer, [{ document: { ...page, name: 'First' }, openedAt: value[0].dateModified }]);
  const result = await gateway.save(writer, [{ document: { ...page, name: 'Second' }, openedAt: value[0].dateModified }]);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'conflict');
  assert.deepEqual(result.error.documents, ['p3k9w']);
});

test('a provider error becomes failed, never its own error', async () => {
  const gateway = await open();
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  const result = await gateway.delete(writer, 'p3k9w');
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'failed');
});

test("a visitor never sees the provider's own error text", async () => {
  const gateway = await open();
  const result = await gateway.list(visitor, { type: 'WebPage', filter: { rules: [{ field: 'name', comparison: 'nonsense' }] } });
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'failed');
  assert.equal(result.error.message, 'The storage operation list failed');
});

test('a call with no reader is denied, and an operation with no result returns null', async () => {
  const gateway = await open();
  assert.equal((await gateway.get(undefined, { id: 'site' })).error.code, 'denied');
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  assert.deepEqual(await gateway.archive(writer, 'p3k9w'), { ok: true, value: null });
});

test('a publish or an archive tells the host which rows to clear, and a host that fails only adds a warning', async () => {
  const cleared = [];
  const gateway = await open({ onLiveChange: async (ids) => void cleared.push(ids) });
  await gateway.save(writer, [{ document: page, openedAt: null }]);
  await gateway.publish(writer, 'p3k9w');
  await gateway.archive(writer, 'p3k9w');
  assert.deepEqual(cleared, [['p3k9w'], ['p3k9w']]);

  const failing = await open({
    onLiveChange: async () => {
      throw new Error('rate limited');
    },
  });
  await failing.save(writer, [{ document: page, openedAt: null }]);
  const published = await failing.publish(writer, 'p3k9w');
  assert.equal(published.ok, true);
  assert.match(published.warnings[0], /rate limited/);
  assert.equal((await failing.get(visitor, { url: '/pricing/' })).value.name, 'Pricing');
});

test('a read on a database that is not set up yet finds nothing', async () => {
  const gateway = gatewayStorage(openStorage(sqliteConnection(':memory:')));
  assert.deepEqual(await gateway.get({ kind: 'visitor' }, { url: '/' }), { ok: true, value: null });
  assert.deepEqual(await gateway.list({ kind: 'visitor' }, {}), { ok: true, value: [] });
});
