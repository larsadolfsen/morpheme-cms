const RETRY_MS = 45_000;
const FIRST_WAIT = 60;
const LONGEST_WAIT = 3_600;
const EARLY = 15;
const PAUSE = 7_200;
const STOP = 86_400;
const STOP_MS = STOP * 1_000;
const PER_RUN = 50;
export const NAME_LENGTH = 200;
const DATA_BYTES = 65_536;
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;
const FREQUENCY = /^P(?=.)(?:(\d{1,4})W)?(?:(\d{1,4})D)?(?:T(?=.)(?:(\d{1,4})H)?(?:(\d{1,4})M)?)?$/;
const FREQUENCY_MS = [604_800_000, 86_400_000, 3_600_000, 60_000];

/** @typedef {{ name: string, scheduledTime: string, data?: unknown }} Task */
/** @typedef {{ name: string, repeatFrequency: string }} Schedule */
/** An app with tasks that keep failing: how many, and the one that has failed longest. @typedef {{ app: string, tasks: number, name: string, startTime: string }} FailingApp */

/** The length in milliseconds of an ISO 8601 duration of weeks, days, hours and minutes, like `PT1H`; 0 for anything else. @param {unknown} frequency @returns {number} */
export function periodOf(frequency) {
  const parts = typeof frequency === 'string' ? FREQUENCY.exec(frequency) : null;
  return parts ? FREQUENCY_MS.reduce((ms, unit, i) => ms + unit * Number(parts[i + 1] ?? 0), 0) : 0;
}

const SCHEDULE = '/schedule';

/** The owner of the tasks on a schedule, apart from those the owner saved itself. @param {string} owner */
const scheduleOf = (owner) => `${owner}${SCHEDULE}`;

const failed = (message) => ({ ok: false, error: { code: 'failed', message } });

/** @param {unknown} time @returns {string | null} The time in UTC with a four-digit year, so times sort as text. */
export function utc(time) {
  const at = typeof time === 'string' && TIME.test(time) ? new Date(time) : null;
  const text = at && !Number.isNaN(at.getTime()) ? at.toISOString() : '';
  return text.length === 24 ? text : null;
}

/** @param {any} task */
function problemOf(task) {
  if (typeof task?.name !== 'string' || !task.name || task.name.length > NAME_LENGTH)
    return `A task needs a \`name\` of at most ${NAME_LENGTH} characters.`;
  if (!utc(task.scheduledTime)) return 'A task needs a `scheduledTime` with a `Z` or an offset, like 2027-01-05T09:00:00Z.';
  if (new TextEncoder().encode(JSON.stringify(task.data ?? null)).byteLength > DATA_BYTES)
    return `The \`data\` of a task is at most ${DATA_BYTES} bytes.`;
  return null;
}

/** The first time after `time` that is a whole number of periods from `scheduledTime`. @param {string} scheduledTime @param {Schedule} schedule @param {number} time */
function nextTime(scheduledTime, { repeatFrequency }, time) {
  const first = Date.parse(scheduledTime);
  const period = periodOf(repeatFrequency);
  return new Date(first + (Math.floor((time - first) / period) + 1) * period).toISOString();
}

const taskOf = (row, scheduledTime = row.scheduled_time) => ({ name: row.name, scheduledTime, data: JSON.parse(row.data) });

const SINCE_TRY = 'unixepoch(?3) - unixepoch(t.started_at)';
const TRIED = 'unixepoch(t.started_at) - unixepoch(u.retry_from)';
const WAIT = `MIN(${LONGEST_WAIT}, ${FIRST_WAIT} + ${TRIED}) - ${EARLY}`;
const TRIED_AGAIN = `
  FROM unfinished_tasks u JOIN tasks t ON t.owner = u.owner AND t.name = u.name
  WHERE u.owner IN (?1, ?2) AND ${TRIED} + ${WAIT} < ${STOP}`;

const START_OVER = `
  UPDATE unfinished_tasks AS u SET start_time = ?3, retry_from = ?3, hidden = 0 FROM tasks t
  WHERE t.owner = u.owner AND t.name = u.name AND u.owner IN (?1, ?2) AND ${SINCE_TRY} > ${PAUSE}
    AND unixepoch(t.started_at) - unixepoch(u.start_time) + ${WAIT} < ${STOP}`;

const DUE = `
  SELECT rowid AS task, started_at, scheduled_time FROM tasks WHERE owner IN (?1, ?2) AND scheduled_time <= ?3 AND (
    started_at IS NULL OR scheduled_time > started_at OR (
      started_at <= ?4 AND NOT EXISTS (
        SELECT 1 FROM unfinished_tasks u WHERE u.owner = tasks.owner AND u.name = tasks.name AND u.retry_from >= tasks.scheduled_time
      )
    )
  )
  UNION
  SELECT t.rowid, t.started_at, t.scheduled_time ${TRIED_AGAIN} AND ${SINCE_TRY} >= ${WAIT}`;

const finish = (owner, name) => ({ sql: 'DELETE FROM unfinished_tasks WHERE owner = ? AND name = ?', args: [owner, name] });

/**
 * `gateway.tasks`: what an owner, the CMS or an app, runs at a set time. A name holds one task per owner.
 * @param {import('../storage/connection.mjs').Connection} connection @param {() => number} [now]
 */
export function gatewayTasks(connection, now = Date.now) {
  /** Gives each schedule its task: a new one runs at once, and a shorter period counts from now.
   * @param {string} owner @param {Schedule[]} schedules @param {number} time */
  const keep = (owner, schedules, time) =>
    connection.batch(
      schedules.map(({ name, repeatFrequency }) => {
        const latest = new Date(time + periodOf(repeatFrequency)).toISOString();
        return {
          sql: `INSERT INTO tasks (owner, name, scheduled_time, data) VALUES (?, ?, ?, 'null')
                ON CONFLICT (owner, name) DO UPDATE SET scheduled_time = ? WHERE scheduled_time > ?`,
          args: [scheduleOf(owner), name, new Date(time).toISOString(), latest, latest],
        };
      }),
    );

  return {
    /** @param {string} owner @param {Task} task */
    async save(owner, task) {
      const problem = problemOf(task);
      if (problem) return failed(problem);
      const scheduledTime = utc(task.scheduledTime);
      const data = JSON.stringify(task.data ?? null);
      await connection.batch([
        {
          sql: 'INSERT OR REPLACE INTO tasks (owner, name, scheduled_time, data, started_at) VALUES (?, ?, ?, ?, NULL)',
          args: [owner, task.name, scheduledTime, data],
        },
        finish(owner, task.name),
      ]);
      return { ok: true, value: { name: task.name, scheduledTime, data: JSON.parse(data) } };
    },

    /** @param {string} owner @param {string} name */
    async delete(owner, name) {
      if (typeof name !== 'string') return failed('Name the task to delete.');
      await connection.batch([{ sql: 'DELETE FROM tasks WHERE owner = ? AND name = ?', args: [owner, name] }, finish(owner, name)]);
      return { ok: true, value: null };
    },

    /** @param {string} owner */
    async list(owner) {
      const rows = await connection.run('SELECT * FROM tasks WHERE owner = ? ORDER BY scheduled_time', [owner]);
      return { ok: true, value: rows.map((row) => taskOf(row)) };
    },

    /** The apps with tasks that have failed for 24 hours and aren't hidden, and `until`, the time they were read. @returns {Promise<{ until: string, apps: FailingApp[] }>} */
    async failing() {
      const time = now();
      const rows = await connection.run(
        'SELECT owner, name, start_time FROM unfinished_tasks WHERE start_time <= ? AND NOT hidden ORDER BY start_time, owner, name',
        [new Date(time - STOP_MS).toISOString()],
      );
      const apps = Map.groupBy(rows, ({ owner }) => (owner.endsWith(SCHEDULE) ? owner.slice(0, -SCHEDULE.length) : owner));
      return {
        until: new Date(time).toISOString(),
        apps: [...apps].map(([app, [first, ...more]]) => ({
          app,
          tasks: more.length + 1,
          name: first.name,
          startTime: first.start_time,
        })),
      };
    },

    /** Hides what `failing` gave at `until` for `apps`; a task shows again once it has worked and then failed for another 24 hours. @param {string} until @param {string[]} apps */
    async hideFailing(until, apps) {
      await connection.run('UPDATE unfinished_tasks SET hidden = 1 WHERE start_time <= ? AND owner IN (SELECT value FROM json_each(?))', [
        new Date(Date.parse(until) - STOP_MS).toISOString(),
        JSON.stringify(apps.flatMap((app) => [app, scheduleOf(app)])),
      ]);
    },

    /**
     * Starts the tasks of `owner` whose time has come. One that throws, or that a run was cut off from, starts again after a wait that
     * doubles up to an hour, for 24 hours, which start over after a pause, like when its app was off. With `stops: false` it starts again
     * on each run, without an end. A task on a schedule also starts at each of its times, with new tries, and one whose schedule is gone is
     * removed without a start.
     * @param {string} owner @param {(task: Task) => Promise<unknown>} start @param {Schedule[]} [schedules] @param {{ stops?: boolean }} [options]
     */
    async run(owner, start, schedules = [], { stops = true } = {}) {
      const time = now();
      if (schedules.length) await keep(owner, schedules, time);
      const startedAt = new Date(time).toISOString();
      const owners = [owner, scheduleOf(owner), startedAt];
      if (stops) await connection.run(START_OVER, owners);
      const due = await connection.run(
        `UPDATE tasks SET started_at = ?3 WHERE rowid IN (SELECT task FROM (${DUE}) ORDER BY started_at, scheduled_time LIMIT ${PER_RUN}) RETURNING *`,
        [...owners, new Date(time - RETRY_MS).toISOString()],
      );
      const starting = due.map((row) => {
        const schedule = row.owner === owner ? undefined : schedules.find(({ name }) => name === row.name);
        return { row, schedule, next: schedule && nextTime(row.scheduled_time, schedule, time) };
      });
      if (stops && due.length)
        await connection.batch(
          starting.flatMap(({ row, next }) => [
            {
              sql: `INSERT INTO unfinished_tasks (owner, name, start_time, retry_from)
                    SELECT owner, name, started_at, started_at FROM tasks WHERE owner = ? AND name = ? AND started_at = ?
                    ON CONFLICT (owner, name) DO UPDATE SET retry_from = excluded.retry_from WHERE ?`,
              args: [row.owner, row.name, startedAt, Number(Boolean(next) && row.scheduled_time <= startedAt)],
            },
            ...(next
              ? [
                  {
                    sql: 'UPDATE tasks SET scheduled_time = ? WHERE owner = ? AND name = ? AND started_at = ?',
                    args: [next, row.owner, row.name, startedAt],
                  },
                ]
              : []),
          ]),
        );
      await Promise.all(
        starting.map(async ({ row, schedule, next }) => {
          const args = [row.owner, row.name, startedAt];
          try {
            if (schedule) await start(taskOf(row, new Date(Date.parse(next) - periodOf(schedule.repeatFrequency)).toISOString()));
            else if (row.owner === owner) await start(taskOf(row));
            await connection.batch([
              schedule
                ? { sql: 'UPDATE tasks SET started_at = NULL WHERE owner = ? AND name = ? AND started_at = ?', args }
                : { sql: 'DELETE FROM tasks WHERE owner = ? AND name = ? AND started_at = ? AND data IS ?', args: [...args, row.data] },
              finish(row.owner, row.name),
            ]);
          } catch (error) {
            const entry = { app: owner, contract: 'tasks', operation: 'run', task: row.name, result: 'failed' };
            console.error(JSON.stringify({ ...entry, error: String(error?.stack ?? error) }));
          }
        }),
      );
    },
  };
}
