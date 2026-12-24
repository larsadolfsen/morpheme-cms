const READS = ['get', 'list', 'urls'];
const ACCOUNT_ONLY = ['save', 'publish', 'archive', 'restore', 'delete', 'history', 'usage', 'publishDue'];
const CHANGES_LIVE = {
  publish: (value) => value.map((document) => document['@id']),
  publishDue: (value) => value,
  archive: (_value, [id]) => [id],
  restore: (_value, [id]) => [id],
};

/**
 * @typedef {{ kind: 'visitor' | 'account' | 'app', id?: string, asStored?: boolean }} Reader
 * `asStored`: a visitor's page or post as it was published, without the first publish date the row adds as `datePublished`.
 * @typedef {{ code: 'denied' | 'conflict' | 'failed', message: string, documents?: string[] }} GatewayError
 * @typedef {{ ok: true, value: any, warnings?: string[] } | { ok: false, error: GatewayError }} GatewayResult
 */

/**
 * `gateway.storage`: the storage interface with the gateway's fixed shape. Every operation returns `{ ok, value }` or
 * `{ ok: false, error }` with the code `denied`, `conflict` or `failed`, so no caller handles a provider's own error.
 *
 * `onLiveChange` is the host's way to clear what it cached: it is called with the ids of the rows a `publish` or `publishDue` just
 * made live, and with the id of an `archive` or `restore`. When it fails, the change still stands, and the answer carries a
 * warning.
 *
 * @param {ReturnType<typeof import('../storage/storage.mjs').openStorage>} storage
 * @param {{ onLiveChange?: (ids: string[]) => Promise<void> }} [host]
 */
export function gatewayStorage(storage, { onLiveChange } = {}) {
  const result = async (reader, operation, ...args) => {
    if (!reader || (!READS.includes(operation) && reader.kind !== 'account') || (operation === 'urls' && reader.kind === 'app')) {
      return { ok: false, error: { code: 'denied', message: `${reader?.kind ?? 'No reader'} may not ${operation}` } };
    }
    try {
      const value = await storage[operation](reader, ...args);
      if (operation === 'save' && value.conflicts) {
        return { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: value.conflicts } };
      }
      const answer = { ok: true, value: (operation === 'save' ? value.saved : value) ?? null };
      const ids = CHANGES_LIVE[operation]?.(value, args) ?? [];
      if (ids.length && onLiveChange) {
        await onLiveChange(ids).catch((error) => {
          answer.warnings = [`The pages may stay in the cache until they expire: ${error instanceof Error ? error.message : error}`];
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
