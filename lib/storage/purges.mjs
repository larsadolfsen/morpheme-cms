import { capped } from './cacheTags.mjs';

/**
 * @param {import('./connection.mjs').Connection} connection
 * @param {(tags: string[]) => Promise<{ success: boolean }>} purge
 */
export function purges(connection, purge) {
  const attempt = (tags) =>
    purge(capped(tags)).then(
      ({ success }) => success,
      () => false,
    );

  return {
    /** @param {string[]} tags */
    async clear(tags) {
      if (!tags.length || (await attempt(tags))) return;
      await connection.batch(
        tags.map((tag) => ({ sql: 'INSERT OR REPLACE INTO purges (tag, kept) VALUES (?, ?)', args: [tag, crypto.randomUUID()] })),
      );
    },

    /** @returns {Promise<number>} */
    async retry() {
      const rows = await connection.run('SELECT tag, kept FROM purges');
      if (!rows.length || !(await attempt(rows.map((row) => row.tag)))) return 0;
      await connection.batch(rows.map((row) => ({ sql: 'DELETE FROM purges WHERE tag = ? AND kept = ?', args: [row.tag, row.kept] })));
      return rows.length;
    },
  };
}
