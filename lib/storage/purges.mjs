import { capped } from './cacheTags.mjs';

/**
 * The cache clearing of a site that keeps its pages in the database. `clear` asks the host to purge the tags; a purge the host
 * refuses (its rate limit) or that fails is kept in the database with the time it was kept, and `retry`, which the Worker runs each
 * minute, sends every kept tag in one request (`capped`) and forgets the tags as they were kept, so a tag kept again meanwhile stays.
 *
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
      const at = Date.now();
      await connection.batch(tags.map((tag) => ({ sql: 'INSERT OR REPLACE INTO purges (tag, at) VALUES (?, ?)', args: [tag, at] })));
    },

    /** The number of tags that were kept and are now cleared. */
    async retry() {
      const kept = await connection.run('SELECT tag, at FROM purges');
      if (!kept.length || !(await attempt(kept.map((row) => row.tag)))) return 0;
      await connection.batch(kept.map(({ tag, at }) => ({ sql: 'DELETE FROM purges WHERE tag = ? AND at = ?', args: [tag, at] })));
      return kept.length;
    },
  };
}
