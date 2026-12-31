import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatewayDeploy } from '../gateway/deploy.mjs';
import { addressTag, LISTS_TAG, PAGES_TAG } from './cacheTags.mjs';
import { sqliteConnection } from './connection.mjs';
import { purges } from './purges.mjs';
import { openStorage } from './storage.mjs';

const open = async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  return connection;
};

const host = (...answers) => {
  const asked = [];
  const purge = async (tags) => {
    asked.push(tags);
    const answer = answers.shift() ?? { success: true };
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { asked, purge };
};

test('a purge the host refuses is kept and sent again in one request, and a purge that succeeds is not kept', async () => {
  const { asked, purge } = host({ success: false }, { success: true }, { success: false }, { success: false });
  const queue = purges(await open(), purge);
  await queue.clear(['a', 'b']);
  await queue.clear(['c']);
  await queue.clear(['d']);
  assert.equal(await queue.retry(), 0);
  assert.equal(await queue.retry(), 3);
  assert.deepEqual(asked, [['a', 'b'], ['c'], ['d'], ['a', 'b', 'd'], ['a', 'b', 'd']]);
  assert.equal(await queue.retry(), 0);
  assert.equal(asked.length, 5);
});

test('a tag kept again while a retry purges it stays kept', async () => {
  const connection = await open();
  const { purge } = host({ success: false });
  const queue = purges(connection, async (tags) => {
    await connection.batch([{ sql: 'INSERT OR REPLACE INTO purges (tag, kept) VALUES (?, ?)', args: [tags[0], 'again'] }]);
    return { success: true };
  });
  await purges(connection, purge).clear(['a']);
  assert.equal(await queue.retry(), 1);
  assert.deepEqual(
    (await connection.run('SELECT tag FROM purges')).map((row) => row.tag),
    ['a'],
  );
});

test('a purge that throws is kept like a refused one', async () => {
  const { asked, purge } = host(new Error('offline'));
  const queue = purges(await open(), purge);
  await queue.clear(['a']);
  assert.equal(await queue.retry(), 1);
  assert.deepEqual(asked, [['a'], ['a']]);
});

test('an update on the named host clears the changed pages and answers live, and fails when no host is named', async () => {
  const connection = await open();
  const { asked, purge } = host();
  const storage = { urls: async () => ['/about/'], list: async () => [{ '@id': 'popup' }] };
  const deploy = gatewayDeploy({ provider: 'cloudflare' }, { connection, storage, purge });
  assert.deepEqual(await deploy.update(['about']), { ok: true, value: 'live' });
  assert.deepEqual(asked, [['about', addressTag('/about/'), LISTS_TAG]]);
  await deploy.update(['popup']);
  assert.ok(asked[1].includes(PAGES_TAG), 'a promotion is on pages that never named it');
  assert.equal((await gatewayDeploy(undefined, { connection, storage, purge }).update(['about'])).ok, false);
});
