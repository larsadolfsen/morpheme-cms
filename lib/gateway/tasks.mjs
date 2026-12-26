const RETRY_MS = 45_000;
const PER_RUN = 50;
export const NAME_LENGTH = 200;
const DATA_BYTES = 65_536;
const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;
const FREQUENCY = /^P(?=.)(?:(\d{1,4})W)?(?:(\d{1,4})D)?(?:T(?=.)(?:(\d{1,4})H)?(?:(\d{1,4})M)?)?$/;
const FREQUENCY_MS = [604_800_000, 86_400_000, 3_600_000, 60_000];

/** @typedef {{ name: string, scheduledTime: string, data?: unknown }} Task */
/** @typedef {{ name: string, repeatFrequency: string }} Schedule */

/** The length in milliseconds of an ISO 8601 duration of weeks, days, hours and minutes, like `PT1H`; 0 for anything else. @param {unknown} frequency @returns {number} */
export function periodOf(frequency) {
  const parts = typeof frequency === 'string' ? FREQUENCY.exec(frequency) : null;
  return parts ? FREQUENCY_MS.reduce((ms, unit, i) => ms + unit * Number(parts[i + 1] ?? 0), 0) : 0;
}

/** The owner of the tasks on a schedule, apart from those the owner saved itself. @param {string} owner */
const scheduleOf = (owner) => `${owner}/schedule`;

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

const taskOf = (row) => ({ name: row.name, scheduledTime: row.scheduled_time, data: JSON.parse(row.data) });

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
      await connection.run('INSERT OR REPLACE INTO tasks (owner, name, scheduled_time, data, started_at) VALUES (?, ?, ?, ?, NULL)', [
        owner,
        task.name,
        scheduledTime,
        data,
      ]);
      return { ok: true, value: { name: task.name, scheduledTime, data: JSON.parse(data) } };
    },

    /** @param {string} owner @param {string} name */
    async delete(owner, name) {
      if (typeof name !== 'string') return failed('Name the task to delete.');
      await connection.run('DELETE FROM tasks WHERE owner = ? AND name = ?', [owner, name]);
      return { ok: true, value: null };
    },

    /** @param {string} owner */
    async list(owner) {
      const rows = await connection.run('SELECT * FROM tasks WHERE owner = ? ORDER BY scheduled_time', [owner]);
      return { ok: true, value: rows.map(taskOf) };
    },

    /**
     * Starts the tasks of `owner` whose time has come. One that throws, or that a run was cut off from, starts again on a later run.
     * A task on a schedule gets its next time when it's done, and one whose schedule is gone is removed without a start.
     * @param {string} owner @param {(task: Task) => Promise<unknown>} start @param {Schedule[]} [schedules]
     */
    async run(owner, start, schedules = []) {
      const time = now();
      if (schedules.length) await keep(owner, schedules, time);
      const startedAt = new Date(time).toISOString();
      const due = await connection.run(
        `UPDATE tasks SET started_at = ? WHERE rowid IN (
           SELECT rowid FROM tasks WHERE owner IN (?, ?) AND scheduled_time <= ? AND (started_at IS NULL OR started_at <= ?)
           ORDER BY started_at, scheduled_time LIMIT ${PER_RUN}
         ) RETURNING *`,
        [startedAt, owner, scheduleOf(owner), startedAt, new Date(time - RETRY_MS).toISOString()],
      );
      await Promise.all(
        due.map(async (row) => {
          try {
            const scheduled = row.owner !== owner;
            const schedule = scheduled && schedules.find(({ name }) => name === row.name);
            if (!scheduled || schedule) await start(taskOf(row));
            if (schedule)
              await connection.run(
                'UPDATE tasks SET scheduled_time = ?, started_at = NULL WHERE owner = ? AND name = ? AND started_at = ?',
                [nextTime(row.scheduled_time, schedule, time), row.owner, row.name, startedAt],
              );
            else
              await connection.run('DELETE FROM tasks WHERE owner = ? AND name = ? AND started_at = ?', [row.owner, row.name, startedAt]);
          } catch (error) {
            const entry = { app: owner, contract: 'tasks', operation: 'run', task: row.name, result: 'failed' };
            console.error(JSON.stringify({ ...entry, error: String(error?.stack ?? error) }));
          }
        }),
      );
    },
  };
}
