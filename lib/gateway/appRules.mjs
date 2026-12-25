import { idsIn, MEDIA_TYPES, PAGE_TYPES, PRIVATE_FIELDS, PRIVATE_TYPES } from '../storage/storage.mjs';

export const APP_SAVE_BYTES = 1_048_576;
export const TYPE_NAME = /^\w+$/;

const NEVER_SAVED = new Set(['SoftwareApplication', 'Person', 'Role', 'WebSite', 'AgreeAction', 'UpdateAction']);
const NEVER_SAVED_IDS = new Set(['cookieList']);
const BLOCK_TYPES = new Set(['ItemList', 'WebPageElement', 'SearchAction']);
const KEPT_WHEN_PUBLISHED = ['url', 'datePublished', 'previousUrls'];
const PLACED = /::(?:block|template)\{#([^}]+)\}/g;
const ID = /^[\w-]+$/;
const ADDRESS = /^\/(?:(?!\.\.?\/)[^/\\?#\s]+\/)*$/;

export const may = (reader, operation, type) =>
  !!reader.permissions?.some((entry) => entry.type === type && entry.operations.includes(operation));

export const isBlock = ({ '@type': type }) => !PRIVATE_TYPES.has(type) && !PAGE_TYPES.has(type) && !PRIVATE_FIELDS[type];

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const comesAlong = (type) => BLOCK_TYPES.has(type) || MEDIA_TYPES.includes(type);
const neverSaved = ({ '@id': id, '@type': type }) => NEVER_SAVED.has(type) || NEVER_SAVED_IDS.has(id);
const differs = (document, saved, keys) => keys.some((key) => JSON.stringify(document[key]) !== JSON.stringify(saved?.[key]));
const placedBy = (document) => [...JSON.stringify(document).matchAll(PLACED)].map((match) => match[1]);
const addressesOf = (document) =>
  [document.url, ...(document.previousUrls ?? []).map((old) => old?.url)].filter((url) => url !== undefined);
const indexed = (version) => ({ ...version, places: new Set(placedBy(version.document)), ids: idsIn(version.document) });

const isChange = (change) =>
  isObject(change) &&
  Object.keys(change).every((key) => key === 'document' || key === 'openedAt') &&
  isObject(change.document) &&
  typeof change.document['@id'] === 'string' &&
  ID.test(change.document['@id']) &&
  typeof change.document['@type'] === 'string' &&
  TYPE_NAME.test(change.document['@type']) &&
  (change.document.previousUrls === undefined || Array.isArray(change.document.previousUrls));

async function versionsAround(storage, ids, urls) {
  const found = [];
  const sought = new Set();
  let wanted = ids;
  let addresses = urls.map((url) => JSON.stringify(url));
  while (wanted.length || addresses.length) {
    for (const id of wanted) sought.add(id);
    const round = await storage.versions([...addresses, ...wanted.flatMap((id) => [`"${id}"`, `{#${id}}`])]);
    found.push(...round.map(indexed));
    addresses = [];
    const above = round.filter(({ document }) => isBlock(document) && !sought.has(document['@id']));
    wanted = [...new Set(above.map(({ document }) => document['@id']))];
  }
  return found;
}

const usesOf = (versions, { '@id': id, '@type': type }) =>
  versions.filter(
    ({ document, places, ids }) =>
      document['@id'] !== id && ((places.has(id) && !PRIVATE_TYPES.has(document['@type'])) || (comesAlong(type) && ids.has(id))),
  );

const holds = ({ places }, { '@id': id, '@type': type }) => MEDIA_TYPES.includes(type) || places.has(id);

function savable(reader, versions, document, editing, known = new Map()) {
  const { '@id': id, '@type': type } = document;
  const key = `${type} ${id}`;
  if (known.has(key)) return known.get(key);
  known.set(key, false);
  const uses = usesOf(versions, document);
  const stored = versions.some((version) => !version.pending && version.document['@id'] === id);
  const answer =
    !neverSaved(document) &&
    (may(reader, 'save', type) || (comesAlong(type) && uses.some((use) => !(stored && use.pending) && holds(use, document)))) &&
    uses.every((use) => !(editing && use.state === 'change') && savable(reader, versions, use.document, editing, known));
  known.set(key, answer);
  return answer;
}

function documentProblem(reader, stored, pool, document) {
  const { '@id': id, '@type': type } = document;
  const own = stored.filter((version) => version.document['@id'] === id);
  const saved = own.find((version) => version.state === 'draft')?.document;
  if (own.some((version) => version.file)) return `${id} is kept in a file, which an app can't save`;
  if (own.some((version) => version.document['@type'] !== type)) return `A save can't change the type of ${id}`;
  if (!savable(reader, pool, document, true)) return `The app may not save ${id}`;

  const status = own.some((version) => version.state === 'live') ? 'Published' : (saved?.creativeWorkStatus ?? 'Draft');
  if (status === 'Archived') return `${id} is archived`;
  if (![undefined, saved?.creativeWorkStatus, status].includes(document.creativeWorkStatus))
    return `An app can't change the status of ${id}`;
  if (status === 'Published' && saved && differs(document, saved, KEPT_WHEN_PUBLISHED))
    return `${id} is published or scheduled, so it keeps its url, datePublished and previousUrls`;
  document.creativeWorkStatus = status;

  if (comesAlong(type)) {
    return differs(document, saved, ['url', 'previousUrls'])
      ? `${id} is a block or a media record, so it keeps its url and previousUrls, and a new one has none`
      : undefined;
  }
  if (PAGE_TYPES.has(type) && document.url === undefined) return `${id} is a page, so it needs a url`;
  const before = saved ? addressesOf(saved) : [];
  for (const address of addressesOf(document).filter((each) => !before.includes(each))) {
    if (typeof address !== 'string' || !ADDRESS.test(address)) return `An address of ${id} must be a path that starts and ends with /`;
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
    usesOf(stored, block).some((use) => holds(use, block)) &&
    savable(reader, stored, block, false);
  return mine ? undefined : `The app may not place the block ${id}`;
}

/**
 * @param {{ versions: (needles: string[]) => Promise<{ state: 'draft' | 'live' | 'change', document: Record<string, any>, file?: boolean }[]> }} storage
 * @param {import('./storage.mjs').Reader} reader
 * @param {unknown[]} args the structured clone of what the app passed: the changes, and no options
 * @param {string} [unsavable] why this installation takes no save from an app
 * @returns {Promise<{ changes?: { document: Record<string, any>, openedAt?: string | null }[], error?: import('./storage.mjs').GatewayError }>}
 */
export async function appSave(storage, reader, [changes, options], unsavable) {
  const refuse = (message, code = 'denied') => ({ error: { code, message } });
  if (options !== undefined && !(isObject(options) && !Object.keys(options).length)) return refuse('An app saves without options');
  if (!Array.isArray(changes)) return refuse('An app saves a list of changes');
  const json = JSON.stringify(changes);
  if (new TextEncoder().encode(json).byteLength > APP_SAVE_BYTES) return refuse(`A save holds at most ${APP_SAVE_BYTES} bytes`, 'failed');
  const input = JSON.parse(json);
  if (!input.every(isChange)) return refuse('A change holds only `openedAt` and a `document` with an `@id` and a `@type`');

  const documents = input.map(({ document }) => document);
  if (new Set(documents.map((document) => document['@id'])).size < documents.length) return refuse('A save holds each `@id` once');
  const unlisted = documents.find(
    (document) => neverSaved(document) || !(may(reader, 'save', document['@type']) || comesAlong(document['@type'])),
  );
  if (unlisted) return refuse(`The app may not save a ${unlisted['@type']}`);
  if (unsavable) return refuse(unsavable, 'failed');

  const placed = [...new Set(documents.flatMap(placedBy))];
  if (!placed.every((id) => ID.test(id))) return refuse('A block line names an `@id`');
  const stored = await versionsAround(
    storage,
    [...new Set([...documents.map((document) => document['@id']), ...placed])],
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
  return { changes: input };
}
