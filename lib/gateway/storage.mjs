const READS = ['get', 'list'];
const ACCOUNT_ONLY = ['save', 'publish', 'archive', 'restore', 'delete', 'history', 'usage', 'publishDue'];
const TAKES_ID = ['archive', 'restore', 'delete'];

/**
 * @typedef {{ kind: 'visitor' | 'account' | 'app', id?: string }} Reader
 * @typedef {{ code: 'denied' | 'conflict' | 'failed', message: string, documents?: string[] }} GatewayError
 * @typedef {{ ok: true, value: any, warnings?: string[] } | { ok: false, error: GatewayError }} GatewayResult
 */

/**
 * `gateway.storage`: the storage interface with the gateway's fixed shape. Every operation returns `{ ok, value }` or
 * `{ ok: false, error }` with the code `denied`, `conflict` or `failed`, so no caller handles a provider's own error.
 *
 * `onPublished` is the host's way to clear what it cached: it is called with the ids of the rows a `publish` or `publishDue` just
 * made live, and with the id of an `archive`, `restore` or `delete`. When it fails, the change still stands, and the answer carries a
 * warning.
 *
 * @param {ReturnType<typeof import('../storage/storage.mjs').openStorage>} storage
 * @param {{ onPublished?: (ids: string[]) => Promise<void> }} [host]
 */
export function gatewayStorage(storage, { onPublished } = {}) {
  const result = async (reader, operation, ...args) => {
    if (!reader || (!READS.includes(operation) && reader.kind !== 'account')) {
      return { ok: false, error: { code: 'denied', message: `${reader?.kind ?? 'No reader'} may not ${operation}` } };
    }
    try {
      const value = await storage[operation](reader, ...args);
      if (operation === 'save' && value.conflicts) {
        return { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: value.conflicts } };
      }
      const answer = { ok: true, value: (operation === 'save' ? value.saved : value) ?? null };
      const ids = TAKES_ID.includes(operation)
        ? [args[0]]
        : operation === 'publish'
          ? value.map((document) => document['@id'])
          : operation === 'publishDue'
            ? value
            : [];
      if (ids.length && onPublished) {
        await onPublished(ids).catch((error) => {
          answer.warnings = [
            `The pages may stay in the cache until they expire: ${error instanceof Error ? error.message : error}`,
          ];
        });
      }
      return answer;
    } catch (error) {
      const message = reader.kind === 'account' && error instanceof Error ? error.message : `The storage operation ${operation} failed`;
      return { ok: false, error: { code: 'failed', message } };
    }
  };

  return Object.fromEntries(
    [...READS, ...ACCOUNT_ONLY].map((operation) => [operation, (reader, ...args) => result(reader, operation, ...args)]),
  );
}
