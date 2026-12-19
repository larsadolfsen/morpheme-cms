const VISITOR = { kind: 'visitor' };
const CHUNK = 40;
const ROUNDS = 3;

const isReference = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length === 1 &&
  typeof value['@id'] === 'string';

const referencesIn = (value, ids = new Set()) => {
  if (isReference(value)) ids.add(value['@id']);
  else if (value !== null && typeof value === 'object') Object.values(value).forEach((each) => referencesIn(each, ids));
  return ids;
};

const MISSING = Symbol('missing');

/** Replaces each reference by the document it points to. A missing reference removes its property or array element, and a
 * `ListItem` whose `item` is missing is left out of its list. */
const fill = (value, found) => {
  if (isReference(value)) return found.get(value['@id']) ?? MISSING;
  if (Array.isArray(value)) return value.map((each) => fill(each, found)).filter((each) => each !== MISSING);
  if (value === null || typeof value !== 'object') return value;
  const filled = {};
  for (const [key, each] of Object.entries(value)) {
    const result = fill(each, found);
    if (result === MISSING) {
      if (value['@type'] === 'ListItem' && key === 'item') return MISSING;
      continue;
    }
    filled[key] = result;
  }
  return filled;
};

const lookupBy = (gateway, reader) => async (ids) => {
  const found = new Map();
  const wanted = [...ids];
  const chunks = Array.from({ length: Math.ceil(wanted.length / CHUNK) }, (_, i) => wanted.slice(i * CHUNK, (i + 1) * CHUNK));
  const results = await Promise.all(
    chunks.map((chunk) =>
      gateway.list(reader, { filter: { match: 'any', rules: chunk.map((id) => ({ field: '"@id"', comparison: 'equals', value: id })) } }),
    ),
  );
  for (const result of results) {
    if (!result.ok) throw new Error(result.error.message);
    for (const document of result.value) found.set(document['@id'], document);
  }
  return found;
};

/**
 * An Astro live loader on `gateway.storage`. It reads as a visitor, fills in every reference from the rows it points to
 * (one query for each 40 references, one round for each level of references), and hints the cache with the ids and the latest
 * `dateModified` it read.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {{ type: string, reader?: { kind: string } }} options the `@type` the collection holds
 */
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
      tags: read.map((document) => document['@id']),
      ...(modified.length ? { lastModified: new Date(Math.max(...modified)) } : {}),
    };
    return { entries: entries.map((entry) => ({ ...entry, cacheHint })), cacheHint };
  };

  return {
    name: 'morpheme-storage',

    async loadEntry({ filter }) {
      try {
        const got = await gateway.get(reader, filter.url ? { url: filter.url } : { id: filter.id });
        if (!got.ok) return { error: new Error(got.error.message) };
        if (!got.value || got.value['@type'] !== type) return undefined;
        return (await filled([got.value])).entries[0];
      } catch (error) {
        return { error };
      }
    },

    async loadCollection({ filter = {} } = {}) {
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
        return { error };
      }
    },
  };
}
