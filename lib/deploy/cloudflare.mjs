import { tagsToClear } from '../storage/cacheTags.mjs';
import { purges } from '../storage/purges.mjs';

const purgeOnHost = async (tags) => {
  const { exports } = await import('cloudflare:workers');
  return exports.DrawnPages.purge(tags);
};

/**
 * @param {{ connection: import('../storage/connection.mjs').Connection, storage: Pick<ReturnType<typeof import('../storage/storage.mjs').openStorage>, 'urls'>, purge?: (tags: string[]) => Promise<{ success: boolean }> }} site
 */
export function cloudflareHost({ connection, storage, purge = purgeOnHost }) {
  const queue = purges(connection, purge);
  return {
    /** @param {string[]} ids */
    async update(ids) {
      await queue.clear(tagsToClear(ids, await storage.urls(null, ids)));
      return /** @type {const} */ ('live');
    },
    retry: () => queue.retry(),
  };
}
