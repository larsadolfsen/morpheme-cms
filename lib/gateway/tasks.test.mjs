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
  const run = async (minutes, owner = 'a', schedules = [], options = undefined) => {
    time = START + minutes * 60_000;
    started.length = 0;
    await tasks.run(owner, (task) => start(owner, task), schedules, options);
    return [...started].sort();
  };
  const minutesStarted = async (from, to, ...rest) => {
    const minutes = [];
    for (let minute = from; minute <= to; minute++) if ((await run(minute, ...rest)).length) minutes.push(minute);
    return minutes;
  };
  return { connection, tasks, run, failing, minutesStarted };
}

const DAY = 24 * 60;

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

test('a failing task waits twice as long before each new try, up to an hour, and stops after 24 hours until it is saved again', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, run, failing, minutesStarted } = await setup();
  await tasks.save('a', { name: 'bad', scheduledTime: at(0) });
  failing.add('bad');
  const minutes = await minutesStarted(0, 2 * DAY);
  assert.deepEqual(minutes.slice(0, 10), [0, 1, 3, 7, 15, 31, 63, 123, 183, 243]);
  assert.ok(minutes.at(-1) < DAY && minutes.at(-1) >= DAY - 60, String(minutes.at(-1)));
  assert.equal((await tasks.list('a')).value.length, 1);
  failing.clear();
  await tasks.save('a', { name: 'bad', scheduledTime: at(2 * DAY) });
  assert.deepEqual(await run(2 * DAY + 1), ['a bad']);
  assert.deepEqual((await tasks.list('a')).value, []);
});

test('a failing repeating task is tried again after each set time, for at most 24 hours, and never stops for good', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { failing, minutesStarted } = await setup();
  failing.add('sync');
  const hourly = await minutesStarted(0, 2 * DAY, 'a', [{ name: 'sync', repeatFrequency: 'PT1H' }]);
  const everyHour = Array.from({ length: 48 }, (_, hour) => [0, 1, 3, 7, 15, 31].map((minute) => hour * 60 + minute)).flat();
  assert.deepEqual(hourly, [...everyHour, 2 * DAY]);
  const weekly = await minutesStarted(0, 8 * DAY, 'b', [{ name: 'sync', repeatFrequency: 'P1W' }]);
  assert.deepEqual(
    weekly.filter((minute) => minute >= DAY).slice(0, 4),
    [0, 1, 3, 7].map((minute) => 7 * DAY + minute),
  );
});

test('a task that never stops is tried on each run, also after 24 hours', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, failing, minutesStarted } = await setup();
  await tasks.save('cms:pages', { name: 'publish', scheduledTime: at(0) });
  failing.add('publish');
  assert.equal((await minutesStarted(0, DAY + 9, 'cms:pages', [], { stops: false })).length, DAY + 10);
});

test('a task whose runs are cut off stops after 24 hours too', async () => {
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let time = START;
  let starts = 0;
  const tasks = gatewayTasks(connection, () => time);
  await tasks.save('a', { name: 'endless', scheduledTime: at(0) });
  for (; time < START + 2 * DAY * 60_000; time += 60_000) {
    void tasks.run('a', () => new Promise(() => void starts++));
    await new Promise((resolve) => setImmediate(resolve));
  }
  assert.ok(starts > 25 && starts < 35, String(starts));
});

test('the apps whose tasks have failed for 24 hours are listed until the tasks work or someone hides them, and a new failure shows again', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, run, failing, minutesStarted } = await setup();
  const sync = [{ name: 'sync', repeatFrequency: 'PT1H' }];
  failing.add('sync').add('once').add('later');
  await tasks.save('b', { name: 'once', scheduledTime: at(0) });
  await tasks.save('b', { name: 'later', scheduledTime: at(60) });
  await minutesStarted(0, DAY - 1, 'a', sync);
  await minutesStarted(0, DAY - 1, 'b');
  assert.deepEqual((await tasks.failing()).apps, []);
  await run(DAY, 'a', sync);
  const seen = await tasks.failing();
  assert.deepEqual(seen.apps, [
    { app: 'a', tasks: 1, name: 'sync', startTime: at(0) },
    { app: 'b', tasks: 1, name: 'once', startTime: at(0) },
  ]);
  await run(DAY + 60, 'b');
  assert.equal((await tasks.failing()).apps[1].tasks, 2);
  await tasks.hideFailing(seen.until, ['b']);
  assert.equal((await tasks.failing()).apps.length, 2);
  await tasks.hideFailing(seen.until, ['a', 'b']);
  await run(DAY + 120, 'a', sync);
  assert.deepEqual((await tasks.failing()).apps, [{ app: 'b', tasks: 1, name: 'later', startTime: at(60) }]);
  failing.clear();
  await run(DAY + 180, 'a', sync);
  failing.add('sync');
  await minutesStarted(DAY + 240, 2 * DAY + 240, 'a', sync);
  assert.deepEqual(
    (await tasks.failing()).apps.map(({ app }) => app),
    ['b', 'a'],
  );
});

test('a failing task whose app was off for a day starts over when the app is back, and one that had stopped stays stopped', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, run, failing, minutesStarted } = await setup();
  failing.add('once').add('stopped');
  await tasks.save('a', { name: 'once', scheduledTime: at(0) });
  await tasks.save('b', { name: 'stopped', scheduledTime: at(0) });
  await run(0, 'a');
  await minutesStarted(0, DAY, 'b');
  await tasks.hideFailing(at(DAY + 60), ['a']);
  assert.deepEqual(
    await minutesStarted(DAY + 60, DAY + 70, 'a'),
    [0, 1, 3, 7].map((minute) => DAY + 60 + minute),
  );
  assert.deepEqual(await minutesStarted(DAY + 60, DAY + 70, 'b'), []);
  assert.deepEqual(
    (await tasks.failing()).apps.map(({ app }) => app),
    ['b'],
  );
  await minutesStarted(DAY + 71, 2 * DAY + 60, 'a');
  assert.deepEqual(
    (await tasks.failing()).apps.map(({ app }) => app),
    ['b', 'a'],
  );
});

test('a failing task on a schedule goes on when its app is back, before its next time, and the 24 hours start over', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, failing, minutesStarted } = await setup();
  const weekly = [{ name: 'weekly', repeatFrequency: 'P1W' }];
  failing.add('weekly');
  await minutesStarted(0, 10, 'a', weekly);
  const back = 2 * DAY;
  assert.deepEqual(
    await minutesStarted(back, back + 10, 'a', weekly),
    [0, 1, 3, 7].map((minute) => back + minute),
  );
  assert.deepEqual((await tasks.failing()).apps, []);
  await minutesStarted(back + 11, back + DAY, 'a', weekly);
  assert.deepEqual((await tasks.failing()).apps, [{ app: 'a', tasks: 1, name: 'weekly', startTime: at(back) }]);
});

test('a task on a schedule that has failed for 24 hours stays listed, or hidden, when its app was off', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { tasks, failing, minutesStarted } = await setup();
  const hourly = [{ name: 'hourly', repeatFrequency: 'PT1H' }];
  failing.add('hourly');
  await minutesStarted(0, DAY + 10, 'a', hourly);
  await minutesStarted(0, DAY + 10, 'b', hourly);
  await tasks.hideFailing((await tasks.failing()).until, ['b']);
  for (const app of ['a', 'b']) await minutesStarted(DAY + 200, 2 * DAY + 210, app, hourly);
  assert.deepEqual((await tasks.failing()).apps, [{ app: 'a', tasks: 1, name: 'hourly', startTime: at(0) }]);
});

test('a failing task on a schedule still starts when the database fails just as its next time comes', async (t) => {
  t.mock.method(console, 'error', () => {});
  const { connection, run, failing, minutesStarted } = await setup();
  const daily = [{ name: 'daily', repeatFrequency: 'P1D' }];
  failing.add('daily');
  await minutesStarted(0, DAY - 1, 'a', daily);
  const { batch } = connection;
  connection.batch = async (statements) => {
    if (statements.some(({ sql }) => sql.includes('INSERT INTO unfinished_tasks'))) throw new Error('busy');
    return batch(statements);
  };
  await assert.rejects(run(DAY, 'a', daily), /busy/);
  connection.batch = batch;
  assert.deepEqual(await minutesStarted(DAY + 1, DAY + 3, 'a', daily), [DAY + 1, DAY + 2]);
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
  const batch = async (statements) => {
    if (statements[0].sql.startsWith('DELETE FROM tasks') && deletes++ === 0) throw new Error('D1 is busy');
    return connection.batch(statements);
  };
  const tasks = gatewayTasks({ ...connection, batch }, () => START);
  for (const name of ['fast', 'slow']) await tasks.save('a', { name, scheduledTime: at(0) });
  let finished = 0;
  await tasks.run('a', async ({ name }) => {
    if (name === 'slow') await new Promise((resolve) => setTimeout(resolve, 20));
    finished++;
  });
  assert.equal(finished, 2);
  assert.equal(deletes, 2);
});

test('a task saved again while it runs is kept', async () => {
  const { tasks } = await setup();
  await tasks.save('a', { name: 'again', scheduledTime: at(0) });
  await tasks.run('a', () => tasks.save('a', { name: 'again', scheduledTime: at(60) }));
  assert.deepEqual((await tasks.list('a')).value, [{ name: 'again', scheduledTime: at(60), data: null }]);
});

test('a task saved again just as a run starts it gets tries of its own', async (t) => {
  t.mock.method(console, 'error', () => {});
  const connection = sqliteConnection(':memory:');
  await openStorage(connection).setup();
  let time = START;
  let tasks;
  const run = async (sql, args) => {
    const rows = await connection.run(sql, args);
    if (rows.length && time === START) await tasks.save('a', { name: 'digest', scheduledTime: at(2 * DAY) });
    return rows;
  };
  tasks = gatewayTasks({ ...connection, run }, () => time);
  await tasks.save('a', { name: 'digest', scheduledTime: at(0) });
  let starts = 0;
  const fail = async () => {
    starts++;
    throw new Error('not now');
  };
  await tasks.run('a', fail);
  for (const minute of [0, 1, 3]) {
    time = START + (2 * DAY + minute) * 60_000;
    await tasks.run('a', fail);
  }
  assert.equal(starts, 4);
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
