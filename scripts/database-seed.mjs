import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { openStorage } from '../lib/storage/storage.mjs';

const quoted = (value) => (value === null ? 'NULL' : typeof value === 'number' ? value : `'${String(value).replaceAll("'", "''")}'`);

/**
 * The SQL that sets up a D1 database (the tables, the fixed rows) and puts these documents in it. Each document is saved, and the
 * ones that are `Published` are published, through the gateway's storage contract, so the rows are what the editor would save.
 * @param {Record<string, any>[]} documents
 * @param {string} directory a folder for the scratch SQLite file and the SQL
 * @returns {Promise<string>} the path of the SQL file
 */
export async function seedSql(documents, directory) {
  const file = join(directory, 'seed.sqlite');
  const storage = openStorage(sqliteConnection(file));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const writer = { kind: 'account', id: 'seed' };
  const opened = await Promise.all(
    documents.map(async (document) => ({
      document,
      openedAt: (await gateway.get(writer, { id: document['@id'] })).value?.dateModified ?? null,
    })),
  );
  const saved = await gateway.save(writer, opened);
  if (!saved.ok) throw new Error(saved.error.message);
  for (const document of documents) if (document.creativeWorkStatus === 'Published') await gateway.publish(writer, document['@id']);
  storage.close?.();
  const db = new DatabaseSync(file);
  let sql = '';
  for (const { sql: ddl } of db.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'").all())
    sql += `${ddl.replace(/^CREATE (TABLE|INDEX|TRIGGER) /, 'CREATE $1 IF NOT EXISTS ')};\n`;
  for (const { name } of db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != 'publications'")
    .all())
    for (const row of db.prepare(`SELECT * FROM ${name}`).all())
      sql += `INSERT OR REPLACE INTO ${name} (${Object.keys(row).join(',')}) VALUES (${Object.values(row).map(quoted).join(',')});\n`;
  db.close();
  const target = join(directory, 'seed.sql');
  writeFileSync(target, sql);
  return target;
}
