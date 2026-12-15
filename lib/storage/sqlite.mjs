import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DATA_MODEL_VERSION = 1;

const FIXED_ROWS = [
  ['site', 'WebSite'],
  ['organization', 'Organization'],
  ['header', 'WPHeader'],
  ['menu', 'SiteNavigationElement'],
  ['mobile-menu', 'SiteNavigationElement'],
  ['footer', 'WPFooter'],
  ['sidebar', 'WPSideBar'],
  ['fab', 'WebPageElement'],
  ['notice', 'SpecialAnnouncement'],
];

const PRIVATE_TYPES = new Set(['SoftwareApplication', 'AgreeAction', 'ReserveAction']);
const PRIVATE_FIELDS = { Person: ['email', 'role', 'identifier'] };

const COMPARISONS = {
  equals: 'json_extract(data, ?) = ?',
  lessThan: 'json_extract(data, ?) < ?',
  greaterThan: 'json_extract(data, ?) > ?',
  contains: 'EXISTS (SELECT 1 FROM json_each(data, ?) WHERE value = ?)',
};

const BLOCK_LINE = /::block\{#([^}]+)\}/g;

/**
 * Opens a content database on a SQLite file and returns the storage interface for it.
 *
 * @param {string} file The path of the file, or `:memory:`.
 */
export function openSqlite(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');

  const one = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const now = () => new Date().toISOString();
  const transaction = (work) => {
    db.exec('BEGIN');
    try {
      const result = work();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  };

  const visibleTo = (reader, row) => {
    if (reader.kind !== 'visitor') return JSON.parse(row.data);
    if (row.status !== 'Published' || !row.published || PRIVATE_TYPES.has(row.type)) return null;
    if (row.date_published && row.date_published > now()) return null;
    const document = JSON.parse(row.published);
    for (const field of PRIVATE_FIELDS[row.type] ?? []) delete document[field];
    return document;
  };

  const blocksOf = (document) => [...(document.text ?? '').matchAll(BLOCK_LINE)].map((match) => match[1]);

  const setStatus = (id, status) => {
    const row = one('SELECT data FROM rows WHERE id = ?', id);
    if (!row) return;
    const data = JSON.parse(row.data);
    data.creativeWorkStatus = status;
    run('UPDATE rows SET status = ?, data = ? WHERE id = ?', status, JSON.stringify(data), id);
    for (const block of blocksOf(data)) setStatus(block, status);
  };

  return {
    setup() {
      transaction(() => {
        db.exec(`
          CREATE TABLE IF NOT EXISTS rows (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            url TEXT UNIQUE,
            status TEXT NOT NULL DEFAULT 'Draft',
            date_published TEXT,
            date_modified TEXT NOT NULL,
            data TEXT NOT NULL,
            published TEXT
          );
          CREATE INDEX IF NOT EXISTS rows_type ON rows (type);
          CREATE INDEX IF NOT EXISTS rows_status ON rows (status);
          CREATE INDEX IF NOT EXISTS rows_date_published ON rows (date_published);
          CREATE TABLE IF NOT EXISTS revisions (
            id TEXT PRIMARY KEY,
            row_id TEXT NOT NULL,
            saved_at TEXT NOT NULL,
            saved_by TEXT,
            data TEXT NOT NULL,
            publish_at TEXT
          );
          CREATE INDEX IF NOT EXISTS revisions_row ON revisions (row_id, saved_at);
        `);
        for (const [id, type] of FIXED_ROWS) {
          const data = JSON.stringify({ '@type': type, '@id': id, creativeWorkStatus: 'Published' });
          run(
            "INSERT OR IGNORE INTO rows (id, type, status, date_modified, data, published) VALUES (?, ?, 'Published', ?, ?, ?)",
            id,
            type,
            now(),
            data,
            data,
          );
        }
        const site = JSON.parse(one("SELECT data FROM rows WHERE id = 'site'").data);
        if (site.dataModelVersion !== DATA_MODEL_VERSION) {
          site.dataModelVersion = DATA_MODEL_VERSION;
          for (const column of ['data', 'published']) {
            run(`UPDATE rows SET ${column} = ? WHERE id = 'site'`, JSON.stringify(site));
          }
        }
      });
    },

    get(reader, { id, url }) {
      const row = id
        ? one('SELECT * FROM rows WHERE id = ?', id)
        : one(
            `SELECT * FROM rows WHERE url = ? OR EXISTS (
              SELECT 1 FROM json_each(data, '$.previousUrls') WHERE json_extract(value, '$.url') = ?
            )`,
            url,
            url,
          );
      return row ? visibleTo(reader, row) : null;
    },

    list(reader, { type, filter, sort, limit, query } = {}) {
      const where = [];
      const args = [];
      if (type) {
        where.push('type = ?');
        args.push(type);
      }
      if (query) {
        where.push('data LIKE ?');
        args.push(`%${query}%`);
      }
      if (filter?.rules?.length) {
        const rules = filter.rules.map(({ field, comparison, value }) => {
          args.push(`$.${field}`, value);
          return COMPARISONS[comparison];
        });
        where.push(`(${rules.join(filter.match === 'any' ? ' OR ' : ' AND ')})`);
      }
      const direction = sort?.direction === 'asc' ? 'ASC' : 'DESC';
      const order = sort?.field ? 'json_extract(data, ?)' : 'date_modified';
      if (sort?.field) args.push(`$.${sort.field}`);
      const rows = all(
        `SELECT * FROM rows ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY ${order} ${direction} ${
          limit ? `LIMIT ${Number(limit)}` : ''
        }`,
        ...args,
      );
      return rows.map((row) => visibleTo(reader, row)).filter(Boolean);
    },

    save(reader, changes) {
      return transaction(() => {
        const conflicts = changes
          .filter(({ document, openedAt }) => {
            const row = one('SELECT date_modified FROM rows WHERE id = ?', document['@id']);
            return row && row.date_modified !== openedAt;
          })
          .map(({ document }) => document['@id']);
        if (conflicts.length) return { conflicts };
        const site = one("SELECT data FROM rows WHERE id = 'site'");
        const kept = site ? JSON.parse(site.data).revisionsKept : undefined;
        const saved = [];
        for (const { document } of changes) {
          const id = document['@id'];
          const row = one('SELECT * FROM rows WHERE id = ?', id);
          const modified = row && now() <= row.date_modified ? new Date(Date.parse(row.date_modified) + 1).toISOString() : now();
          const status = document.creativeWorkStatus ?? row?.status ?? 'Draft';
          if (
            row &&
            JSON.stringify({ ...document, dateModified: undefined }) ===
              JSON.stringify({ ...JSON.parse(row.data), dateModified: undefined })
          ) {
            saved.push(JSON.parse(row.data));
            continue;
          }
          const data = { ...document, dateModified: modified };
          run(
            `INSERT INTO rows (id, type, url, status, date_published, date_modified, data) VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT (id) DO UPDATE SET type = excluded.type, url = excluded.url, status = excluded.status,
               date_published = excluded.date_published, date_modified = excluded.date_modified, data = excluded.data`,
            id,
            document['@type'],
            document.url ?? null,
            status,
            document.datePublished ?? null,
            modified,
            JSON.stringify(data),
          );
          run(
            'INSERT INTO revisions (id, row_id, saved_at, saved_by, data) VALUES (?, ?, ?, ?, ?)',
            randomUUID(),
            id,
            modified,
            reader.id ?? null,
            JSON.stringify(data),
          );
          if (Number.isInteger(kept)) {
            run(
              `DELETE FROM revisions WHERE row_id = ? AND id NOT IN (
                SELECT id FROM revisions WHERE row_id = ? ORDER BY saved_at DESC LIMIT ?
              )`,
              id,
              id,
              kept,
            );
          }
          saved.push(data);
        }
        return { saved };
      });
    },

    publish(reader, id) {
      return transaction(() => {
        const row = one('SELECT * FROM rows WHERE id = ?', id);
        const ids = [id, ...blocksOf(JSON.parse(row.data))];
        for (const each of ids) {
          run(
            `UPDATE rows SET published = data, status = 'Published',
               date_published = COALESCE(date_published, ?) WHERE id = ?`,
            now(),
            each,
          );
        }
        return ids.map((each) => JSON.parse(one('SELECT published FROM rows WHERE id = ?', each).published));
      });
    },

    archive(reader, id) {
      transaction(() => setStatus(id, 'Archived'));
    },

    restore(reader, id) {
      transaction(() => {
        const row = one('SELECT published FROM rows WHERE id = ?', id);
        setStatus(id, row.published ? 'Published' : 'Draft');
      });
    },

    delete(reader, id) {
      transaction(() => {
        const row = one('SELECT * FROM rows WHERE id = ?', id);
        if (row.status !== 'Archived') throw new Error(`${id} is not archived`);
        for (const each of [id, ...blocksOf(JSON.parse(row.data))]) {
          run('DELETE FROM revisions WHERE row_id = ?', each);
          run('DELETE FROM rows WHERE id = ?', each);
        }
      });
    },

    history(reader, id) {
      return all('SELECT * FROM revisions WHERE row_id = ? ORDER BY saved_at DESC', id).map((row) => ({
        id: row.id,
        savedAt: row.saved_at,
        savedBy: row.saved_by,
        publishAt: row.publish_at,
        data: JSON.parse(row.data),
      }));
    },

    usage() {
      const { page_count: pages } = one('PRAGMA page_count');
      const { page_size: pageSize } = one('PRAGMA page_size');
      return { size: pages * pageSize, limit: null };
    },

    close() {
      db.close();
    },
  };
}
