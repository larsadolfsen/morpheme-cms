import { promotionProblem } from './promotionRules.mjs';

/**
 * When pages are published and unpublished: the CMS's own tasks. Only an account sets a time, and every answer has the gateway's fixed shape.
 * @param {ReturnType<typeof import('../storage/storage.mjs').openStorage>} storage
 * @param {{ promotionBlock?: Parameters<typeof promotionProblem>[2] }} [host] As for `gatewayStorage`.
 */
export function gatewaySchedule(storage, { promotionBlock } = {}) {
  const answer = async (reader, read) => {
    if (reader?.kind !== 'account') return { ok: false, error: { code: 'denied', message: 'Only an account may schedule a page' } };
    try {
      const value = await read();
      if (value.denied) return { ok: false, error: { code: 'denied', message: value.denied } };
      if (value.conflicts)
        return { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: value.conflicts } };
      return { ok: true, value };
    } catch (error) {
      return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
    }
  };

  return {
    /** Sets the times of a page, and saves `changes` with them, or neither. */
    save: (reader, id, times, changes = []) =>
      answer(reader, async () => {
        const problem = promotionBlock && (await promotionProblem(storage, changes, promotionBlock));
        return problem ? { denied: problem } : storage.schedule(reader, id, times, changes);
      }),
    /** The pages with a time. */
    list: (reader) => answer(reader, () => storage.scheduled()),
    /** The pages that page `id` can send its visitors to once it's unpublished: nothing for a page kept in a file. */
    redirects: (reader, id) => answer(reader, async () => ({ pages: await storage.redirectsFor(id) })),
  };
}
