import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayFailures } from './failures.mjs';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

test('a failure that comes again makes one query a minute and moves its entry, and is gone 30 days after the last one', async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let queries = 0;
  const counted = { ...connection, run: (...query) => (queries++, connection.run(...query)) };
  let time = 0;
  const failures = gatewayFailures(counted, () => time);
  const fail = (at, more) => {
    time = at;
    return failures.save('a', { contract: 'api', operation: 'fetch', host: 'api.example.com', result: 'failed', ...more });
  };
  const times = async () =>
    (await connection.run('SELECT start_time FROM failures ORDER BY start_time')).map((row) => Date.parse(row.start_time));
  await fail(0);
  await fail(MINUTE - 1);
  assert.deepEqual([queries, await times()], [1, [0]]);
  await gatewayFailures(connection, () => MINUTE - 1).save('a', {
    contract: 'api',
    operation: 'fetch',
    host: 'api.example.com',
    result: 'failed',
  });
  assert.deepEqual(await times(), [0], 'also from another Worker');
  await fail(MINUTE);
  await fail(2 * MINUTE, { result: 'denied' });
  assert.deepEqual(await times(), [MINUTE, 2 * MINUTE]);
  time = MINUTE + 30 * DAY;
  await failures.deleteOld();
  assert.deepEqual(await times(), [2 * MINUTE]);
});

test('an app lists only its own failures, newest first, and none older than 30 days', async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let time = 0;
  const failures = gatewayFailures(connection, () => time);
  const task = { contract: 'app', operation: 'task', result: 'failed' };
  const call = { contract: 'api', operation: 'fetch', host: 'api.example.com', result: 'denied' };
  await failures.save('a', { ...task, operation: 'fetch' });
  time = DAY;
  await failures.save('a', task);
  await failures.save('b', task);
  time = 2 * DAY;
  await failures.save('a', call);
  time = 30 * DAY;
  assert.deepEqual(
    (await failures.list('a')).map((row) => ({ ...row })),
    [
      { ...call, startTime: new Date(2 * DAY).toISOString() },
      { ...task, host: '', startTime: new Date(DAY).toISOString() },
    ],
  );
});
