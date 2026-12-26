import { imagesRead, readTags } from '../requestOnce.mjs';
import { addressTag, LISTS_TAG } from './cacheTags.mjs';
import { usedIdsIn } from './storage.mjs';

const VISITOR = { kind: 'visitor' };
const CHUNK = 40;
const ROUNDS = 3;

const IMAGE_USE = ['@id', 'description', 'decorative', 'caption', 'focalPoint'];

const isReference = (value) =>
  value !== null &&
  typeof value === 'object' &&
  typeof value['@id'] === 'string' &&
  (value['@type'] === 'ImageObject' ? !value.contentUrl : Object.keys(value).every((key) => IMAGE_USE.includes(key)));

export const referencesIn = (value, ids = new Set()) => {
  if (isReference(value)) ids.add(value['@id']);
  else if (value !== null && typeof value === 'object') Object.values(value).forEach((each) => referencesIn(each, ids));
  return ids;
};

const asError = (error) => (error instanceof Error ? error : new Error(String(error)));

const MISSING = Symbol('missing');

const fill = (value, found, path = []) => {
  if (isReference(value)) {
    const id = value['@id'];
    if (found.has(id) && !path.includes(id)) return { ...fill(found.get(id), found, [...path, id]), ...value };
    return value['@type'] || Object.keys(value).length === 1 ? MISSING : value;
  }
  if (Array.isArray(value)) return value.map((each) => fill(each, found, path)).filter((each) => each !== MISSING);
  if (value === null || typeof value !== 'object') return value;
  const filled = {};
  for (const [key, each] of Object.entries(value)) {
    const result = fill(each, found, path);
    if (result === MISSING) {
      if (value['@type'] === 'ListItem' && key === 'item') return MISSING;
      continue;
    }
    filled[key] = result;
  }
  return filled;
};

const documentsWith = async (gateway, reader, ids, type) => {
  const wanted = [...ids];
  const chunks = Array.from({ length: Math.ceil(wanted.length / CHUNK) }, (_, i) => wanted.slice(i * CHUNK, (i + 1) * CHUNK));
  const results = await Promise.all(
    chunks.map((chunk) =>
      gateway.list(reader, {
        type,
        filter: { match: 'any', rules: chunk.map((value) => ({ field: '"@id"', comparison: 'equals', value })) },
      }),
    ),
  );
  const documents = results.flatMap((result) => {
    if (!result.ok) throw new Error(result.error.message);
    return result.value;
  });
  for (const document of documents)
    if (document['@type'] === 'ImageObject' && document.width && usedIdsIn([document.contentUrl]).has(document['@id']))
      imagesRead().set(document.contentUrl, document);
  return documents;
};

export const lookupBy = (gateway, reader) => async (ids) =>
  new Map((await documentsWith(gateway, reader, ids)).map((document) => [document['@id'], document]));

/** Reads the media records of the uploaded images in a page's text that the request hasn't read yet, for `imagesRead`. */
export const readImages = async (gateway, text) => {
  const read = new Set([...imagesRead().values()].map((document) => document['@id']));
  const ids = [...usedIdsIn(text)];
  readTags(...ids);
  const missing = ids.filter((id) => !read.has(id));
  await documentsWith(gateway, VISITOR, missing, 'ImageObject');
};

/** @param {Pick<ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>, 'get' | 'list'>} gateway @param {{ type: string, reader?: { kind: string } }} options */
export function liveLoader(gateway, { type, reader = VISITOR }) {
  const lookup = lookupBy(gateway, reader);

  const filled = async (documents) => {
    const found = new Map();
    let pending = referencesIn(documents);
    for (let round = 0; round < ROUNDS && pending.size; round++) {
      const next = await lookup([...pending].filter((id) => !found.has(id)));
      for (const [id, document] of next) found.set(id, document);
      pending = referencesIn([...next.values()]);
    }
    const entries = documents.map((document) => ({ id: document['@id'], data: fill(document, found) }));
    const read = [...documents, ...found.values()];
    const modified = read.map((document) => Date.parse(document.dateModified)).filter(Number.isFinite);
    const cacheHint = {
      tags: [...new Set([...read.map((document) => document['@id']), ...referencesIn(documents), ...found.keys()])],
      ...(modified.length ? { lastModified: new Date(Math.max(...modified)) } : {}),
    };
    readTags(...cacheHint.tags);
    return { entries: entries.map((entry) => ({ ...entry, cacheHint })), cacheHint };
  };

  return {
    name: 'morpheme-storage',

    async loadEntry({ filter }) {
      readTags(filter.url ? addressTag(filter.url) : filter.id);
      try {
        const got = await gateway.get(reader, filter.url ? { url: filter.url } : { id: filter.id });
        if (!got.ok) return { error: new Error(got.error.message) };
        if (!got.value || got.value['@type'] !== type) return undefined;
        return (await filled([got.value])).entries[0];
      } catch (error) {
        return { error: asError(error) };
      }
    },

    async loadCollection({ filter = {} } = {}) {
      readTags(LISTS_TAG);
      try {
        const rules = filter.keywords ? [{ field: 'keywords', comparison: 'contains', value: filter.keywords }] : [];
        const listed = await gateway.list(reader, {
          type,
          filter: rules.length ? { match: 'all', rules } : undefined,
          sort: filter.sort ?? { field: 'datePublished', direction: 'desc' },
          limit: filter.limit,
        });
        if (!listed.ok) return { error: new Error(listed.error.message) };
        const { entries, cacheHint } = await filled(listed.value);
        return { entries, cacheHint };
      } catch (error) {
        return { error: asError(error) };
      }
    },
  };
}
