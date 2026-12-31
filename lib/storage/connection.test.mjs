import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { sqliteConnection } from './connection.mjs';

const HOLD = `
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(process.argv[1]);
  db.exec('BEGIN EXCLUSIVE');
  console.log('locked');
  setTimeout(() => db.exec('COMMIT'), 300);
`;

test('a site waits while another command uses its SQLite file, instead of losing the save', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'connection-'));
  const file = join(folder, 'site.sqlite');
  const connection = sqliteConnection(file);
  try {
    await connection.run('CREATE TABLE pages (name TEXT)');
    for (const use of [
      () => connection.batch([{ sql: 'INSERT INTO pages VALUES (?)', args: ['Menu'] }]),
      async () => assert.deepEqual({ ...(await connection.run('SELECT name FROM pages'))[0] }, { name: 'Menu' }),
    ]) {
      const other = spawn(process.execPath, ['--no-warnings', '-e', HOLD, file], { stdio: ['ignore', 'pipe', 'inherit'] });
      await once(other.stdout, 'data');
      await use();
      await once(other, 'exit');
    }
  } finally {
    connection.close();
    rmSync(folder, { recursive: true });
  }
});
