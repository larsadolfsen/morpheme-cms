import { PROMOTIONS } from '../promotions.mjs';
import { tagsToClear } from '../storage/cacheTags.mjs';
import { purges } from '../storage/purges.mjs';

const purgeOnHost = async (tags) => {
  const { exports } = await import('cloudflare:workers');
  return exports.DrawnPages.purge(tags);
};

/**
 * @param {{ connection: import('../storage/connection.mjs').Connection, storage: Pick<ReturnType<typeof import('../storage/storage.mjs').openStorage>, 'urls' | 'list'>, purge?: (tags: string[]) => Promise<{ success: boolean }> }} site
 */
export function cloudflareHost({ connection, storage, purge = purgeOnHost }) {
  const queue = purges(connection, purge);
  return {
    /** @param {string[]} ids */
    async update(ids) {
      const [addresses, promotions] = await Promise.all([
        storage.urls(null, ids),
        storage.list({ kind: 'account' }, { type: 'WebPageElement', filter: PROMOTIONS }),
      ]);
      await queue.clear(tagsToClear(ids, addresses, new Set(promotions.map((promotion) => promotion['@id']))));
      return /** @type {const} */ ('live');
    },
    retry: () => queue.retry(),
  };
}
