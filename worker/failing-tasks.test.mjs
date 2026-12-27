import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleFailingTasks } from './failing-tasks.js';

const until = '2027-01-02T00:00:00.000Z';
const row = (app) => ({ app, tasks: 1, name: 'sync', startTime: '2027-01-01T00:00:00.000Z' });

function setup({ may = true, database = true } = {}) {
  const hidden = [];
  const tasks = {
    failing: async () => ({ until, apps: [row('id-news'), row('id-removed')] }),
    hideFailing: async (...seen) => void hidden.push(seen),
  };
  const ask = (method, body) =>
    handleFailingTasks(
      new Request('https://site.test/api/apps/failing-tasks', { method, body: body && JSON.stringify(body) }),
      database ? tasks : null,
      async () => may,
      new Map([['id-news', 'news']]),
    );
  return { ask, hidden };
}

test('lists the failing tasks of the apps on the site, by the folder of each app, and hides those the person saw', async () => {
  const { ask, hidden } = setup();
  const seen = await (await ask('GET')).json();
  assert.deepEqual(seen, { until, apps: [{ ...row('id-news'), app: 'news' }] });
  assert.equal((await ask('POST', { until })).status, 204);
  assert.deepEqual(hidden, [[until, ['id-news']]]);
});

test('a person who may not edit the site sees and hides nothing', async () => {
  const { ask, hidden } = setup({ may: false });
  assert.equal((await ask('GET')).status, 401);
  assert.equal((await ask('POST', { until })).status, 401);
  assert.deepEqual(hidden, []);
});

test('a site without a database has none, and a time that is not one is refused', async () => {
  assert.deepEqual((await (await setup({ database: false }).ask('GET')).json()).apps, []);
  assert.equal((await setup().ask('POST', { until: 'soon' })).status, 400);
});
