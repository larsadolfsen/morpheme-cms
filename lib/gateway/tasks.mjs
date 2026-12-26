const RETRY_MS = 55_000;
const PER_RUN = 50;
const NAME_LENGTH = 200;
const DATA_BYTES = 65_536;

/** @typedef {{ name: string, scheduledTime: string, data?: unknown }} Task */

const failed = (message) => ({ ok: false, error: { code: 'failed', message } });

/** @param {any} task */
function problemOf(task) {
  if (typeof task?.name !== 'string' || !task.name || task.name.length > NAME_LENGTH)
    return `A task needs a \`name\` of at most ${NAME_LENGTH} characters.`;
  if (typeof task.scheduledTime !== 'string' || Number.isNaN(Date.parse(task.scheduledTime)))
    return 'A task needs a `scheduledTime`, like 2027-01-05T09:00:00Z.';
  if (new TextEncoder().encode(JSON.stringify(task.data ?? null)).byteLength > DATA_BYTES)
    return `The \`data\` of a task is at most ${DATA_BYTES} bytes.`;
  return null;
}

const taskOf = (row) => ({ name: row.name, scheduledTime: row.scheduled_time, data: JSON.parse(row.data) });

/**
 * `gateway.tasks`: what an owner, the CMS or an app, runs at a set time. A name holds one task per owner.
 * @param {import('../storage/connection.mjs').Connection} connection @param {() => number} [now]
 */
export function gatewayTasks(connection, now = Date.now) {
  return {
    /** @param {string} owner @param {Task} task */
    async save(owner, task) {
      const problem = problemOf(task);
      if (problem) return failed(problem);
      const scheduledTime = new Date(task.scheduledTime).toISOString();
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
     * Starts each task of `owners` whose time has come. One that throws, or that a run was cut off from, starts again on a later run.
     * @param {string[]} owners @param {(owner: string, task: Task) => Promise<unknown>} start
     */
    async run(owners, start) {
      const time = now();
      const startedAt = new Date(time).toISOString();
      const open = [startedAt, new Date(time - RETRY_MS).toISOString()];
      const due = await connection.run(
        `SELECT owner, name FROM tasks WHERE scheduled_time <= ? AND (started_at IS NULL OR started_at <= ?)
         AND +owner IN (SELECT value FROM json_each(?)) ORDER BY started_at IS NOT NULL, scheduled_time LIMIT ${PER_RUN}`,
        [...open, JSON.stringify(owners)],
      );
      await Promise.all(
        due.map(async ({ owner, name }) => {
          const [row] = await connection.run(
            `UPDATE tasks SET started_at = ? WHERE owner = ? AND name = ? AND scheduled_time <= ? AND (started_at IS NULL OR started_at <= ?)
             RETURNING *`,
            [startedAt, owner, name, ...open],
          );
          if (!row) return;
          try {
            await start(owner, taskOf(row));
          } catch (error) {
            console.error(
              JSON.stringify({ app: owner, contract: 'tasks', operation: 'run', task: name, result: 'failed', error: String(error) }),
            );
            return;
          }
          await connection.run('DELETE FROM tasks WHERE owner = ? AND name = ? AND started_at = ?', [owner, name, startedAt]);
        }),
      );
    },
  };
}
