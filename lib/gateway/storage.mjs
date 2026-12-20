const READS = ['get', 'list'];
const ACCOUNT_ONLY = ['save', 'publish', 'archive', 'restore', 'delete', 'history', 'usage', 'publishDue'];

/**
 * @typedef {{ kind: 'visitor' | 'account' | 'app', id?: string }} Reader
 * @typedef {{ code: 'denied' | 'conflict' | 'failed', message: string, documents?: string[] }} GatewayError
 * @typedef {{ ok: true, value: any } | { ok: false, error: GatewayError }} GatewayResult
 */

/**
 * `gateway.storage`: the storage interface with the gateway's fixed shape. Every operation returns `{ ok, value }` or
 * `{ ok: false, error }` with the code `denied`, `conflict` or `failed`, so no caller handles a provider's own error.
 *
 * @param {ReturnType<typeof import('../storage/storage.mjs').openStorage>} storage
 */
export function gatewayStorage(storage) {
  const result = async (reader, operation, ...args) => {
    if (!reader || (!READS.includes(operation) && reader.kind !== 'account')) {
      return { ok: false, error: { code: 'denied', message: `${reader?.kind ?? 'No reader'} may not ${operation}` } };
    }
    try {
      const value = await storage[operation](reader, ...args);
      if (operation === 'save' && value.conflicts) {
        return { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: value.conflicts } };
      }
      return { ok: true, value: (operation === 'save' ? value.saved : value) ?? null };
    } catch (error) {
      const message = reader.kind === 'account' && error instanceof Error ? error.message : `The storage operation ${operation} failed`;
      return { ok: false, error: { code: 'failed', message } };
    }
  };

  return Object.fromEntries(
    [...READS, ...ACCOUNT_ONLY].map((operation) => [operation, (reader, ...args) => result(reader, operation, ...args)]),
  );
}
