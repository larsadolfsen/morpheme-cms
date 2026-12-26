import { randomUUID } from 'node:crypto';
import { BLOCK_LINE } from '../blocks.mjs';

export { BLOCK_LINE };

export const DATA_MODEL_VERSION = '1';

export const FIXED_ROWS = [
  ['site', 'WebSite'],
  ['organization', 'Organization'],
  ['footer', 'WPFooter'],
  ['supportingPane', 'WPSideBar'],
  ['fab', 'WebPageElement'],
  ['notice', 'SpecialAnnouncement'],
];

export const PRIVATE_TYPES = new Set(['SoftwareApplication', 'AgreeAction', 'ReserveAction', 'UpdateAction', 'Message']);
export const PRIVATE_FIELDS = { Person: ['email', 'role', 'identifier'], SoftwareApplication: ['role', 'expires', 'tokenHash'] };
export const PAGE_TYPES = new Set(['WebPage', 'BlogPosting']);
const BLOCK_TYPES = new Set(['ItemList', 'WebPageElement', 'SearchAction']);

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

const notSetUp = (empty) => (error) => {
  if (/no such table: rows\b/.test(error.message)) return empty;
  throw error;
};

/** Sorts scheduled changes, the next one first. @param {{ publishAt: string }} a @param {{ publishAt: string }} b */
export const byPublishAt = (a, b) => a.publishAt.localeCompare(b.publishAt);

const PENDING = 'SELECT 1 FROM revisions WHERE id = ? AND row_id = ? AND publish_at IS NOT NULL';
const WAS_DRAFT = "publish_at IS NULL AND saved_at = json_extract(data, '$.dateModified')";
const REVISIONS_KEPT = 50;
const BLOCK_FIELDS = ['text', 'leading', 'center', 'trailing'];
export const MEDIA_TYPES = ['ImageObject', 'VideoObject', 'AudioObject', 'MediaObject'];

/** Whether a document of this type is saved along with one that places or uses it. @param {string} type */
export const comesAlong = (type) => BLOCK_TYPES.has(type) || MEDIA_TYPES.includes(type);

/** The ids of the blocks a document places, in its own areas, its breakpoints' and its items'. */
export const blockIdsOf = (document) =>
  [
    document,
    ...Object.values(document.breakpoints ?? {}),
    ...(document.itemListElement ?? []).map((element) => element.item ?? {}),
  ].flatMap((each) => BLOCK_FIELDS.flatMap((field) => [...(each[field] ?? '').matchAll(BLOCK_LINE)].map((match) => match[1])));

/** The `@id` of every object in a value, its own included. */
export const idsIn = (value, ids = new Set()) => {
  if (value !== null && typeof value === 'object') {
    if (typeof value['@id'] === 'string') ids.add(value['@id']);
    for (const each of Object.values(value)) idsIn(each, ids);
  }
  return ids;
};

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

  const isLive = (row) => row.status === 'Published' && !!row.published && !(row.date_published > now());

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

  const withBlocks = async (documents, column = 'data') => {
    const found = new Map(documents);
    let level = [...found.values()];
    while (level.length) {
      const ids = [...new Set(level.flatMap(blockIdsOf))].filter((id) => !found.has(id));
      const rows = await all(
        `SELECT id, ${column} AS data FROM rows WHERE id IN (SELECT value FROM json_each(?)) AND ${column} IS NOT NULL`,
        JSON.stringify(ids),
      );
      const read = new Map(rows.map((row) => [row.id, JSON.parse(row.data)]));
      for (const id of ids) found.set(id, read.get(id));
      level = [...read.values()];
    }
    return new Map([...found].filter(([, document]) => document));
  };

  const goesLive = (datePublished, stamp) => (Date.parse(datePublished) > Date.parse(stamp) ? datePublished : stamp);

  const mediaByDate = (media, datePublished, stamp) => {
    const from = goesLive(datePublished, stamp);
    return statement(
      "UPDATE rows SET date_published = ? WHERE id IN (SELECT value FROM json_each(?)) AND date_published > ? AND json_extract(published, '$.datePublished') IS NULL",
      from,
      JSON.stringify(media),
      from,
    );
  };

  const idsToPublish = async (documents) => {
    const found = await withBlocks(documents);
    const ids = new Set(found.keys());
    const media = new Set();
    const unseen = (values) => [...idsIn(values)].filter((id) => !ids.has(id) && !media.has(id));
    let wanted = unseen([...found.values()]);
    while (wanted.length) {
      const rows = await all(
        `SELECT id, COALESCE(published, data) AS data, published IS NULL AS isNew FROM rows WHERE id IN (SELECT value FROM json_each(?)) AND (published IS NULL OR date_published > ?) AND status != 'Archived' AND +type IN (${MEDIA_TYPES.map(() => '?').join(', ')})`,
        JSON.stringify(wanted),
        now(),
        ...MEDIA_TYPES,
      );
      for (const row of rows) {
        media.add(row.id);
        if (row.isNew) ids.add(row.id);
      }
      wanted = unseen(rows.map((row) => JSON.parse(row.data)));
    }
    return { ids: [...ids], media: [...media] };
  };

  const statusStatements = async (id, status) => {
    const data = await dataOf(id);
    if (!data) return [];
    return [...(await withBlocks([[id, data]]))].map(([each, document]) =>
      statement(
        `UPDATE rows SET status = ?, url = ${status === 'Archived' ? 'NULL' : "json_extract(COALESCE(published, data), '$.url')"}, data = ? WHERE id = ?`,
        status,
        JSON.stringify({ ...document, creativeWorkStatus: status }),
        each,
      ),
    );
  };

  const freeAddresses = (ids, stamp) => {
    const list = JSON.stringify(ids);
    const taken =
      "SELECT url FROM rows WHERE id IN (SELECT value FROM json_each(?)) AND status = 'Published' AND date_published <= ? AND url IS NOT NULL";
    const without = (column) =>
      `${column} = json_set(${column}, '$.dateModified', ?, '$.previousUrls', json((SELECT json_group_array(json(value)) FROM json_each(${column}, '$.previousUrls') WHERE json_extract(value, '$.url') NOT IN (${taken}))))`;
    return statement(
      `UPDATE rows SET date_modified = ?, ${without('data')}, ${without('published')} WHERE EXISTS (
        SELECT 1 FROM json_each(data, '$.previousUrls') WHERE json_extract(value, '$.url') IN (${taken})
      )`,
      ...[stamp, stamp, list, stamp, stamp, list, stamp, list, stamp],
    );
  };

  const conflictsOf = async (changes) => {
    const found = [];
    for (const { document, openedAt, revision } of changes) {
      const row = await one('SELECT date_modified FROM rows WHERE id = ?', document['@id']);
      const published = revision && !(await one(PENDING, revision, document['@id']));
      if (published || (row && row.date_modified !== openedAt)) found.push(document['@id']);
    }
    return found;
  };

  const withLiveStatus = (document, row) =>
    document.creativeWorkStatus === 'Published' && !row?.published ? { ...document, creativeWorkStatus: 'Draft' } : document;

  const stampAfter = (row) => (row && now() <= row.date_modified ? new Date(Date.parse(row.date_modified) + 1).toISOString() : now());

  const stillPending = (revision, id) => statement(`INSERT INTO guard (ok) SELECT CASE WHEN EXISTS (${PENDING}) THEN 1 END`, revision, id);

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
    publishAt: row.publish_at,
    data: JSON.parse(row.data),
  });

  const pruned = (id, kept, byApp, set) =>
    statement(
      `DELETE FROM revisions WHERE row_id = ? AND publish_at IS NULL AND ${BY_AN_APP} AND id NOT IN (
        SELECT id FROM revisions WHERE row_id = ? AND publish_at IS NULL AND ${BY_AN_APP} ORDER BY saved_at DESC LIMIT ?
      ) AND id NOT IN (
        SELECT id FROM revisions WHERE row_id = ? AND ${WAS_DRAFT} AND saved_at < ? ORDER BY saved_at DESC LIMIT 1
      )`,
      ...[id, Number(byApp), id, Number(byApp), kept],
      ...[id, set?.startTime ? new Date(set.startTime).toISOString() : null],
    );

  const publishStatements = (ids, stamp, datePublished) => {
    const from = goesLive(datePublished, stamp);
    return ids.map((each) =>
      statement(
        "UPDATE rows SET published = json_replace(data, '$.creativeWorkStatus', 'Published'), data = json_replace(data, '$.creativeWorkStatus', 'Published'), url = json_extract(data, '$.url'), status = 'Published', date_published = COALESCE(json_extract(data, '$.datePublished'), CASE WHEN date_published <= ? THEN date_published END, ?) WHERE id = ?",
        stamp,
        from,
        each,
      ),
    );
  };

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

  async function publishSet(reader, row) {
    const set = await openSet(row.id).then((open) => JSON.parse(open.data));
    const members = await Promise.all(
      membersOf(set).map(async (member) => {
        const found = await one('SELECT data, status FROM rows WHERE id = ?', member);
        if (!found) throw new Error(`${member} is in the change set ${row.id} but does not exist`);
        return found.status === 'Archived' ? [] : [[member, JSON.parse(found.data)]];
      }),
    ).then((found) => found.flat());
    const { ids } = await idsToPublish(members);
    const stamp = now();
    const published = await Promise.all(
      members.map(async ([id, document]) => {
        const own = await idsToPublish([[id, document]]);
        return {
          statements: publishStatements(own.ids, stamp, document.datePublished),
          media: mediaByDate(own.media, document.datePublished, stamp),
        };
      }),
    );
    const completed = { ...set, actionStatus: 'CompletedActionStatus', endTime: stamp, dateModified: stampAfter(row) };
    await connection.batch([
      ...published.flatMap((each) => each.statements),
      ...published.map((each) => each.media),
      statement('UPDATE rows SET data = ?, date_modified = ? WHERE id = ?', JSON.stringify(completed), completed.dateModified, row.id),
      revisionOf(row.id, completed.dateModified, completed, reader.id),
      freeAddresses(ids, stamp),
    ]);
    return publishedOf(ids);
  }

  async function discardSet(reader, row) {
    const set = JSON.parse(row.data);
    const started = Date.parse(set.startTime);
    const statements = [];
    for (const member of membersOf(set)) {
      const current = await one('SELECT * FROM rows WHERE id = ?', member);
      if (!current) continue;
      const before = (
        await all(`SELECT data, saved_at FROM revisions WHERE row_id = ? AND ${WAS_DRAFT} ORDER BY saved_at DESC`, member)
      ).find((revision) => Date.parse(revision.saved_at) < started);
      if (!before) {
        statements.push(...(await statusStatements(member, 'Archived')));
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
    }
    await connection.batch([...statements, ...(await statusStatements(row.id, 'Archived'))]);
  }

  async function publish(reader, id, { revision } = {}) {
    const row = await one('SELECT * FROM rows WHERE id = ?', id);
    if (row?.type === 'UpdateAction') return publishSet(reader, row);
    const scheduled = revision
      ? await one('SELECT * FROM revisions WHERE id = ? AND row_id = ? AND publish_at IS NOT NULL', revision, id)
      : undefined;
    const gone = () => new Error(`${revision} is not a scheduled change of ${id}`);
    if (revision && !scheduled) throw gone();
    const document = JSON.parse(scheduled?.data ?? row.data);
    const becomesDraft = scheduled && row.date_modified === document.dateModified;
    if (becomesDraft) document.dateModified = stampAfter(row);
    const { ids, media } = await idsToPublish([[id, document]]);
    const stamp = now();
    const statements = publishStatements(ids, stamp, document.datePublished);
    if (scheduled) {
      const data = JSON.stringify(document);
      statements[0] = statement(
        "UPDATE rows SET published = ?, url = json_extract(?, '$.url'), status = 'Published', date_published = COALESCE(?, CASE WHEN date_published <= ? THEN date_published END, ?) WHERE id = ?",
        data,
        data,
        document.datePublished ?? null,
        stamp,
        stamp,
        id,
      );
      statements.unshift(stillPending(revision, id));
      if (becomesDraft)
        statements.push(
          statement(
            'UPDATE rows SET data = ?, date_modified = ? WHERE id = ? AND date_modified = ?',
            data,
            document.dateModified,
            id,
            row.date_modified,
          ),
          statement(
            "UPDATE revisions SET data = json_set(data, '$.dateModified', ?) WHERE row_id = ? AND publish_at IS NOT NULL AND json_extract(data, '$.dateModified') = ?",
            document.dateModified,
            id,
            row.date_modified,
          ),
        );
      statements.push(
        statement(
          'UPDATE revisions SET publish_at = NULL, saved_at = ?, data = ? WHERE id = ?',
          becomesDraft ? document.dateModified : scheduled.saved_at,
          data,
          revision,
        ),
        statement('DELETE FROM guard'),
      );
    }
    try {
      await connection.batch([...statements, mediaByDate(media, document.datePublished, stamp), freeAddresses(ids, stamp)]);
    } catch (error) {
      throw scheduled && !(await one(PENDING, revision, id)) ? gone() : error;
    }
    return publishedOf(ids);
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
          data TEXT NOT NULL,
          publish_at TEXT
        )`,
        'CREATE INDEX IF NOT EXISTS revisions_row ON revisions (row_id, saved_at)',
        'CREATE INDEX IF NOT EXISTS revisions_publish_at ON revisions (publish_at) WHERE publish_at IS NOT NULL',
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
        : all(
            `SELECT * FROM rows WHERE url = ? OR (status = 'Archived' AND json_extract(COALESCE(published, data), '$.url') = ?) OR EXISTS (
              SELECT 1 FROM json_each(data, '$.previousUrls') WHERE json_extract(value, '$.url') = ?
            ) ORDER BY url IS ? DESC, status = 'Archived'`,
            url,
            url,
            url,
            url,
          );
      const rows = await found.catch(notSetUp([]));
      const row = (reader.kind === 'visitor' && rows.find(isLive)) || rows[0];
      return row ? visibleTo(reader, row) : null;
    },

    async list(reader, { type, filter, sort, limit, query } = {}) {
      const visitor = reader.kind === 'visitor';
      const column = visitor ? 'published' : 'data';
      const where = [];
      const args = [];
      if (visitor) {
        where.push(
          `status = 'Published' AND published IS NOT NULL AND (date_published IS NULL OR date_published <= ?) AND type NOT IN (${[...PRIVATE_TYPES].map(() => '?').join(', ')})`,
        );
        args.push(now(), ...PRIVATE_TYPES);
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
      const sorted = visitor && sort?.field === 'datePublished' ? `COALESCE(${value}, date_published)` : value;
      const order = sort?.field ? sorted : 'date_modified';
      if (sort?.field) args.push(`$.${sort.field}`);
      const rows = await all(
        `SELECT * FROM rows ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order} ${direction} ${
          limit ? `LIMIT ${Number(limit)}` : ''
        }`,
        ...args,
      ).catch(notSetUp([]));
      return rows.map((row) => visibleTo(reader, row)).filter(Boolean);
    },

    async held(ids) {
      const rows = await all('SELECT id FROM rows WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(ids)).catch(notSetUp([]));
      return rows.map((row) => row.id);
    },

    async versions(needles) {
      const rows = await all(
        `WITH version AS (
          SELECT 'draft' AS state, data FROM rows
          UNION ALL SELECT 'live', published FROM rows WHERE status = 'Published' AND published IS NOT NULL
          UNION ALL SELECT 'change', data FROM revisions WHERE publish_at IS NOT NULL
        )
        SELECT state, data FROM version WHERE EXISTS (SELECT 1 FROM json_each(?) WHERE instr(version.data, value))`,
        JSON.stringify(needles),
      );
      return rows.map(({ state, data }) => ({ state, document: JSON.parse(data) }));
    },

    async urls(reader, ids) {
      const heldByPeople =
        " AND (published IS NOT NULL OR IFNULL((SELECT MIN(IFNULL(saved_by GLOB 'app:*', 0)) FROM revisions WHERE row_id = rows.id), 0) = 0)";
      const rows = await all(
        `SELECT COALESCE(url, json_extract(data, '$.url')) AS url, json_extract(published, '$.url') AS live, json_extract(data, '$.previousUrls') AS previous FROM rows
         WHERE type IN ('WebPage', 'BlogPosting')${reader?.kind === 'visitor' ? heldByPeople : ''}${ids ? ' AND id IN (SELECT value FROM json_each(?))' : ''}`,
        ...(ids ? [JSON.stringify(ids)] : []),
      ).catch(notSetUp([]));
      return [
        ...new Set(
          rows.flatMap(({ url, live, previous }) => [url, live, ...JSON.parse(previous ?? '[]').map((old) => old.url)]).filter(Boolean),
        ),
      ];
    },

    async save(reader, changes, { changeSet } = {}) {
      const conflicts = await conflictsOf(changes);
      if (conflicts.length) return { conflicts };
      const site = await one("SELECT data FROM rows WHERE id = 'site'");
      const kept = (site && JSON.parse(site.data).revisionsKept) ?? REVISIONS_KEPT;
      const writes = [];
      const saved = [];
      const byApp = reader.kind === 'app';
      const savedBy = byApp ? `app:${reader.id}` : reader.id;
      const setRow = changeSet ? await openSet(changeSet) : undefined;
      if (setRow) {
        if (changes.some((change) => change.publishAt))
          throw new Error('A change that is scheduled belongs to one document, not to a change set');
        for (const { document } of changes) {
          const holder = await openSetHolding(document['@id']);
          if (holder && holder['@id'] !== changeSet) throw new Error(`${document['@id']} is already in the change set "${holder.name}"`);
        }
      }
      for (const { document: asked, publishAt, revision } of changes) {
        const id = asked['@id'];
        const row = await one('SELECT * FROM rows WHERE id = ?', id);
        const document = withLiveStatus(asked, row);
        if (revision)
          writes.push(
            stillPending(revision, id),
            statement('UPDATE revisions SET publish_at = NULL WHERE id = ? AND row_id = ?', revision, id),
          );
        if (publishAt) {
          if (Number.isNaN(Date.parse(publishAt))) throw new Error(`${id}: publishAt is not a date`);
          if (!row?.published) throw new Error(`${id} has no live version to change from a date: set datePublished instead`);
          const moved = revision && JSON.parse((await one('SELECT data FROM revisions WHERE id = ?', revision)).data);
          const data = { ...document, dateModified: moved?.dateModified ?? row.date_modified };
          writes.push(
            statement(
              'INSERT INTO revisions (id, row_id, saved_at, saved_by, data, publish_at) VALUES (?, ?, ?, ?, ?, ?)',
              randomUUID(),
              id,
              stampAfter(row),
              reader.id ?? null,
              JSON.stringify(data),
              new Date(publishAt).toISOString(),
            ),
          );
          saved.push(data);
          continue;
        }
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
        await connection.batch([...writes, statement('DELETE FROM guard')]);
      } catch (error) {
        const raced = await conflictsOf(changes);
        if (!raced.length) throw error;
        return { conflicts: raced };
      }
      return { saved };
    },

    publish,

    async unpublish(reader, id) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (row?.status !== 'Published' || !row.published || !row.url) throw new Error(`${id} is not a published page`);
      const versions = await Promise.all(['published', 'data'].map((column) => withBlocks([[id, JSON.parse(row[column])]], column)));
      const own = new Set(versions.flatMap((found) => [...found.keys()]));
      const others = await all(
        `SELECT id, published FROM rows WHERE status = 'Published' AND published IS NOT NULL AND id NOT IN (SELECT value FROM json_each(?))
         AND EXISTS (SELECT 1 FROM json_each(?) WHERE instr(rows.published, '::block{#' || value || '}'))`,
        JSON.stringify([...own]),
        JSON.stringify([...own]),
      );
      const placed = await withBlocks(
        others.map((other) => [other.id, JSON.parse(other.published)]),
        'published',
      );
      const left = [...own].filter((each) => !placed.has(each));
      const ids = JSON.stringify(left);
      const modified = stampAfter(row);
      await connection.batch([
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
      ]);
      return Promise.all(left.map(dataOf));
    },

    async publishDue() {
      const due = await all(
        `SELECT revisions.id, revisions.row_id FROM revisions JOIN rows ON rows.id = revisions.row_id
         WHERE revisions.publish_at IS NOT NULL AND revisions.publish_at <= ? AND rows.status != 'Archived' ORDER BY revisions.publish_at`,
        now(),
      );
      const ids = [];
      for (const { id, row_id: rowId } of due) {
        try {
          ids.push(...(await publish(null, rowId, { revision: id })).map((document) => document['@id']));
        } catch (error) {
          if (await one(PENDING, id, rowId)) throw error;
        }
      }
      const stamp = now();
      const started = await all(
        "SELECT id FROM rows WHERE status = 'Published' AND url IS NOT NULL AND date_published <= ? AND date_published > ?",
        stamp,
        new Date(Date.parse(stamp) - 24 * 60 * 60 * 1000).toISOString(),
      );
      if (started.length)
        await connection.batch([
          freeAddresses(
            started.map((row) => row.id),
            stamp,
          ),
        ]);
      return [...new Set(ids)];
    },

    async archive(reader, id) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (row?.type === 'UpdateAction' && JSON.parse(row.data).actionStatus === 'ActiveActionStatus') return discardSet(reader, row);
      await connection.batch(await statusStatements(id, 'Archived'));
    },

    async restore(reader, id) {
      const row = await one('SELECT data, published FROM rows WHERE id = ?', id);
      const { url } = JSON.parse(row.published ?? row.data);
      if (url && (await one('SELECT id FROM rows WHERE url = ? AND id != ?', url, id)))
        throw new Error(`${id} can't be restored: another page has ${url}`);
      await connection.batch([...(await statusStatements(id, row.published ? 'Published' : 'Draft')), freeAddresses([id], now())]);
    },

    async delete(reader, id) {
      const row = await one('SELECT * FROM rows WHERE id = ?', id);
      if (row.status !== 'Archived') throw new Error(`${id} is not archived`);
      await connection.batch(
        [...(await withBlocks([[id, JSON.parse(row.data)]])).keys()].flatMap((each) => [
          statement('DELETE FROM revisions WHERE row_id = ?', each),
          statement('DELETE FROM rows WHERE id = ?', each),
        ]),
      );
    },

    async history(reader, id) {
      return (await all('SELECT * FROM revisions WHERE row_id = ? ORDER BY saved_at DESC', id)).map(revisionFrom);
    },

    async scheduled() {
      const changes = await all(
        `SELECT revisions.* FROM rows JOIN revisions ON rows.id = revisions.row_id
         WHERE revisions.publish_at IS NOT NULL AND rows.status != 'Archived' ORDER BY revisions.publish_at`,
      ).catch(notSetUp([]));
      return changes.map(revisionFrom);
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
