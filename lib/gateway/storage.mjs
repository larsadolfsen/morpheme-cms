import { blockIdsOf, PAGE_TYPES, PRIVATE_FIELDS, PRIVATE_TYPES, selected } from '../storage/storage.mjs';

const READS = ['get', 'list', 'urls'];
const VISITOR = { kind: 'visitor' };
const ACCOUNT = { kind: 'account' };
const TYPE_NAME = /^\w+$/;
const ACCOUNT_ONLY = ['save', 'publish', 'archive', 'restore', 'delete', 'history', 'usage', 'publishDue'];
const CHANGES_LIVE = {
  publish: (value) => value.map((document) => document['@id']),
  publishDue: (value) => value,
  archive: (_value, [id]) => [id],
  restore: (_value, [id]) => [id],
};

const may = (reader, operation, type) => !!reader.permissions?.some((entry) => entry.type === type && entry.operations.includes(operation));

const withoutPrivate = (document) => {
  const hidden = PRIVATE_FIELDS[document['@type']];
  return hidden ? Object.fromEntries(Object.entries(document).filter(([field]) => !hidden.includes(field))) : document;
};

const isBlock = ({ '@type': type }) => !PRIVATE_TYPES.has(type) && !PAGE_TYPES.has(type) && !PRIVATE_FIELDS[type];

async function isPlaced(storage, reader, block, seen = new Set()) {
  const id = block['@id'];
  if (!isBlock(block) || seen.has(id)) return false;
  seen.add(id);
  for (const holder of await storage.list(ACCOUNT, { query: `#${id}}` })) {
    if (PRIVATE_TYPES.has(holder['@type']) || !blockIdsOf(holder).includes(id)) continue;
    if (may(reader, 'get', holder['@type']) || (await isPlaced(storage, reader, holder, seen))) return true;
  }
  return false;
}

/**
 * What an app reads: every document of a type it may, drafts and private ones included, the blocks those documents place, and of
 * every other type what a visitor sees. No provider is asked as an app, and private fields are gone before anything is matched.
 */
const APP_READS = {
  async get(storage, reader, { id, url } = {}) {
    const key = id ?? url;
    if (typeof key !== 'string' || !key) return null;
    const asked = id ? { id: key } : { url: key };
    const held = reader.permissions?.some((entry) => entry.operations.includes('get')) && (await storage.get(ACCOUNT, asked));
    if (held && (may(reader, 'get', held['@type']) || (await isPlaced(storage, reader, held)))) return withoutPrivate(held);
    const seen = await storage.get(VISITOR, asked);
    return seen && !PRIVATE_TYPES.has(seen['@type']) ? withoutPrivate(seen) : null;
  },

  async list(storage, reader, { type, filter, sort, limit, query } = {}) {
    if (typeof type !== 'string' || !TYPE_NAME.test(type)) return undefined;
    const level = may(reader, 'list', type) ? ACCOUNT : VISITOR;
    if (level === VISITOR && PRIVATE_TYPES.has(type)) return [];
    const asked = { type, filter, sort, limit, query };
    if (!PRIVATE_FIELDS[type]) return storage.list(level, asked);
    return selected((await storage.list(level, { type })).map(withoutPrivate), asked);
  },
};

const denied = (message) => ({ ok: false, error: { code: 'denied', message } });

/**
 * @typedef {{ contract: 'storage', type: string, operations: ('get' | 'list')[] }} Permission
 * @typedef {{ kind: 'visitor' | 'account' | 'app', id?: string, asStored?: boolean, permissions?: Permission[] }} Reader
 * `asStored`: a visitor's page or post as it was published, without the first publish date the row adds as `datePublished`.
 * `permissions`: an app's, from its app.json.
 * @typedef {{ code: 'denied' | 'rate-limited' | 'conflict' | 'failed', message: string, documents?: string[] }} GatewayError
 * @typedef {{ ok: true, value: any, warnings?: string[] } | { ok: false, error: GatewayError }} GatewayResult
 */

/**
 * `gateway.storage`: the storage interface with the gateway's fixed shape. Every operation returns `{ ok, value }` or
 * `{ ok: false, error }` with the code `denied`, `conflict` or `failed`, so no caller handles a provider's own error.
 * An app may only `get` and `list`, and names the type it lists.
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
      return denied(`${reader?.kind ?? 'No reader'} may not ${operation}`);
    }
    try {
      const value = await (reader.kind === 'app' ? APP_READS[operation](storage, reader, args[0]) : storage[operation](reader, ...args));
      if (value === undefined && reader.kind === 'app') return denied('An app names the `type` it lists');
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
