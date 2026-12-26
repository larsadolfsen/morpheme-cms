import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayFailures } from './failures.mjs';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

test('a failure that comes again moves its entry at most once a minute, and is gone 30 days after the last one', async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let time = 0;
  const failures = gatewayFailures(connection, () => time);
  const fail = (at, more) => {
    time = at;
    return failures.save('a', { contract: 'api', operation: 'fetch', host: 'api.example.com', result: 'failed', ...more });
  };
  const times = async () =>
    (await connection.run('SELECT start_time FROM failures ORDER BY start_time')).map((row) => Date.parse(row.start_time));
  await fail(0);
  await fail(MINUTE - 1);
  assert.deepEqual(await times(), [0]);
  await fail(MINUTE);
  await fail(2 * MINUTE, { result: 'denied' });
  assert.deepEqual(await times(), [MINUTE, 2 * MINUTE]);
  time = MINUTE + 30 * DAY;
  await failures.deleteOld();
  assert.deepEqual(await times(), [2 * MINUTE]);
});
