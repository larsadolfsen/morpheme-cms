const KEPT_MS = 30 * 24 * 60 * 60 * 1000;
const REPEAT_MS = 60_000;

/** @typedef {{ contract: string, operation: string, host?: string, result: string }} Failure */
/** @typedef {{ contract: string, operation: string, host: string, result: 'denied' | 'rate-limited' | 'failed', startTime: string }} SavedFailure */

/**
 * The calls that failed in the last 30 days, for each app. The same failure again moves the time of its entry, at most once a minute.
 * @param {import('../storage/connection.mjs').Connection} connection @param {() => number} [now]
 */
export function gatewayFailures(connection, now = Date.now) {
  const ago = (ms) => new Date(now() - ms).toISOString();
  /** @type {Map<string, number>} */
  const saved = new Map();
  return {
    /** @param {string} app @param {Failure} failure */
    async save(app, { contract, operation, host = '', result }) {
      const key = JSON.stringify([app, contract, operation, host, result]);
      if (now() - saved.get(key) < REPEAT_MS) return;
      saved.set(key, now());
      await connection.run(
        `INSERT INTO failures (app, contract, operation, host, result, start_time) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT DO UPDATE SET start_time = excluded.start_time WHERE start_time <= ?`,
        [app, contract, operation, host, result, ago(0), ago(REPEAT_MS)],
      );
    },

    /** @param {string} app @returns {Promise<SavedFailure[]>} */
    async list(app) {
      return /** @type {SavedFailure[]} */ (
        await connection.run(
          'SELECT contract, operation, host, result, start_time AS startTime FROM failures WHERE app = ? AND start_time > ? ORDER BY start_time DESC',
          [app, ago(KEPT_MS)],
        )
      );
    },

    async deleteOld() {
      await connection.run('DELETE FROM failures WHERE start_time <= ?', [ago(KEPT_MS)]);
    },
  };
}
