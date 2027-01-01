import { MEDIA_TYPES } from '../blocks.mjs';
import { byteLength } from '../autosave.mjs';
import { BLOCK_NAME, blockTypeOf } from '../itemList.mjs';
import { isPromotion } from '../promotions.mjs';
import { COOKIE_LIST } from '../storage/cookieList.mjs';
import { comesAlong, idsIn, isReference, PAGE_TYPES, PRIVATE_FIELDS, PRIVATE_TYPES, usedIdsIn } from '../storage/storage.mjs';

const APP_SAVE_BYTES = 1_048_576;
export const TYPE_NAME = /^\w+$/;

const NEVER_SAVED = new Set(['SoftwareApplication', 'Person', 'Role', 'WebSite', 'AgreeAction', 'UpdateAction']);
const ADDRESSES = ['url', 'previousUrls'];
const TEXT_FIELDS = ['text', 'leading', 'center', 'trailing', 'name', 'description', 'url', 'datePublished', 'componentType'];
const KNOWN_NAME = new RegExp(`^${BLOCK_NAME}$`);
const PLACED = /::(?:block|template)\{#([^}]+)\}/g;
const ID = /^[\w-]+$/;
const ADDRESS = /^\/(?:(?!\.\.?\/)[^/\\?#\s]+\/)*$/;

export const may = (reader, operation, type) =>
  !!reader.permissions?.some((entry) => entry.type === type && entry.operations.includes(operation));

export const isBlock = (document) => {
  const type = document['@type'];
  return !PRIVATE_TYPES.has(type) && !PAGE_TYPES.has(type) && !PRIVATE_FIELDS[type] && !isPromotion(document);
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const neverSaved = ({ '@id': id, '@type': type }) => NEVER_SAVED.has(type) || id === COOKIE_LIST;
const differs = (document, saved, keys) => keys.some((key) => JSON.stringify(document[key]) !== JSON.stringify(saved?.[key]));
const contentOf = (document) => JSON.stringify({ ...document, dateModified: undefined });
export const placedBy = (document) => [...JSON.stringify(document).matchAll(PLACED)].map((match) => match[1]);
const addressesOf = (document) =>
  [document.url, ...(document.previousUrls ?? []).map((old) => old?.url)].filter((url) => url !== undefined);
const indexed = (version) => ({
  ...version,
  places: new Set(placedBy(version.document)),
  ids: (PRIVATE_TYPES.has(version.document['@type']) ? idsIn : usedIdsIn)(version.document),
});

const listed = (reader, document) => !neverSaved(document) && (may(reader, 'save', document['@type']) || comesAlong(document['@type']));
const isString = (value) => typeof value === 'string';
const optional = (value, check) => value === undefined || check(value);
const isArrayOf = (value, check) => Array.isArray(value) && value.every(check);
const readable = (value) => isObject(value) && TEXT_FIELDS.every((field) => optional(value[field], isString));

const wellShaped = (document) =>
  readable(document) &&
  optional(document.blockType, (type) => isString(type) && KNOWN_NAME.test(type)) &&
  optional(document.keywords, (words) => isArrayOf(words, isString)) &&
  optional(document.previousUrls, (old) => isArrayOf(old, (each) => isObject(each) && isString(each.url))) &&
  optional(document.breakpoints, (sizes) => isObject(sizes) && Object.values(sizes).every(readable)) &&
  optional(document.itemListElement, (entries) => isArrayOf(entries, (entry) => readable(entry) && optional(entry.item, readable)));

const isChange = (change) =>
  isObject(change) &&
  Object.keys(change).every((key) => key === 'document' || key === 'openedAt') &&
  isObject(change.document) &&
  typeof change.document['@id'] === 'string' &&
  ID.test(change.document['@id']) &&
  typeof change.document['@type'] === 'string' &&
  TYPE_NAME.test(change.document['@type']) &&
  wellShaped(change.document);

async function versionsAround(storage, ids, urls) {
  const found = [];
  const sought = new Set();
  let wanted = ids;
  let addresses = urls.map((url) => JSON.stringify(url));
  while (wanted.length || addresses.length) {
    for (const id of wanted) sought.add(id);
    const all = await storage.versions([...addresses, ...wanted.flatMap((id) => [`"${id}"`, `{#${id}}`, `-${id}.`])]);
    const round = all.filter(({ state }) => state !== 'archived');
    found.push(...round.map(indexed));
    addresses = [];
    const above = round.filter(({ document }) => isBlock(document) && !sought.has(document['@id']));
    wanted = [...new Set(above.map(({ document }) => document['@id']))];
  }
  return found;
}

const usesOf = (versions, used) => {
  const { '@id': id, '@type': type } = used;
  if (isPromotion(used)) return [];
  return versions.filter(
    ({ document, places, ids }) =>
      document['@id'] !== id && ((places.has(id) && !PRIVATE_TYPES.has(document['@type'])) || (comesAlong(type) && ids.has(id))),
  );
};

const holds = ({ places }, { '@id': id, '@type': type }) => MEDIA_TYPES.includes(type) || places.has(id);

function savable(reader, versions, document, editing, known = new Map()) {
  const { '@id': id, '@type': type } = document;
  const key = `${type} ${id}`;
  if (known.has(key)) return known.get(key);
  known.set(key, false);
  const uses = usesOf(versions, document);
  const stored = versions.some((version) => !version.pending && version.document['@id'] === id);
  const along = (use) => (stored ? !use.pending && use.places.has(id) : holds(use, document));
  const answer =
    listed(reader, document) &&
    (may(reader, 'save', type) || uses.some(along)) &&
    uses.every((use) => !(editing && use.state === 'change') && savable(reader, versions, use.document, editing, known));
  known.set(key, answer);
  return answer;
}

function documentProblem(reader, stored, pool, document) {
  const { '@id': id, '@type': type } = document;
  const own = stored.filter((version) => version.document['@id'] === id);
  const saved = own.find((version) => version.state === 'draft')?.document;
  if (own.some((version) => version.file)) return `${id} is kept in a file, which an app can't save`;
  if (own.some((version) => version.state === 'change')) return `${id} has a time to be published, so only a person can change it`;
  if (own.some((version) => version.document['@type'] !== type)) return `A save can't change the type of ${id}`;
  if (own.some((version) => isPromotion(version.document) !== isPromotion(document)))
    return `${id} can't become a promotion or stop being one`;
  if (saved && saved.creativeWorkStatus !== 'Archived' && contentOf(document) === contentOf(saved)) return undefined;
  if (!savable(reader, pool, document, true)) return `The app may not save ${id}`;

  const status = own.some((version) => version.state === 'live') ? 'Published' : (saved?.creativeWorkStatus ?? 'Draft');
  if (status === 'Archived') return `${id} is archived`;
  if (![undefined, saved?.creativeWorkStatus, status].includes(document.creativeWorkStatus))
    return `An app can't change the status of ${id}`;
  if (saved && differs(document, saved, status === 'Published' ? [...ADDRESSES, 'datePublished'] : ADDRESSES))
    return `${id} exists, so it keeps its url and previousUrls, and a published one its datePublished`;
  document.creativeWorkStatus = status;

  if (pool.some(({ places }) => places.has(id)) && !blockTypeOf(document))
    return `${id} is placed as a block, and the editor knows no such block`;
  if (saved) return undefined;
  if (comesAlong(type))
    return addressesOf(document).length ? `${id} is a block or a media record, so it gets no url or previousUrls` : undefined;
  if (PAGE_TYPES.has(type) && document.url === undefined) return `${id} is a page, so it needs a url`;
  for (const address of addressesOf(document)) {
    if (!ADDRESS.test(address)) return `An address of ${id} must be a path that starts and ends with /`;
    const taken = pool.some(
      ({ document: other }) => other['@id'] !== id && !comesAlong(other['@type']) && addressesOf(other).includes(address),
    );
    if (taken) return `An address of ${id} is in use`;
  }
  return undefined;
}

function placeProblem(reader, stored, documents, id) {
  const own = stored.filter((version) => version.document['@id'] === id);
  if (!own.length) return documents.some((document) => document['@id'] === id && isBlock(document)) ? undefined : `${id} is not a block`;
  const [{ document: block }] = own;
  const mine =
    own.every((version) => !version.file && isBlock(version.document)) &&
    usesOf(stored, block).some((use) => use.places.has(id)) &&
    savable(reader, stored, block, false);
  return mine ? undefined : `The app may not place the block ${id}`;
}

const imageUses = (value, owner) => {
  if (!isObject(value) && !Array.isArray(value)) return [];
  const id = value['@id'] ?? owner;
  return Object.entries(value).flatMap(([field, each]) => {
    if (field === 'shareImage') return [];
    return isReference(each) ? [{ key: `${id} ${each['@id']}`, use: each }] : imageUses(each, id);
  });
};

/** Copies an image's default alt text, or that it's decorative, to each new use without its own. `read` gives what the app may read. */
async function copyAltText(read, stored, documents) {
  const known = new Set(stored.flatMap((version) => imageUses(version.document)).map(({ key }) => key));
  const added = documents
    .flatMap((document) => imageUses(document))
    .filter(({ key, use }) => !known.has(key) && !('description' in use) && !('decorative' in use));
  const sent = new Map(documents.map((document) => [document['@id'], document]));
  const ids = [...new Set(added.map(({ use }) => use['@id']))];
  const records = new Map(await Promise.all(ids.map(async (id) => [id, sent.get(id) ?? (await read(id))])));
  for (const { use } of added) {
    const record = records.get(use['@id']);
    if (record?.['@type'] !== 'ImageObject') continue;
    if (record.decorative) use.decorative = true;
    else if (record.description) use.description = record.description;
  }
}

/**
 * @param {{ versions: (needles: string[]) => Promise<{ state: 'draft' | 'live' | 'change' | 'archived', document: Record<string, any>, file?: boolean }[]>,
 *   unkept?: (documents: Record<string, any>[]) => Promise<string | undefined> }} storage
 * `unkept`: why a provider can't keep what would be saved.
 * @param {import('./storage.mjs').Reader} reader
 * @param {unknown[]} args the structured clone of what the app passed: the changes, and no options
 * @param {(id: string) => Promise<Record<string, any> | null>} read the document with an `@id`, when the app may read it
 * @param {string} [unsavable] why this installation takes no save from an app
 * @returns {Promise<{ changes?: { document: Record<string, any>, openedAt?: string | null }[], error?: import('./storage.mjs').GatewayError }>}
 */
export async function appSave(storage, reader, [changes, options], read, unsavable) {
  const refuse = (message, code = 'denied') => ({ error: { code, message } });
  if (options !== undefined && !(isObject(options) && !Object.keys(options).length)) return refuse('An app saves without options');
  if (!Array.isArray(changes)) return refuse('An app saves a list of changes');
  const json = JSON.stringify(changes);
  if (byteLength(json) > APP_SAVE_BYTES) return refuse(`A save holds at most ${APP_SAVE_BYTES} bytes`, 'failed');
  const input = JSON.parse(json);
  if (!input.every(isChange))
    return refuse('A change holds only `openedAt` and a `document` with an `@id`, a `@type`, and fields of the stored kinds');

  const documents = input.map(({ document }) => document);
  const ids = documents.map((document) => document['@id']);
  if (new Set(ids).size < ids.length) return refuse('A save holds each `@id` once');
  const unlisted = documents.find((document) => !listed(reader, document));
  if (unlisted) return refuse(`The app may not save a ${unlisted['@type']}`);
  if (unsavable) return refuse(unsavable, 'failed');

  const placed = [...new Set(documents.flatMap(placedBy))];
  if (!placed.every((id) => ID.test(id))) return refuse('A block line names an `@id`');
  const stored = await versionsAround(
    storage,
    [...new Set([...ids, ...placed])],
    documents.filter((document) => !comesAlong(document['@type'])).flatMap(addressesOf),
  );
  const pool = [...stored, ...documents.map((document) => indexed({ state: 'draft', document, pending: true }))];
  for (const id of placed) {
    const problem = placeProblem(reader, stored, documents, id);
    if (problem) return refuse(problem);
  }
  for (const document of documents) {
    const problem = documentProblem(reader, stored, pool, document);
    if (problem) return refuse(problem);
  }
  await copyAltText(read, stored, documents);
  const unkept = await storage.unkept?.(documents);
  if (unkept) return refuse(unkept);
  return { changes: input };
}
