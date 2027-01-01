import { blockIdsOf } from '../blocks.mjs';
import { PRIVATE_FIELDS, PRIVATE_TYPES, selected, withoutPrivate } from '../storage/storage.mjs';
import { appSave, isBlock, may, TYPE_NAME } from './appRules.mjs';
import { promotionProblem } from './promotionRules.mjs';

const READS = ['get', 'list', 'urls'];
const VISITOR = { kind: 'visitor' };
const ACCOUNT = { kind: 'account' };
const CHANGES = ['save', 'publish', 'unpublish', 'archive', 'restore', 'delete', 'history', 'publications', 'usage'];
const CHANGES_LIVE = {
  publish: (value) => value.map((document) => document['@id']),
  unpublish: (value) => value.map((document) => document['@id']),
  archive: (_value, [id]) => [id],
  restore: (_value, [id]) => [id],
  delete: (_value, [id]) => [id],
};

const ANSWERS = { save: (value) => value.saved, unpublish: ([page]) => page };

async function isPlaced(storage, reader, block, seen = new Set()) {
  const id = block['@id'];
  if (!isBlock(block) || seen.has(id)) return false;
  seen.add(id);
  const found = await storage.list(ACCOUNT, { query: `#${id}}` });
  const holders = found.filter((holder) => !PRIVATE_TYPES.has(holder['@type']) && blockIdsOf(holder).includes(id));
  if (holders.some((holder) => may(reader, 'get', holder['@type']))) return true;
  for (const holder of holders) if (await isPlaced(storage, reader, holder, seen)) return true;
  return false;
}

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
    const level = may(reader, 'list', type) ? ACCOUNT : VISITOR;
    if (level === VISITOR && PRIVATE_TYPES.has(type)) return [];
    const asked = { type, filter, sort, limit, query };
    if (!PRIVATE_FIELDS[type]) return storage.list(level, asked);
    return selected((await storage.list(level, { type })).map(withoutPrivate), asked);
  },
};

const denied = (message) => ({ ok: false, error: { code: 'denied', message } });
const namesType = (query) => typeof query?.type === 'string' && TYPE_NAME.test(query.type);

/**
 * @typedef {{ contract: 'storage', type: string, operations: ('get' | 'list' | 'save')[] } | { contract: 'media', type?: undefined, operations: 'upload'[] }} Permission
 * @typedef {{ kind: 'visitor' | 'account' | 'app', id?: string, asStored?: boolean, permissions?: Permission[] }} Reader
 * `asStored`: a visitor's page or post as it was published, without the first publish date the row adds as `datePublished`.
 * `permissions`: an app's, from its app.json.
 * @typedef {{ code: 'denied' | 'rate-limited' | 'conflict' | 'failed', message: string, documents?: string[] }} GatewayError
 * @typedef {{ ok: true, value: any, warnings?: string[] } | { ok: false, error: GatewayError }} GatewayResult
 */

/**
 * `gateway.storage`: the storage interface with the gateway's fixed shape. Every operation returns `{ ok, value }` or
 * `{ ok: false, error }` with the code `denied`, `conflict` or `failed`, so no caller handles a provider's own error.
 * An app may only `get`, `list` and `save`, names the type it lists, and saves only what `appRules.mjs` lets it.
 *
 * `onLiveChange` is the host's way to make the change show: it is called with the ids of the rows a `publish` just made live or an
 * `unpublish` took off the site, and with the id of an `archive`, `restore` or `delete`. When it fails, the change still stands, and the answer carries a
 * warning. `onDelete` gets an archived document before it's deleted for good. When it fails, the document stays archived.
 * `promotionBlock` finds the block of a promotion, for the blocks and form fields it takes. Without it, a save doesn't check them.
 *
 * @param {ReturnType<typeof import('../storage/storage.mjs').openStorage>} storage
 * @param {{ onLiveChange?: (ids: string[]) => Promise<void>, onDelete?: (document: Record<string, any>) => Promise<void>, unsavable?: string,
 *   promotionBlock?: Parameters<typeof promotionProblem>[2] }} [host]
 */
export function gatewayStorage(storage, { onLiveChange, onDelete, unsavable, promotionBlock } = {}) {
  const result = async (reader, operation, ...args) => {
    const app = reader?.kind === 'app';
    const allowed = app ? ['get', 'list', 'save'].includes(operation) : READS.includes(operation) || reader?.kind === 'account';
    if (!reader || !allowed) return denied(`${reader?.kind ?? 'No reader'} may not ${operation}`);
    try {
      const input = app ? structuredClone(args) : args;
      let value;
      if (operation === 'save') {
        const [asked, options] = input;
        const { changes, error } = app
          ? await appSave(storage, reader, input, (id) => APP_READS.get(storage, reader, { id }), unsavable)
          : { changes: asked };
        if (error) return { ok: false, error };
        const problem = promotionBlock && (await promotionProblem(storage, changes, promotionBlock));
        if (problem) return denied(problem);
        value = await storage.save(reader, changes, options);
      } else if (app) {
        if (operation === 'list' && !namesType(input[0])) return denied('An app names the `type` it lists');
        value = await APP_READS[operation](storage, reader, input[0]);
      } else if (operation === 'delete') value = await storage.delete(reader, input[0], onDelete);
      else value = await storage[operation](reader, ...input);
      if (operation === 'save' && value.conflicts) {
        return { ok: false, error: { code: 'conflict', message: 'Someone else saved these documents first', documents: value.conflicts } };
      }
      const answer = { ok: true, value: ANSWERS[operation]?.(value) ?? value ?? null };
      const ids = CHANGES_LIVE[operation]?.(value, args) ?? [];
      if (ids.length && onLiveChange) {
        await onLiveChange(ids).catch((error) => {
          answer.warnings = [`The change may not show on the site yet: ${error instanceof Error ? error.message : error}`];
        });
      }
      return answer;
    } catch (error) {
      const message = reader.kind === 'account' && error instanceof Error ? error.message : `The storage operation ${operation} failed`;
      return { ok: false, error: { code: 'failed', message } };
    }
  };

  return Object.fromEntries(
    [...READS, ...CHANGES].map((operation) => [operation, (reader, ...args) => result(reader, operation, ...args)]),
  );
}
