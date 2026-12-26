import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { gatewayTasks } from './tasks.mjs';

const START = Date.parse('2027-01-01T00:00:00Z');
const at = (minutes) => new Date(START + minutes * 60_000).toISOString();

async function setup() {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let time = START;
  const started = [];
  const failing = new Set();
  const tasks = gatewayTasks(connection, () => time);
  const start = async (owner, task) => {
    started.push(`${owner} ${task.name}`);
    if (failing.has(task.name)) throw new Error('not now');
  };
  const run = async (minutes, owner = 'a', schedules = []) => {
    time = START + minutes * 60_000;
    started.length = 0;
    await tasks.run(owner, (task) => start(owner, task), schedules);
    return [...started].sort();
  };
  return { tasks, run, failing };
}

test('a task starts once when its time has come, and one saved again under its name has only the new time', async () => {
  const { tasks, run } = await setup();
  await tasks.save('a', { name: 'one', scheduledTime: at(5), data: { booking: 'b4m9' } });
  await tasks.save('a', { name: 'moved', scheduledTime: at(5) });
  await tasks.save('a', { name: 'moved', scheduledTime: '2027-01-01T01:10:00+01:00' });
  await tasks.save('a', { name: 'cancelled', scheduledTime: at(5) });
  await tasks.delete('a', 'cancelled');
  assert.deepEqual(await run(4), []);
  assert.deepEqual(await run(5), ['a one']);
  assert.deepEqual(await run(6), []);
  assert.deepEqual(await run(10), ['a moved']);
  assert.deepEqual(await tasks.list('a'), { ok: true, value: [] });
});

test('a task on a schedule runs at once and then each period, also after a failure or a pause, until its app drops it', async () => {
  const { tasks, run, failing } = await setup();
  const sync = [{ name: 'sync', repeatFrequency: 'PT1H' }];
  await tasks.save('a', { name: 'sync', scheduledTime: at(30) });
  assert.deepEqual(await run(0, 'a', sync), ['a sync']);
  assert.deepEqual((await tasks.list('a')).value, [{ name: 'sync', scheduledTime: at(30), data: null }]);
  assert.deepEqual(await run(29, 'a', sync), []);
  assert.deepEqual(await run(30, 'a', sync), ['a sync']);
  failing.add('sync');
  assert.deepEqual(await run(60, 'a', sync), ['a sync']);
  failing.clear();
  assert.deepEqual(await run(61, 'a', sync), ['a sync']);
  assert.deepEqual(await run(119, 'a', sync), []);
  assert.deepEqual(await run(330, 'a', sync), ['a sync']);
  assert.deepEqual(await run(359, 'a', sync), []);
  assert.deepEqual(await run(400, 'a', []), []);
  assert.deepEqual(await run(401, 'a', sync), ['a sync']);
});

test('a schedule made shorter counts from now, not from the end of the old period', async () => {
  const { run } = await setup();
  await run(0, 'a', [{ name: 'sync', repeatFrequency: 'P1D' }]);
  const shorter = [{ name: 'sync', repeatFrequency: 'PT5M' }];
  assert.deepEqual(await run(10, 'a', shorter), []);
  assert.deepEqual(await run(15, 'a', shorter), ['a sync']);
});

test('a task that fails is tried again on the next run, and the others still run', async () => {
  const { tasks, run, failing } = await setup();
  for (const name of ['bad', 'good']) await tasks.save('a', { name, scheduledTime: at(1) });
  failing.add('bad');
  assert.deepEqual(await run(1), ['a bad', 'a good']);
  failing.clear();
  assert.deepEqual(await run(2), ['a bad']);
  assert.deepEqual(await run(3), []);
});

test('two runs at the same time start a task once, and one cut off is started again', async () => {
  const { tasks, run } = await setup();
  await tasks.save('a', { name: 'one', scheduledTime: at(0) });
  let starts = 0;
  const never = () => new Promise(() => void starts++);
  void tasks.run('a', never);
  void tasks.run('a', never);
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(starts, 1);
  assert.deepEqual(await run(1), ['a one']);
});

test('more failing tasks than one run starts take turns with the others', async () => {
  const { tasks, run, failing } = await setup();
  for (let i = 0; i < 50; i++) {
    failing.add(`bad ${i}`);
    await tasks.save('a', { name: `bad ${i}`, scheduledTime: at(0) });
  }
  await tasks.save('a', { name: 'once', scheduledTime: at(1) });
  failing.add('once');
  await run(1);
  await run(2);
  failing.delete('once');
  assert.ok([...(await run(3)), ...(await run(4))].includes('a once'));
});

test('a database error while one task ends does not leave the others unfinished', async (t) => {
  t.mock.method(console, 'error', () => {});
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let deletes = 0;
  const run = async (sql, args) => {
    if (sql.startsWith('DELETE') && deletes++ === 0) throw new Error('D1 is busy');
    return connection.run(sql, args);
  };
  const tasks = gatewayTasks({ ...connection, run }, () => START);
  for (const name of ['fast', 'slow']) await tasks.save('a', { name, scheduledTime: at(0) });
  let finished = 0;
  await tasks.run('a', async ({ name }) => {
    if (name === 'slow') await new Promise((resolve) => setTimeout(resolve, 20));
    finished++;
  });
  assert.equal(finished, 2);
});

test('a task saved again while it runs is kept', async () => {
  const { tasks } = await setup();
  await tasks.save('a', { name: 'again', scheduledTime: at(0) });
  await tasks.run('a', () => tasks.save('a', { name: 'again', scheduledTime: at(60) }));
  assert.deepEqual((await tasks.list('a')).value, [{ name: 'again', scheduledTime: at(60), data: null }]);
});

test('an owner reaches only its own tasks, and a run starts only the tasks of its owner', async () => {
  const { tasks, run } = await setup();
  await tasks.save('a', { name: 'same', scheduledTime: at(1) });
  await tasks.save('b', { name: 'same', scheduledTime: at(2) });
  await tasks.delete('b', 'same');
  assert.equal((await tasks.list('a')).value.length, 1);
  assert.deepEqual(await run(5, 'b'), []);
  assert.deepEqual(await run(6), ['a same']);
});

test('a task without a name or a time is refused', async () => {
  const { tasks } = await setup();
  for (const task of [
    undefined,
    { name: '', scheduledTime: at(1) },
    { name: 'x' },
    ...['soon', '12345', '2027-07-05T09:00', '9999-12-31T23:59-12:00'].map((scheduledTime) => ({ name: 'x', scheduledTime })),
  ])
    assert.equal((await tasks.save('a', task)).error.code, 'failed');
});

test('a run finds the due tasks by their time, so waiting ones are not read', async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  const plans = [];
  const watched = {
    ...connection,
    run: async (sql, args) => {
      plans.push(...(await connection.run(`EXPLAIN QUERY PLAN ${sql}`, args)).map(({ detail }) => detail));
      return connection.run(sql, args);
    },
  };
  await gatewayTasks(watched).run('a', async () => {});
  assert.ok(plans.includes('SEARCH tasks USING INDEX tasks_owner_time (owner=? AND scheduled_time<?)'), plans.join());
});
