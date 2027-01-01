import { randomUUID } from 'node:crypto';
import { BLOCK_LINE, BLOCK_TYPES, blockIdsOf, isBlockRow } from '../blocks.mjs';
import { utc } from '../gateway/tasks.mjs';
import { isPromotion, LAST_PUBLISHED, PROMOTION_COMPONENTS } from '../promotions.mjs';
import { ownBlocksOf, placesIn, withInside, withOwnBlocks } from './ownBlocks.mjs';

export const DATA_MODEL_VERSION = '1';

export const FIXED_ROWS = [
  ['site', 'WebSite'],
  ['organization', 'Organization'],
  ['footer', 'WPFooter'],
  ['supportingPane', 'WPSideBar'],
];

export const PRIVATE_TYPES = new Set(['SoftwareApplication', 'AgreeAction', 'ReserveAction', 'UpdateAction', 'Message']);
export const PRIVATE_FIELDS = { Person: ['email', 'role', 'identifier'], SoftwareApplication: ['role', 'expires', 'tokenHash'] };
export const PAGE_TYPES = new Set(['WebPage', 'BlogPosting']);

/** Whether a value or a part of it is of a private type, or has a private field of its type. @param {unknown} value @returns {boolean} */
export const holdsPrivate = (value) =>
  value !== null &&
  typeof value === 'object' &&
  ([value['@type']]
    .flat()
    .some(
      (type) => PRIVATE_TYPES.has(type) || (Object.hasOwn(PRIVATE_FIELDS, type) && PRIVATE_FIELDS[type].some((field) => field in value)),
    ) ||
    Object.values(value).some(holdsPrivate));

/** What each document places, for `ownBlocksOf`. A private document, like a visitor's message, places nothing.
 * @param {Record<string, any>[]} documents every version of each document */
export const placesOf = (documents) => placesIn(documents.filter((document) => !PRIVATE_TYPES.has(document['@type'])));

export const withoutPrivate = (document) => {
  const kept = { ...document };
  for (const field of PRIVATE_FIELDS[document['@type']] ?? []) delete kept[field];
  return kept;
};

const COMPARISONS = {
  equals: (column) => `json_extract(${column}, ?) = ?`,
  lessThan: (column) => `json_extract(${column}, ?) < ?`,
  greaterThan: (column) => `json_extract(${column}, ?) > ?`,
  contains: (column) => `EXISTS (SELECT 1 FROM json_each(${column}, ?) WHERE value = ?)`,
};

const MATCHES = {
  equals: (value, wanted) => value === wanted,
  lessThan: (value, wanted) => value < wanted,
  greaterThan: (value, wanted) => value > wanted,
  contains: (value, wanted) => Array.isArray(value) && value.includes(wanted),
};
const valueAt = (document, field) =>
  field
    .replaceAll('"', '')
    .split('.')
    .reduce((value, key) => value?.[key], document);
const matches = (document, { match, rules }) => {
  const test = ({ field, comparison, value }) => MATCHES[comparison](valueAt(document, field), value);
  return match === 'any' ? rules.some(test) : rules.every(test);
};
const sorted = (documents, { field, direction }) => {
  const sign = direction === 'asc' ? 1 : -1;
  return [...documents].sort((a, b) => {
    const [x, y] = [valueAt(a, field), valueAt(b, field)];
    if (x === y) return 0;
    if (x === undefined) return 1;
    if (y === undefined) return -1;
    return (x < y ? -1 : 1) * sign;
  });
};

export const selected = (documents, { filter, sort, limit, query } = {}) => {
  const searched = query?.toLowerCase();
  const found = documents.filter(
    (document) =>
      (!searched || JSON.stringify(document).toLowerCase().includes(searched)) && (!filter?.rules?.length || matches(document, filter)),
  );
  const rows = sort?.field ? sorted(found, sort) : found;
  return limit ? rows.slice(0, Number(limit)) : rows;
};

const BY_AN_APP = "IFNULL(saved_by GLOB 'app:*', 0) = ?";

const LAST_PUBLICATION =
  "COALESCE((SELECT MAX(start_time) FROM publications WHERE row_id = rows.id AND operation = 'publish'), date_published)";

const heldBefore = (column) => `EXISTS (SELECT 1 FROM json_each(${column}, '$.previousUrls') WHERE json_extract(value, '$.url') = ?)`;

const notSetUp = (empty) => (error) => {
  if (/no such table: (rows|tasks|redirects)\b/.test(error.message)) return empty;
  throw error;
};

/** Who owns the tasks that publish and unpublish pages. No app's id can hold a colon. */
export const PAGE_TASKS = 'cms:pages';
export const BUILD_TASKS = 'cms:build';

/** Finds the last change that waits for a build. A build keeps its `id`, so the site it makes knows what it shows. */
export const LAST_CHANGE = `SELECT json_extract(data, '$.id') AS id FROM tasks WHERE owner = '${BUILD_TASKS}'`;

export const sqlList = (types) => [...types].map((type) => `'${type}'`).join(', ');

/** What changes the pages that visitors see. A publish counts without a new text, because its time decides which promotion shows, and a
 * page deleted for good frees its address. */
const LIVE_CHANGES = [
  [
    'live_changed',
    `AFTER UPDATE OF status, published ON rows WHEN new.type NOT IN (${sqlList(PRIVATE_TYPES)})
       AND CASE WHEN old.status = 'Published' THEN old.published END IS NOT CASE WHEN new.status = 'Published' THEN new.published END`,
  ],
  ['live_published', "AFTER INSERT ON publications WHEN new.operation = 'publish'"],
  ['live_deleted', `AFTER DELETE ON rows WHEN old.type IN (${sqlList(PAGE_TYPES)})`],
];
const OPERATIONS = ['publish', 'unpublish'];
const taskName = (operation, id) => `${operation} ${id}`;
const TIMED = 'EXISTS (SELECT 1 FROM tasks WHERE owner = ? AND name = ? AND scheduled_time = ?)';
const REVISIONS_KEPT = 50;
export const MEDIA_TYPES = ['ImageObject', 'VideoObject', 'AudioObject', 'MediaObject'];

const UPLOADED_FILE = /\/media\/\d{4}\/\d\d\/[a-z0-9-]+-([a-z][a-z0-9]*)\.[a-z0-9]+/g;

/** Whether a document of this type is saved along with one that places or uses it. @param {string} type */
export const comesAlong = (type) => BLOCK_TYPES.has(type) || MEDIA_TYPES.includes(type);

/** The `@id` of every object in a value, its own included. */
export const idsIn = (value, ids = new Set()) => {
  if (value !== null && typeof value === 'object') {
    if (typeof value['@id'] === 'string') ids.add(value['@id']);
    for (const each of Object.values(value)) idsIn(each, ids);
  }
  return ids;
};

const IMAGE_USE = ['@id', 'description', 'decorative', 'caption', 'crop', 'focalPoint'];

/** Whether a value only points to a document, with at most its own words for an image. @param {any} value */
export const isReference = (value) =>
  value !== null &&
  typeof value === 'object' &&
  typeof value['@id'] === 'string' &&
  (value['@type'] === 'ImageObject' ? !value.contentUrl : Object.keys(value).every((key) => IMAGE_USE.includes(key)));

/** The ids a value points to. */
export const referencesIn = (value, ids = new Set()) => {
  if (isReference(value)) ids.add(value['@id']);
  else if (value !== null && typeof value === 'object') Object.values(value).forEach((each) => referencesIn(each, ids));
  return ids;
};

/** `value` with the `@id`s in `ids` as the ones there. @param {any} value @param {Map<string, string>} ids */
export const withIds = (value, ids) => JSON.parse(JSON.stringify(value), (key, each) => (key === '@id' && ids.get(each)) || each);

/** The ids in a value, with those of the uploaded files it names by address: a file's name ends with the `@id` of its media record. */
export const usedIdsIn = (value) =>
  new Set([...idsIn(value), ...[...JSON.stringify(value).matchAll(UPLOADED_FILE)].map((match) => match[1])]);

/**
 * The storage interface on a connection. Every operation runs on `run` and `batch` only, so a provider can't change who sees what.
 *
 * @param {import('./connection.mjs').Connection} connection
 */
export function openStorage(connection) {
  const all = (sql, ...args) => connection.run(sql, args);
  const one = async (sql, ...args) => (await all(sql, ...args))[0];
  const now = () => new Date().toISOString();
  const statement = (sql, ...args) => ({ sql, args });

  const isLive = (row) => row.status === 'Published' && !!row.published;

  const visibleTo = (reader, row) => {
    if (reader.kind !== 'visitor') return JSON.parse(row.data);
    if (!isLive(row) || PRIVATE_TYPES.has(row.type)) return null;
    const document = JSON.parse(row.published);
    for (const field of PRIVATE_FIELDS[row.type] ?? []) delete document[field];
    if (!reader.asStored && PAGE_TYPES.has(row.type) && row.date_published) document.datePublished ??= row.date_published;
    return document;
  };

  const dataOf = async (id) => {
    const row = await one('SELECT data FROM rows WHERE id = ?', id);
    return row && JSON.parse(row.data);
  };

  const withBlocks = async (documents, column = 'data', changed = new Map()) => {
    const found = new Map(documents);
    let level = [...found.values()];
    while (level.length) {
      const ids = [...new Set(level.flatMap(blockIdsOf))].filter((id) => !found.has(id));
      const rows = await all(
        `SELECT id, ${column} AS data FROM rows WHERE id IN (SELECT value FROM json_each(?)) AND ${column} IS NOT NULL`,
        JSON.stringify(ids),
      );
      const read = new Map(rows.map((row) => [row.id, JSON.parse(row.data)]).filter(([, document]) => isBlockRow(document)));
      for (const id of ids) if (read.has(id) && changed.has(id)) read.set(id, changed.get(id));
      for (const id of ids) found.set(id, read.get(id));
      level = [...read.values()];
    }
    return new Map([...found].filter(([, document]) => document));
  };

  const idsToPublish = async (documents) => {
    const found = await withBlocks(documents);
    const ids = new Set(found.keys());
    const unseen = (values) => [...usedIdsIn(values)].filter((id) => !ids.has(id));
    let wanted = unseen([...found.values()]);
    while (wanted.length) {
      const rows = await all(
        `SELECT id, data FROM rows WHERE id IN (SELECT value FROM json_each(?)) AND published IS NULL AND status != 'Archived' AND +type IN (${MEDIA_TYPES.map(() => '?').join(', ')})`,
        JSON.stringify(wanted),
        ...MEDIA_TYPES,
      );
      for (const row of rows) ids.add(row.id);
      wanted = unseen(rows.map((row) => JSON.parse(row.data)));
    }
    return { ids: [...ids], read: [...found].map(([id, { dateModified }]) => [id, dateModified]) };
  };

  /** The blocks in `versions` that no other document places. @param {string} id @param {Map<string, Record<string, any>>[]} versions the
   * document with its blocks, once for each version @param {string} [except] documents with this status don't count */
  const ownBlocks = async (id, versions, except = '') => {
    const inside = versions.flatMap((documents) => [...documents.values()]);
    const held = [...new Set(inside.map((document) => document['@id']))];
    if (held.every((each) => each === id)) return new Set();
    const ids = JSON.stringify(held);
    const others = await all(
      `SELECT data, published FROM rows WHERE status != ? AND id NOT IN (SELECT value FROM json_each(?)) AND EXISTS (
        SELECT 1 FROM json_each(?) WHERE instr(data, '::block{#' || value || '}') OR instr(published, '::block{#' || value || '}')
      )`,
      except,
      ids,
      ids,
    );
    const outside = others.flatMap((row) => [row.data, row.published].filter(Boolean).map((text) => JSON.parse(text)));
    const own = ownBlocksOf(id, placesOf([...inside, ...outside]));
    return new Set(held.filter((each) => own.has(each)));
  };

  const archiveRows = (ids) => [
    statement(
      "UPDATE rows SET status = 'Archived', url = NULL, data = json_set(data, '$.creativeWorkStatus', 'Archived') WHERE id IN (SELECT value FROM json_each(?))",
      JSON.stringify(ids),
    ),
  ];

  const archiveStatements = async (id) => {
    const data = await dataOf(id);
    if (!data) return [];
    const documents = await withBlocks([[id, data]]);
    const own = await ownBlocks(id, [documents], 'Archived');
    return archiveRows([id, ...own]);
  };

  /** The blocks in `before`, a document's blocks as they were, that aren't in `kept` and that no other document places. */
  const leftOut = async (id, before, kept) => {
    const gone = [...before.keys()].filter((each) => !kept.has(each));
    if (!gone.length) return [];
    const own = await ownBlocks(id, [before], 'Archived');
    return gone.filter((each) => own.has(each));
  };

  /** The blocks that the document in `row` has before `changes`, and that neither they nor its live version place. */
  const leftOutBy = async (row, changes) => {
    const saved = new Map(changes.map(({ document }) => [document['@id'], document]));
    const before = JSON.parse(row.data);
    const placed = blockIdsOf(saved.get(row.id));
    if (blockIdsOf(before).every((id) => placed.includes(id))) return [];
    const live = row.published ? await withBlocks([[row.id, JSON.parse(row.published)]], 'published') : [];
    return leftOut(row.id, await withBlocks([[row.id, before]]), new Map([...live, ...(await withBlocks(saved))]));
  };

  /** The blocks in `ids` that another document than `id` places, also an archived one, itself or in a block on it. */
  const blocksOfOthers = async (id, ids) => {
    const found = new Map();
    let level = ids;
    while (level.length) {
      const rows = await all(
        `SELECT id, data, published FROM rows WHERE id != ? AND EXISTS (
          SELECT 1 FROM json_each(?) WHERE instr(data, '::block{#' || value || '}') OR instr(published, '::block{#' || value || '}')
        )`,
        id,
        JSON.stringify(level),
      );
      const added = rows.filter((row) => !found.has(row.id));
      for (const row of added)
        found.set(
          row.id,
          [row.data, row.published].filter(Boolean).map((text) => JSON.parse(text)),
        );
      level = added.map((row) => row.id).filter((each) => isBlockRow(found.get(each)[0]));
    }
    const places = placesOf([...found.values()].flat());
    const owners = [...found].filter(([, [document]]) => !isBlockRow(document)).map(([each]) => each);
    const theirs = withInside(owners, places);
    return new Set(ids.filter((each) => theirs.has(each)));
  };

  /** Brings back the archived blocks that `document` places and `before`, the same document as it was, didn't, and that no other document
   * has. They are on the site again once it's published. @param {Map<string, Record<string, any>>} [changed] the documents that change with it */
  const bringBack = async (document, before = {}, changed) => {
    const id = document['@id'];
    const placed = blockIdsOf(before);
    if (blockIdsOf(document).every((each) => placed.includes(each))) return [];
    const blocks = await withBlocks([[id, document]], 'data', changed);
    const rows = await all(
      "SELECT id FROM rows WHERE status = 'Archived' AND id IN (SELECT value FROM json_each(?))",
      JSON.stringify([...blocks.keys()].filter((each) => each !== id)),
    );
    if (!rows.length) return [];
    const archived = rows.map((row) => row.id);
    const ofOthers = await blocksOfOthers(id, archived);
    return [
      statement(
        "UPDATE rows SET status = 'Draft', published = NULL, data = json_set(data, '$.creativeWorkStatus', 'Draft') WHERE id IN (SELECT value FROM json_each(?))",
        JSON.stringify(archived.filter((each) => !ofOthers.has(each))),
      ),
    ];
  };

  /** Brings back an archived document with its blocks. A block that another document places stays there, and this one gets a copy. */
  const restoreStatements = async (row, savedBy) => {
    const status = row.published ? 'Published' : 'Draft';
    const columns = row.published ? ['data', 'published'] : ['data'];
    const [seen, ...versions] = await Promise.all([
      withBlocks([[row.id, JSON.parse(row.data)]], 'COALESCE(published, data)'),
      ...columns.map((column) => withBlocks([[row.id, JSON.parse(row[column])]], column)),
    ]);
    const own = await ownBlocks(row.id, versions);
    const made = new Map();
    const newId = (key) => made.get(key) ?? made.set(key, randomUUID().slice(0, 8)).get(key);
    const [saved, ...live] = versions;
    const ofOthers = [...seen].filter(([id]) => id !== row.id && !own.has(id));
    const [data, published = new Map()] = [new Map([...saved, ...ofOthers]), ...live].map(
      (documents) =>
        new Map(
          withOwnBlocks([...documents.values()], { own, rowOf: (id) => documents.get(id), newId }).map((document) => [
            document['@id'],
            document,
          ]),
        ),
    );
    const modified = now();
    const copies = new Set(made.values());
    return [...new Set([...data.keys(), ...published.keys()])].flatMap((id) => {
      const live = published.get(id);
      if (copies.has(id)) {
        const copy = { ...(data.get(id) ?? live), creativeWorkStatus: status, dateModified: modified };
        const liveText = live ? JSON.stringify({ ...live, dateModified: modified }) : null;
        return [
          statement(
            'INSERT INTO rows (id, type, status, date_modified, data, published) VALUES (?, ?, ?, ?, ?, ?)',
            ...[id, copy['@type'], status, modified, JSON.stringify(copy), liveText],
          ),
          revisionOf(id, modified, copy, savedBy),
        ];
      }
      const liveText = live ? JSON.stringify(live) : null;
      if (!data.has(id)) return [statement('UPDATE rows SET published = ? WHERE id = ?', liveText, id)];
      return [
        statement(
          "UPDATE rows SET status = ?, url = json_extract(COALESCE(published, data), '$.url'), data = ?, published = COALESCE(?, published) WHERE id = ?",
          ...[status, JSON.stringify({ ...data.get(id), creativeWorkStatus: status }), liveText, id],
        ),
      ];
    });
  };

  /**
   * The pages in `ids` that are live take their addresses from the other pages, and stop their own redirects. A draft of such a page
   * with a new address keeps the one it has now.
   */
  const takeAddresses = (ids, stamp) => {
    const list = JSON.stringify(ids);
    const live = "id IN (SELECT value FROM json_each(?)) AND status = 'Published'";
    const taken = `SELECT url FROM rows WHERE ${live} AND url IS NOT NULL`;
    const lost = (column) =>
      `json_extract(value, '$.url') IN (${taken}) AND (json_extract(value, '$.url') IS NOT own.url OR own.url IS json_extract(own.${column}, '$.url'))`;
    const without = (column) =>
      `${column} = json_set(${column}, '$.dateModified', ?, '$.previousUrls', json((SELECT json_group_array(json(value)) FROM json_each(${column}, '$.previousUrls') WHERE NOT (${lost(column)}))))`;
    const holds = (column) => `EXISTS (SELECT 1 FROM json_each(${column}, '$.previousUrls') WHERE ${lost(column)})`;
    return [
      statement(
        `UPDATE rows AS own SET date_modified = ?, ${without('data')}, ${without('published')} WHERE ${holds('data')} OR ${holds('published')}`,
        ...[stamp, stamp, list, stamp, list, list, list],
      ),
      statement(`DELETE FROM redirects WHERE url IN (${taken})`, list),
      statement(`DELETE FROM redirects WHERE row_id IN (SELECT id FROM rows WHERE ${live})`, list),
    ];
  };

  const holdsPromotion = ({ data }) => isPromotion(JSON.parse(data));

  /** The page visitors are sent to once page `id` is unpublished has to be another live page. */
  const checkRedirect = async ({ id, data }, redirect) => {
    if (holdsPromotion({ data })) throw new Error(`${id} has no address to send visitors from`);
    const row = redirect === id ? undefined : await one('SELECT * FROM rows WHERE id = ?', redirect);
    if (!row || !PAGE_TYPES.has(row.type) || !row.url || !isLive(row))
      throw new Error(`${redirect} is not a live page to send visitors to`);
  };

  /** Sends the addresses of the page in `row`, also those it had before, to the page `redirect`, or nowhere without one. */
  const sendOn = (row, redirect) => [
    statement('UPDATE redirects SET target_id = ? WHERE row_id = ?', redirect ?? null, row.id),
    statement(
      `INSERT OR REPLACE INTO redirects (url, row_id, target_id)
       SELECT json_extract(value, '$.url'), ?, ? FROM json_each(?, '$.previousUrls') UNION ALL SELECT ?, ?, ?`,
      ...[row.id, redirect ?? null, row.published, row.url, row.id, redirect ?? null],
    ),
  ];

  /** `document` with the address it is moved from, when visitors knew the page by it and it isn't live. */
  const withFormerAddress = async (document, row) => {
    const { url } = row && !isLive(row) ? JSON.parse(row.data) : {};
    const old = document.previousUrls ?? [];
    if (!url || url === document.url || old.some((each) => each.url === url)) return document;
    const known = await all('SELECT url FROM redirects WHERE url = ? AND row_id = ?', url, row.id).catch(notSetUp([]));
    if (!known.length) return document;
    return { ...document, previousUrls: [...old, { '@id': randomUUID().slice(0, 8), url }] };
  };

  /** The live page the redirect at `url` leads to, past pages that were unpublished later. */
  const redirectedFrom = async (url) =>
    (
      await all(
        `WITH RECURSIVE hop(id, step) AS (
           SELECT row_id, 0 FROM redirects WHERE url = ?
           UNION SELECT target_id, step + 1 FROM hop JOIN redirects ON row_id = hop.id WHERE target_id IS NOT NULL AND step < 20
         ) SELECT rows.* FROM hop JOIN rows ON rows.id = hop.id ORDER BY step`,
        url,
      ).catch(notSetUp([]))
    ).find(isLive);

  /** The live page at `url`, or else the one that had it before, or that the redirect there leads to. Only a row with an address is read. */
  const liveAt = async (url) => {
    const [own] = await all('SELECT * FROM rows WHERE url = ?', url);
    if (own && isLive(own)) return [own];
    const before = await all(
      `SELECT * FROM rows WHERE url > '' AND +status = 'Published' AND ${heldBefore('published')} ORDER BY +rowid`,
      url,
    );
    return before.length ? before : [await redirectedFrom(url)];
  };

  const conflictsOf = async (changes) => {
    const found = [];
    for (const { document, openedAt } of changes) {
      const row = await one('SELECT date_modified FROM rows WHERE id = ?', document['@id']);
      if (row && row.date_modified !== openedAt) found.push(document['@id']);
    }
    return found;
  };

  const withLiveStatus = (document, row) =>
    document.creativeWorkStatus === 'Published' && !row?.published ? { ...document, creativeWorkStatus: 'Draft' } : document;

  const stampAfter = (row) => (row && now() <= row.date_modified ? new Date(Date.parse(row.date_modified) + 1).toISOString() : now());

  const guarded = (error) => /guard\.ok/.test(error.message);

  const dropTimes = (id, operations) =>
    statement(
      'DELETE FROM tasks WHERE owner = ? AND name IN (SELECT value FROM json_each(?))',
      PAGE_TASKS,
      JSON.stringify(operations.map((operation) => taskName(operation, id))),
    );

  /** Writes what `operation` does and removes its time, together. For a task, `scheduledTime`, nothing happens when its time was moved or removed. */
  const atItsTime = async (operation, id, scheduledTime, statements) => {
    const task = [PAGE_TASKS, taskName(operation, id), scheduledTime];
    const guard = scheduledTime
      ? [statement(`INSERT INTO guard (ok) SELECT CASE WHEN ${TIMED} THEN 1 END`, ...task), statement('DELETE FROM guard')]
      : [];
    try {
      await connection.batch([...guard, ...statements, dropTimes(id, [operation])]);
      return true;
    } catch (error) {
      if (scheduledTime && !(await one(`SELECT 1 WHERE ${TIMED}`, ...task))) return false;
      throw error;
    }
  };

  /** Fails the batch when one of these documents goes live with a page that has a time to be published. */
  const notTimed = (ids) =>
    statement(
      `INSERT INTO guard (ok) SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM tasks WHERE owner = ?1) OR NOT EXISTS (
         WITH RECURSIVE above(id) AS (
           SELECT value FROM json_each(?2)
           UNION SELECT rows.id FROM above LEFT JOIN rows AS used ON used.id = above.id
             JOIN rows ON instr(rows.data, '::block{#' || above.id || '}')
               OR (used.type IN (SELECT value FROM json_each(?3)) AND instr(rows.data, '"@id":"' || above.id || '"'))
               OR (used.type IN (SELECT value FROM json_each(?4)) AND instr(rows.data, '/media/') AND instr(rows.data, '-' || above.id || '.'))
         ) SELECT 1 FROM above JOIN tasks ON owner = ?1 AND json_extract(data, '$.operation') = 'publish' AND json_extract(data, '$.id') = above.id
       ) THEN 1 END`,
      PAGE_TASKS,
      JSON.stringify(ids),
      JSON.stringify([...BLOCK_TYPES, ...MEDIA_TYPES]),
      JSON.stringify(MEDIA_TYPES),
    );

  const revisionOf = (id, modified, data, savedBy) =>
    statement(
      'INSERT INTO revisions (id, row_id, saved_at, saved_by, data) VALUES (?, ?, ?, ?, ?)',
      randomUUID(),
      id,
      modified,
      savedBy ?? null,
      JSON.stringify(data),
    );

  const revisionFrom = (row) => ({
    id: row.id,
    savedAt: row.saved_at,
    savedBy: row.saved_by,
    data: JSON.parse(row.data),
  });

  const pruned = (id, kept, byApp, set) =>
    statement(
      `DELETE FROM revisions WHERE row_id = ? AND ${BY_AN_APP} AND id NOT IN (
        SELECT id FROM revisions WHERE row_id = ? AND ${BY_AN_APP} ORDER BY saved_at DESC LIMIT ?
      ) AND id NOT IN (
        SELECT id FROM revisions WHERE row_id = ? AND saved_at < ? ORDER BY saved_at DESC LIMIT 1
      )`,
      ...[id, Number(byApp), id, Number(byApp), kept],
      ...[id, set?.startTime ? new Date(set.startTime).toISOString() : null],
    );

  const recorded = (reader, operation, id, stamp) =>
    statement(
      `INSERT INTO publications (id, row_id, operation, start_time, agent) SELECT ?, id, ?, ?, ? FROM rows WHERE id = ? AND (
         url IS NOT NULL OR (type = 'WebPageElement' AND json_extract(data, '$.componentType') IN (SELECT value FROM json_each(?)))
       )`,
      randomUUID(),
      operation,
      stamp,
      reader.id ?? null,
      id,
      JSON.stringify(PROMOTION_COMPONENTS),
    );

  const publishStatements = (ids, stamp) =>
    ids.map((each) =>
      statement(
        "UPDATE rows SET published = json_replace(data, '$.creativeWorkStatus', 'Published'), data = json_replace(data, '$.creativeWorkStatus', 'Published'), url = json_extract(data, '$.url'), status = 'Published', date_published = COALESCE(json_extract(data, '$.datePublished'), (SELECT MIN(start_time) FROM publications WHERE row_id = rows.id AND operation = 'publish'), CASE WHEN date_published <= ? THEN date_published END, ?) WHERE id = ?",
        stamp,
        stamp,
        each,
      ),
    );

  /** The blocks that the live version of each document has and `kept`, the blocks published now, doesn't. */
  const leftOutLive = async (documents, kept) => {
    const rows = await all(
      'SELECT id, published FROM rows WHERE published IS NOT NULL AND id IN (SELECT value FROM json_each(?))',
      JSON.stringify(documents),
    );
    const left = rows.map(async ({ id, published }) => leftOut(id, await withBlocks([[id, JSON.parse(published)]], 'published'), kept));
    return (await Promise.all(left)).flat();
  };

  /** Fails the batch when one of these documents was saved after it was read. @param {[string, string][]} read each id with its `dateModified` */
  const unchanged = (read) => [
    statement(
      `INSERT INTO guard (ok) SELECT CASE WHEN NOT EXISTS (
         SELECT 1 FROM json_each(?) AS read LEFT JOIN rows ON rows.id = json_extract(read.value, '$[0]')
         WHERE json_extract(rows.data, '$.dateModified') IS NOT json_extract(read.value, '$[1]')
       ) THEN 1 END`,
      JSON.stringify(read),
    ),
    statement('DELETE FROM guard'),
  ];

  const publishedOf = async (ids) => {
    const rows = await all('SELECT id, published FROM rows WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(ids));
    const found = new Map(rows.map((row) => [row.id, JSON.parse(row.published)]));
    return ids.map((each) => found.get(each));
  };

  const openSetHolding = async (id) =>
    (await all("SELECT data FROM rows WHERE type = 'UpdateAction' AND status != 'Archived'"))
      .map((row) => JSON.parse(row.data))
      .find((set) => set.actionStatus === 'ActiveActionStatus' && set.object?.some((member) => member['@id'] === id));

  const membersOf = (set) => (set.object ?? []).map((member) => member['@id']);

  const openSet = async (id) => {
    const row = await one("SELECT * FROM rows WHERE id = ? AND type = 'UpdateAction'", id);
    if (!row || JSON.parse(row.data).actionStatus !== 'ActiveActionStatus') throw new Error(`${id} is not an open change set`);
    return row;
  };

  /** Runs `change` again when a save changed what it had read. */
  const twice =
    (change) =>
    (...asked) =>
      change(...asked).catch((error) => {
        if (!guarded(error)) throw error;
        return change(...asked);
      });

  async function publishSet(reader, row) {
    const set = await openSet(row.id).then((open) => JSON.parse(open.data));
    const members = await Promise.all(
      membersOf(set).map(async (member) => {
        const found = await one('SELECT data, status FROM rows WHERE id = ?', member);
        if (!found) throw new Error(`${member} is in the change set ${row.id} but does not exist`);
        return found.status === 'Archived' ? [] : [[member, JSON.parse(found.data)]];
      }),
    ).then((found) => found.flat());
    const pages = members.filter(([, document]) => !isBlockRow(document));
    const removed = new Set(
      await leftOutLive(
        pages.map(([id]) => id),
        await withBlocks(pages),
      ),
    );
    const published = members.filter(([id]) => !removed.has(id));
    const { ids, read } = await idsToPublish(published);
    const stamp = now();
    const completed = { ...set, actionStatus: 'CompletedActionStatus', endTime: stamp, dateModified: stampAfter(row) };
    await connection.batch([
      ...unchanged(read),
      ...publishStatements(ids, stamp),
      ...published.map(([id]) => recorded(reader, 'publish', id, stamp)),
      ...archiveRows([
        ...removed,
        ...(await leftOutLive(
          published.map(([id]) => id),
          new Set(ids),
        )),
      ]),
      statement('UPDATE rows SET data = ?, date_modified = ? WHERE id = ?', JSON.stringify(completed), completed.dateModified, row.id),
      revisionOf(row.id, completed.dateModified, completed, reader.id),
      ...takeAddresses(ids, stamp),
    ]);
    return publishedOf(ids);
  }

  async function discardSet(reader, row) {
    const set = JSON.parse(row.data);
    const started = Date.parse(set.startTime);
    const statements = [];
    const restored = new Map();
    const wereBefore = new Map();
    for (const member of membersOf(set)) {
      const current = await one('SELECT * FROM rows WHERE id = ?', member);
      if (!current) continue;
      const before = (await all('SELECT data, saved_at FROM revisions WHERE row_id = ? ORDER BY saved_at DESC', member)).find(
        (revision) => Date.parse(revision.saved_at) < started,
      );
      if (!before) {
        statements.push(...(await archiveStatements(member)));
        continue;
      }
      const modified = stampAfter(current);
      const archived = current.status === 'Archived';
      const data = {
        ...withLiveStatus(JSON.parse(before.data), current),
        ...(archived && { creativeWorkStatus: 'Archived' }),
        dateModified: modified,
      };
      statements.push(
        statement(
          'UPDATE rows SET type = ?, url = ?, status = ?, date_published = CASE WHEN published IS NULL THEN ? ELSE date_published END, date_modified = ?, data = ? WHERE id = ?',
          data['@type'],
          archived ? null : current.published ? current.url : (data.url ?? null),
          isLive(current) ? current.status : (data.creativeWorkStatus ?? current.status),
          data.datePublished ?? null,
          modified,
          JSON.stringify(data),
          member,
        ),
        revisionOf(member, modified, data, reader.id),
      );
      restored.set(member, data);
      if (!archived) wereBefore.set(member, JSON.parse(current.data));
    }
    const broughtBack = [];
    for (const [member, before] of wereBefore) broughtBack.push(...(await bringBack(restored.get(member), before, restored)));
    await connection.batch([...statements, ...broughtBack, ...(await archiveStatements(row.id))]);
  }

  const timesIn = (rows) => {
    const pages = new Map();
    for (const row of rows) {
      const { operation, id, redirect } = JSON.parse(row.data);
      pages.set(id, { ...(pages.get(id) ?? { id }), [`${operation}Time`]: row.scheduled_time, ...(redirect ? { redirect } : {}) });
    }
    return [...pages.values()];
  };

  const timesOf = async (id) =>
    timesIn(
      await all(
        'SELECT scheduled_time, data FROM tasks WHERE owner = ? AND name IN (?, ?)',
        PAGE_TASKS,
        ...OPERATIONS.map((operation) => taskName(operation, id)),
      ),
    )[0];

  async function publish(reader, id, { scheduledTime } = {}) {
    const row = await one('SELECT * FROM rows WHERE id = ?', id);
    if (row?.type === 'UpdateAction') return publishSet(reader, row);
    const document = JSON.parse(row.data);
    const { ids, read } = await idsToPublish([[id, document]]);
    const stamp = now();
    const done = await atItsTime('publish', id, scheduledTime, [
      ...unchanged(read),
      ...publishStatements(ids, stamp),
      recorded(reader, 'publish', id, stamp),
      ...archiveRows(await leftOutLive([id], new Set(ids))),
      ...takeAddresses(ids, stamp),
    ]);
    return done ? publishedOf(ids) : [];
  }

  async function unpublish(reader, id, { scheduledTime, redirect } = {}) {
    const row = await one('SELECT * FROM rows WHERE id = ?', id);
    const promotion = !!row && holdsPromotion(row);
    if (row?.status !== 'Published' || !row.published || !(row.url || promotion))
      throw new Error(`${id} is not a published page or promotion`);
    if (scheduledTime && (await timesOf(id))?.publishTime < scheduledTime) throw new Error(`${id} is published before it is unpublished`);
    if (redirect && !scheduledTime) await checkRedirect(row, redirect);
    const versions = await Promise.all(['published', 'data'].map((column) => withBlocks([[id, JSON.parse(row[column])]], column)));
    const own = new Set(versions.flatMap((found) => [...found.keys()]));
    const ownIds = JSON.stringify([...own]);
    const elsewhere = `SELECT id, published FROM rows WHERE status = 'Published' AND published IS NOT NULL
      AND id NOT IN (SELECT value FROM json_each(?))
      AND EXISTS (SELECT 1 FROM json_each(?) AS own WHERE instr(rows.published, '::block{#' || own.value || '}')) ORDER BY id`;
    const others = await all(elsewhere, ownIds, ownIds);
    const placed = await withBlocks(
      others.map((other) => [other.id, JSON.parse(other.published)]),
      'published',
    );
    const left = [...own].filter((each) => !placed.has(each));
    const ids = JSON.stringify(left);
    const versionsRead = (documents) => JSON.stringify(documents.map(([each, document]) => [each, document.dateModified ?? null]));
    const modified = stampAfter(row);
    const done = await atItsTime('unpublish', id, scheduledTime, [
      statement(
        `INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (
           SELECT 1 FROM rows WHERE id = ? AND status = 'Published' AND date_modified = ?
         ) AND ${['published', 'data']
           .map(
             (column) => `NOT EXISTS (SELECT 1 FROM json_each(?) AS read LEFT JOIN rows ON rows.id = json_extract(read.value, '$[0]')
               WHERE json_extract(rows.${column}, '$.dateModified') IS NOT json_extract(read.value, '$[1]'))`,
           )
           .join(' AND ')}
         AND (SELECT json_group_array(json_array(id, json_extract(published, '$.dateModified'))) FROM (${elsewhere})) = ? THEN 1 END`,
        id,
        row.date_modified,
        ...versions.map((found) => versionsRead([...found])),
        ownIds,
        ownIds,
        versionsRead(others.map((other) => [other.id, JSON.parse(other.published)])),
      ),
      statement('DELETE FROM guard'),
      recorded(reader, 'unpublish', id, now()),
      statement(
        `INSERT INTO revisions (id, row_id, saved_at, data)
         SELECT lower(hex(randomblob(16))), id, json_extract(published, '$.dateModified'), published FROM rows
         WHERE id IN (SELECT value FROM json_each(?)) AND published IS NOT NULL AND NOT EXISTS (
           SELECT 1 FROM revisions WHERE row_id = rows.id AND saved_at = json_extract(rows.published, '$.dateModified')
         )`,
        ids,
      ),
      statement(
        `UPDATE rows SET published = NULL, status = 'Draft', date_published = json_extract(data, '$.datePublished'),
           data = json_set(data, '$.creativeWorkStatus', 'Draft') WHERE id IN (SELECT value FROM json_each(?)) AND status = 'Published'`,
        ids,
      ),
      statement(
        `UPDATE rows SET date_modified = ?, data = json_set(data, '$.dateModified', ?),
           url = (SELECT json_extract(rows.data, '$.url') WHERE NOT EXISTS (
             SELECT 1 FROM rows AS other WHERE other.id != rows.id AND other.url = json_extract(rows.data, '$.url')
           )) WHERE id = ?`,
        modified,
        modified,
        id,
      ),
      statement(
        'INSERT INTO revisions (id, row_id, saved_at, saved_by, data) SELECT ?, id, date_modified, ?, data FROM rows WHERE id = ?',
        randomUUID(),
        reader.id ?? null,
        id,
      ),
      ...archiveRows(await leftOut(id, ...versions)),
      ...(promotion ? [] : sendOn(row, redirect)),
    ]);
    return done ? Promise.all(left.map(dataOf)) : [];
  }

  return {
    async setup() {
      const tables = [
        `CREATE TABLE IF NOT EXISTS rows (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          url TEXT UNIQUE,
          status TEXT NOT NULL DEFAULT 'Draft',
          date_published TEXT,
          date_modified TEXT NOT NULL,
          data TEXT NOT NULL,
          published TEXT
        )`,
        'CREATE INDEX IF NOT EXISTS rows_type ON rows (type)',
        'CREATE INDEX IF NOT EXISTS rows_status ON rows (status)',
        'CREATE INDEX IF NOT EXISTS rows_date_published ON rows (date_published)',
        `CREATE TABLE IF NOT EXISTS revisions (
          id TEXT PRIMARY KEY,
          row_id TEXT NOT NULL,
          saved_at TEXT NOT NULL,
          saved_by TEXT,
          data TEXT NOT NULL
        )`,
        'CREATE INDEX IF NOT EXISTS revisions_row ON revisions (row_id, saved_at)',
        `CREATE TABLE IF NOT EXISTS publications (
          id TEXT PRIMARY KEY,
          row_id TEXT NOT NULL,
          operation TEXT NOT NULL,
          start_time TEXT NOT NULL,
          agent TEXT
        )`,
        'CREATE INDEX IF NOT EXISTS publications_row ON publications (row_id, start_time)',
        `CREATE TABLE IF NOT EXISTS redirects (
          url TEXT PRIMARY KEY,
          row_id TEXT NOT NULL,
          target_id TEXT
        )`,
        'CREATE INDEX IF NOT EXISTS redirects_row ON redirects (row_id)',
        'CREATE INDEX IF NOT EXISTS redirects_target ON redirects (target_id)',
        'CREATE TABLE IF NOT EXISTS guard (ok INTEGER NOT NULL)',
        'CREATE TABLE IF NOT EXISTS purges (tag TEXT PRIMARY KEY, kept TEXT NOT NULL)',
        `CREATE TABLE IF NOT EXISTS tasks (
          owner TEXT NOT NULL,
          name TEXT NOT NULL,
          scheduled_time TEXT NOT NULL,
          data TEXT NOT NULL,
          started_at TEXT,
          PRIMARY KEY (owner, name)
        )`,
        'CREATE INDEX IF NOT EXISTS tasks_owner_time ON tasks (owner, scheduled_time)',
        ...LIVE_CHANGES.map(
          ([name, when]) => `CREATE TRIGGER IF NOT EXISTS ${name} ${when}
          BEGIN
            DELETE FROM tasks WHERE owner = '${BUILD_TASKS}';
            INSERT INTO tasks (owner, name, scheduled_time, data)
              VALUES ('${BUILD_TASKS}', 'build', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), json_object('id', lower(hex(randomblob(16)))));
          END`,
        ),
        `CREATE TABLE IF NOT EXISTS unfinished_tasks (
          owner TEXT NOT NULL,
          name TEXT NOT NULL,
          start_time TEXT NOT NULL,
          retry_from TEXT NOT NULL,
          hidden INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (owner, name)
        )`,
        `CREATE TABLE IF NOT EXISTS failures (
          app TEXT NOT NULL,
          contract TEXT NOT NULL,
          operation TEXT NOT NULL,
          host TEXT NOT NULL,
          result TEXT NOT NULL,
          start_time TEXT NOT NULL,
          PRIMARY KEY (app, contract, operation, host, result)
        )`,
      ].map((sql) => statement(sql));
      const fixed = FIXED_ROWS.map(([id, type]) => {
        const modified = now();
        const data = JSON.stringify({ '@type': type, '@id': id, creativeWorkStatus: 'Published', dateModified: modified });
        return statement(
          "INSERT OR IGNORE INTO rows (id, type, status, date_modified, data, published) VALUES (?, ?, 'Published', ?, ?, ?)",
          id,
          type,
          modified,
          data,
          data,
        );
      });
      const versioned = statement(
        "UPDATE rows SET data = json_set(data, '$.schemaVersion', ?), published = json_set(published, '$.schemaVersion', ?) WHERE id = 'site' AND json_extract(data, '$.schemaVersion') IS NOT ?",
        DATA_MODEL_VERSION,
        DATA_MODEL_VERSION,
        DATA_MODEL_VERSION,
      );
      await connection.batch([...tables, ...fixed, versioned]);
    },

    async get(reader, { id, url }) {
      const found = id
        ? all('SELECT * FROM rows WHERE id = ?', id)
        : reader.kind === 'visitor'
          ? liveAt(url)
          : all(
              `SELECT * FROM rows WHERE url = ? OR (status = 'Archived' AND json_extract(COALESCE(published, data), '$.url') = ?) OR ${heldBefore('data')}
               ORDER BY url IS ? DESC, status = 'Archived'`,
              ...[url, url, url, url],
            );
      const [row] = await found.catch(notSetUp([]));
      return row ? visibleTo(reader, row) : null;
    },

    async list(reader, { type, filter, sort, limit, query } = {}) {
      const visitor = reader.kind === 'visitor';
      const column = visitor ? 'published' : 'data';
      const where = [];
      const args = [];
      if (visitor) {
        where.push(`status = 'Published' AND published IS NOT NULL AND type NOT IN (${[...PRIVATE_TYPES].map(() => '?').join(', ')})`);
        args.push(...PRIVATE_TYPES);
      }
      if (type) {
        where.push('type = ?');
        args.push(type);
      }
      if (query) {
        where.push(`instr(lower(${column}), lower(?)) > 0`);
        args.push(query);
      }
      if (filter?.rules?.length) {
        const rules = filter.rules.map(({ field, comparison, value }) => {
          args.push(`$.${field}`, value);
          return COMPARISONS[comparison](column);
        });
        where.push(`(${rules.join(filter.match === 'any' ? ' OR ' : ' AND ')})`);
      }
      const direction = sort?.direction === 'asc' ? 'ASC' : 'DESC';
      const value = `json_extract(${column}, ?)`;
      const byPublication = visitor && sort?.field === LAST_PUBLISHED.field;
      const sorted = visitor && sort?.field === 'datePublished' ? `COALESCE(${value}, date_published)` : value;
      const order = byPublication ? 'last_published' : sort?.field ? sorted : 'date_modified';
      if (sort?.field && !byPublication) args.push(`$.${sort.field}`);
      const rows = await all(
        `SELECT *${byPublication ? `, ${LAST_PUBLICATION} AS last_published` : ''} FROM rows ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order} ${direction} ${
          limit ? `LIMIT ${Number(limit)}` : ''
        }`,
        ...args,
      ).catch(notSetUp([]));
      const documents = rows.map((row) => visibleTo(reader, row));
      if (!byPublication) return documents.filter(Boolean);
      return documents.flatMap((document, i) =>
        document ? { ...document, publication: { '@type': 'PublicationEvent', startDate: rows[i].last_published } } : [],
      );
    },

    async held(ids) {
      const rows = await all('SELECT id FROM rows WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(ids)).catch(notSetUp([]));
      return rows.map((row) => row.id);
    },

    async versions(needles) {
      const rows = await all(
        `WITH version AS (
          SELECT 'draft' AS state, data FROM rows
          UNION ALL SELECT CASE status WHEN 'Published' THEN 'live' ELSE 'archived' END, published FROM rows
            WHERE status IN ('Published', 'Archived') AND published IS NOT NULL
          UNION ALL SELECT 'change', data FROM rows WHERE 'publish ' || id IN (SELECT name FROM tasks WHERE owner = ?)
        )
        SELECT state, data FROM version WHERE EXISTS (SELECT 1 FROM json_each(?) WHERE instr(version.data, value))`,
        PAGE_TASKS,
        JSON.stringify(needles),
      );
      return rows.map(({ state, data }) => ({ state, document: JSON.parse(data) }));
    },

    async urls(reader, ids) {
      const heldByPeople =
        " AND (published IS NOT NULL OR IFNULL((SELECT MIN(IFNULL(saved_by GLOB 'app:*', 0)) FROM revisions WHERE row_id = rows.id), 0) = 0)";
      const wanted = ids ? [JSON.stringify(ids)] : [];
      const redirects = all(
        ids
          ? `WITH RECURSIVE led(id) AS (
               SELECT value FROM json_each(?) UNION SELECT row_id FROM led JOIN redirects ON target_id = led.id
             ) SELECT url FROM redirects WHERE row_id IN (SELECT id FROM led)`
          : 'SELECT url FROM redirects WHERE target_id IS NOT NULL',
        ...wanted,
      ).catch(notSetUp([]));
      const rows = await all(
        `SELECT COALESCE(url, json_extract(data, '$.url')) AS url, json_extract(published, '$.url') AS live, json_extract(data, '$.previousUrls') AS previous, json_extract(published, '$.previousUrls') AS past FROM rows
         WHERE type IN ('WebPage', 'BlogPosting')${reader?.kind === 'visitor' ? heldByPeople : ''}${ids ? ' AND id IN (SELECT value FROM json_each(?))' : ''}`,
        ...wanted,
      ).catch(notSetUp([]));
      return [
        ...new Set(
          [
            ...rows.flatMap(({ url, live, previous, past }) => [
              url,
              live,
              ...[previous, past].flatMap((old) => JSON.parse(old ?? '[]').map((each) => each.url)),
            ]),
            ...(await redirects).map(({ url }) => url),
          ].filter(Boolean),
        ),
      ];
    },

    async save(reader, changes, { changeSet } = {}, together = []) {
      const conflicts = await conflictsOf(changes);
      if (conflicts.length) return { conflicts };
      const site = await one("SELECT data FROM rows WHERE id = 'site'");
      const kept = (site && JSON.parse(site.data).revisionsKept) ?? REVISIONS_KEPT;
      const writes = [...together];
      const blocksMoved = [];
      const saved = [];
      const byApp = reader.kind === 'app';
      if (byApp) writes.push(notTimed(changes.map(({ document }) => document['@id'])));
      const savedBy = byApp ? `app:${reader.id}` : reader.id;
      const setRow = changeSet ? await openSet(changeSet) : undefined;
      if (setRow) {
        for (const { document } of changes) {
          const holder = await openSetHolding(document['@id']);
          if (holder && holder['@id'] !== changeSet) throw new Error(`${document['@id']} is already in the change set "${holder.name}"`);
        }
      }
      const joining = changes.flatMap(({ document }) => [
        ...(setRow ? [document['@id']] : []),
        ...(document['@type'] === 'UpdateAction' && document.actionStatus === 'ActiveActionStatus' ? membersOf(document) : []),
      ]);
      for (const id of joining) {
        if (await timesOf(id)) throw new Error(`${id} has a time of its own, so it can't join a change set`);
        writes.push(
          statement(
            'INSERT INTO guard (ok) SELECT CASE WHEN NOT EXISTS (SELECT 1 FROM tasks WHERE owner = ? AND name IN (?, ?)) THEN 1 END',
            PAGE_TASKS,
            ...OPERATIONS.map((operation) => taskName(operation, id)),
          ),
        );
      }
      for (const { document: asked } of changes) {
        const id = asked['@id'];
        const row = await one('SELECT * FROM rows WHERE id = ?', id);
        if (row && holdsPromotion(row) !== isPromotion(asked)) throw new Error(`${id} can't become a promotion or stop being one`);
        const document = await withFormerAddress(withLiveStatus(asked, row), row);
        const modified = stampAfter(row);
        const held = row?.published && (isLive(row) || row.status === 'Archived');
        const status = held ? row.status : (document.creativeWorkStatus ?? row?.status ?? 'Draft');
        if (
          row &&
          JSON.stringify({ ...document, dateModified: undefined }) === JSON.stringify({ ...JSON.parse(row.data), dateModified: undefined })
        ) {
          saved.push(JSON.parse(row.data));
          continue;
        }
        const data = { ...document, dateModified: modified };
        if (row) {
          writes.push(
            statement(
              'INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (SELECT 1 FROM rows WHERE id = ? AND date_modified = ?) THEN 1 END',
              id,
              row.date_modified,
            ),
          );
        }
        writes.push(
          statement(
            `INSERT INTO rows (id, type, url, status, date_published, date_modified, data) VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (id) DO UPDATE SET type = excluded.type, url = excluded.url, status = excluded.status,
               date_published = CASE WHEN rows.published IS NULL THEN excluded.date_published ELSE rows.date_published END,
               date_modified = excluded.date_modified, data = excluded.data`,
            id,
            document['@type'],
            status === 'Archived' ? null : row?.published ? row.url : (document.url ?? null),
            status,
            document.datePublished ?? null,
            modified,
            JSON.stringify(data),
          ),
          revisionOf(id, modified, data, savedBy),
        );
        if (Number.isInteger(kept)) writes.push(pruned(id, kept, byApp, setRow ? JSON.parse(setRow.data) : await openSetHolding(id)));
        if (row) blocksMoved.push(...archiveRows(await leftOutBy(row, changes)));
        if (status !== 'Archived')
          blocksMoved.push(
            ...(await bringBack(
              document,
              row && JSON.parse(row.data),
              new Map(changes.map((change) => [change.document['@id'], change.document])),
            )),
          );
        saved.push(data);
      }
      if (setRow) {
        const set = JSON.parse(setRow.data);
        const members = new Map(
          [...(set.object ?? []), ...saved.map((document) => ({ '@id': document['@id'] }))].map((member) => [member['@id'], member]),
        );
        members.delete(changeSet);
        const modified = stampAfter(setRow);
        const next = { ...set, object: [...members.values()], dateModified: modified };
        writes.push(
          statement(
            'INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (SELECT 1 FROM rows WHERE id = ? AND date_modified = ?) THEN 1 END',
            changeSet,
            setRow.date_modified,
          ),
          statement('UPDATE rows SET data = ?, date_modified = ? WHERE id = ?', JSON.stringify(next), modified, changeSet),
          revisionOf(changeSet, modified, next, savedBy),
        );
        if (Number.isInteger(kept)) writes.push(pruned(changeSet, kept, byApp));
      }
      try {
        await connection.batch([...writes, ...blocksMoved, statement('DELETE FROM guard')]);
      } catch (error) {
        const raced = await conflictsOf(changes);
        if (!raced.length) throw error;
        return { conflicts: raced };
      }
      return { saved };
    },

    publish: twice(publish),
    unpublish: twice(unpublish),

    async archive(reader, id) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (row?.type === 'UpdateAction' && JSON.parse(row.data).actionStatus === 'ActiveActionStatus') return discardSet(reader, row);
      await connection.batch([...(await archiveStatements(id)), dropTimes(id, ['publish', 'unpublish'])]);
    },

    async restore(reader, id) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      const { url } = JSON.parse(row.published ?? row.data);
      if (url && (await one('SELECT id FROM rows WHERE url = ? AND id != ?', url, id)))
        throw new Error(`${id} can't be restored: another page has ${url}`);
      await connection.batch([...(await restoreStatements(row, reader.id)), ...takeAddresses([id], now())]);
    },

    /** `first` gets the document before anything is deleted, and stops the delete when it fails. @param {any} reader @param {string} id @param {(document: Record<string, any>) => Promise<void>} [first] */
    async delete(reader, id, first) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (row.status !== 'Archived') throw new Error(`${id} is not archived`);
      const document = JSON.parse(row.data);
      await first?.(document);
      const own = await ownBlocks(id, [await withBlocks([[id, document]])]);
      await connection.batch([
        statement(
          "INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (SELECT 1 FROM rows WHERE id = ? AND status = 'Archived') THEN 1 END",
          id,
        ),
        statement('DELETE FROM guard'),
        ...[id, ...own].flatMap((each) => [
          statement('DELETE FROM revisions WHERE row_id = ?', each),
          statement('DELETE FROM publications WHERE row_id = ?', each),
          statement('DELETE FROM redirects WHERE row_id = ?', each),
          statement('UPDATE redirects SET target_id = NULL WHERE target_id = ?', each),
          statement('DELETE FROM rows WHERE id = ?', each),
        ]),
      ]);
    },

    async history(reader, id) {
      return (await all('SELECT * FROM revisions WHERE row_id = ? ORDER BY saved_at DESC', id)).map(revisionFrom);
    },

    /**
     * When a document was published and unpublished, newest first, and by whom. `revisionsKept` doesn't limit it.
     * @param {any} reader @param {string} id @returns {Promise<{ id: string, operation: 'publish' | 'unpublish', startTime: string, agent: string | null }[]>}
     */
    async publications(reader, id) {
      return all(
        'SELECT id, operation, start_time AS startTime, agent FROM publications WHERE row_id = ? ORDER BY start_time DESC, rowid DESC',
        id,
      );
    },

    /**
     * Sets when a page is published and unpublished, and saves `changes` with it, or neither. A time left out stays, and `null` removes it.
     * `redirect` is the id of the page visitors are sent to once it's unpublished.
     * @param {any} reader @param {string} id @param {{ publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null }} times
     * @param {{ document: Record<string, any>, openedAt?: string | null }[]} [changes]
     * @returns {Promise<{ conflicts?: string[], id?: string, publishTime?: string | null, unpublishTime?: string | null, redirect?: string | null }>}
     */
    async schedule(reader, id, times, changes = []) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (!row || !(PAGE_TYPES.has(row.type) || holdsPromotion(row)) || row.status === 'Archived')
        throw new Error(`${id} is not a page or promotion that can have a time`);
      const held = (await timesOf(id)) ?? {};
      const next = { ...held };
      for (const field of ['publishTime', 'unpublishTime']) {
        const time = times[field];
        if (time === undefined) continue;
        if (time !== null && !utc(time))
          throw new Error(`${field} needs a date and a time with a Z or an offset, like 2027-01-05T09:00:00Z`);
        next[field] = utc(time) ?? undefined;
      }
      const live = row.status === 'Published' && row.published;
      if (!live && !next.publishTime) {
        if (times.unpublishTime) throw new Error('A page that is not live needs a time to publish before a time to unpublish');
        next.unpublishTime = undefined;
      }
      if (next.publishTime && next.unpublishTime && next.unpublishTime <= next.publishTime)
        throw new Error('The time to unpublish comes after the time to publish');
      if (!next.unpublishTime) next.redirect = undefined;
      if (times.redirect !== undefined) next.redirect = times.redirect ?? undefined;
      if (times.redirect && !next.unpublishTime) throw new Error('A page to send visitors to needs a time to unpublish');
      if (times.redirect) await checkRedirect(row, times.redirect);
      const timed = !!(next.publishTime || next.unpublishTime);
      const holder = timed && (await openSetHolding(id));
      if (holder) throw new Error(`${id} is in the change set "${holder.name}", so it can't have a time of its own`);
      const together = [
        statement(
          `INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (SELECT 1 FROM rows WHERE id = ? AND status = ?) AND NOT EXISTS (
             SELECT 1 FROM rows, json_each(rows.data, '$.object') AS member WHERE rows.type = 'UpdateAction' AND rows.status != 'Archived'
             AND json_extract(rows.data, '$.actionStatus') = 'ActiveActionStatus' AND json_extract(member.value, '$.@id') = ?
           ) THEN 1 END`,
          id,
          row.status,
          timed ? id : null,
        ),
        ...OPERATIONS.map((operation) =>
          statement(
            'INSERT INTO guard (ok) SELECT CASE WHEN (SELECT scheduled_time FROM tasks WHERE owner = ? AND name = ?) IS ? THEN 1 END',
            PAGE_TASKS,
            taskName(operation, id),
            held[`${operation}Time`] ?? null,
          ),
        ),
        statement(
          "INSERT INTO guard (ok) SELECT CASE WHEN (SELECT json_extract(data, '$.redirect') FROM tasks WHERE owner = ? AND name = ?) IS ? THEN 1 END",
          PAGE_TASKS,
          taskName('unpublish', id),
          held.redirect ?? null,
        ),
        ...OPERATIONS.filter((operation) => next[`${operation}Time`] !== held[`${operation}Time`]).map((operation) =>
          next[`${operation}Time`]
            ? statement(
                'INSERT OR REPLACE INTO tasks (owner, name, scheduled_time, data) VALUES (?, ?, ?, ?)',
                PAGE_TASKS,
                taskName(operation, id),
                next[`${operation}Time`],
                JSON.stringify({ operation, id, agent: reader.id }),
              )
            : dropTimes(id, [operation]),
        ),
        statement(
          "UPDATE tasks SET data = json_set(data, '$.redirect', ?) WHERE owner = ? AND name = ?",
          next.redirect ?? null,
          PAGE_TASKS,
          taskName('unpublish', id),
        ),
      ];
      const { conflicts } = await this.save(reader, changes, {}, together).catch((cause) => {
        throw guarded(cause) ? new Error(`${id} was changed while its time was set. Try again`, { cause }) : cause;
      });
      return conflicts
        ? { conflicts }
        : { id, publishTime: next.publishTime ?? null, unpublishTime: next.unpublishTime ?? null, redirect: next.redirect ?? null };
    },

    /** The live pages and posts that page `id` can send its visitors to once it's unpublished, or null for one that isn't in the database. @param {string} id */
    async redirectsFor(id) {
      const rows = await all(
        "SELECT id, type, COALESCE(json_extract(published, '$.headline'), json_extract(published, '$.name'), url) AS name FROM rows WHERE type IN (SELECT value FROM json_each(?)) AND (id = ? OR (status = 'Published' AND published IS NOT NULL AND url IS NOT NULL))",
        JSON.stringify([...PAGE_TYPES]),
        id,
      ).catch(notSetUp([]));
      if (!rows.some((row) => row.id === id)) return null;
      return rows
        .filter((row) => row.id !== id)
        .map((row) => ({ '@type': row.type, '@id': row.id, name: row.name }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },

    async scheduled() {
      return all('SELECT scheduled_time, data FROM tasks WHERE owner = ? ORDER BY scheduled_time', PAGE_TASKS)
        .then(timesIn)
        .catch(notSetUp([]));
    },

    async usage() {
      if (connection.size) {
        await one('SELECT 1');
        return { size: connection.size() ?? null, limit: connection.limit ?? null };
      }
      const { page_count: pages } = await one('PRAGMA page_count');
      const { page_size: pageSize } = await one('PRAGMA page_size');
      return { size: pages * pageSize, limit: connection.limit ?? null };
    },

    close() {
      connection.close?.();
    },
  };
}
