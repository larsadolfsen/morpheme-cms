import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleAppFailures } from './app-failures.js';

const get = (app) => new Request(`https://site.test/api/apps/${app}/failures`);
const failures = { list: async (id) => [{ contract: 'app', operation: 'task', host: '', result: 'failed', startTime: `of ${id}` }] };
const ids = new Map([['reviews', 'app_1']]);

test('gives the failures of one installed app to a person who may edit the site', async () => {
  const res = await handleAppFailures(get('reviews'), failures, async () => true, ids);
  assert.deepEqual(await res.json(), await failures.list('app_1'));
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await (await handleAppFailures(get('reviews'), null, async () => true, ids)).json(), [], 'without a database');
  assert.equal((await handleAppFailures(get('other'), failures, async () => true, ids)).status, 404);
  assert.equal((await handleAppFailures(get('reviews'), failures, async () => false, ids)).status, 401);
});
