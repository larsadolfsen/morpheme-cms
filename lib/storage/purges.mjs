import { PAGES_TAG, PURGE_TAGS_MAX } from './cacheTags.mjs';

/**
 * The cache clearing of a site that keeps its pages in the database. `clear` asks the host to purge the tags; a purge the host
 * refuses (its rate limit) or that fails is kept in the database, and `retry`, which the Worker runs each minute, sends every kept
 * tag in one request, or `PAGES_TAG` alone when there are more than a request takes.
 *
 * @param {import('./connection.mjs').Connection} connection
 * @param {(tags: string[]) => Promise<{ success: boolean }>} purge
 */
export function purges(connection, purge) {
  let ready;
  const ensure = () => (ready ??= connection.batch([{ sql: 'CREATE TABLE IF NOT EXISTS purges (tag TEXT PRIMARY KEY)' }]));
  const attempt = (tags) =>
    purge(tags).then(
      ({ success }) => success,
      () => false,
    );

  return {
    /** @param {string[]} tags */
    async clear(tags) {
      if (!tags.length || (await attempt(tags))) return;
      await ensure();
      await connection.batch(tags.map((tag) => ({ sql: 'INSERT OR IGNORE INTO purges (tag) VALUES (?)', args: [tag] })));
    },

    /** The number of tags that were kept and are now cleared. */
    async retry() {
      await ensure();
      const kept = (await connection.run('SELECT tag FROM purges')).map((row) => row.tag);
      if (!kept.length || !(await attempt(kept.length > PURGE_TAGS_MAX ? [PAGES_TAG] : kept))) return 0;
      await connection.batch(kept.map((tag) => ({ sql: 'DELETE FROM purges WHERE tag = ?', args: [tag] })));
      return kept.length;
    },
  };
}
