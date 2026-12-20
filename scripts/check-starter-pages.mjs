import { execFileSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { openStorage } from '../lib/storage/storage.mjs';

const quoted = (value) => (value === null ? 'NULL' : typeof value === 'number' ? value : `'${String(value).replaceAll("'", "''")}'`);

async function seedSql(directory) {
  const file = join(directory, 'seed.sqlite');
  const storage = openStorage(sqliteConnection(file));
  await storage.setup();
  const gateway = gatewayStorage(storage);
  const writer = { kind: 'account', id: 'check' };
  const page = (id, url, name, status) => ({
    '@type': 'WebPage',
    '@id': id,
    url,
    name,
    text: `Text of ${name}\n\n::block{#b1}`,
    creativeWorkStatus: status,
  });
  await gateway.save(writer, [
    { document: page('live1', '/from-database/', 'Live page', 'Published'), openedAt: null },
    { document: page('draft1', '/draft-in-database/', 'Draft page', 'Draft'), openedAt: null },
  ]);
  await gateway.publish(writer, 'live1');
  storage.close?.();
  const db = new DatabaseSync(file);
  let sql = '';
  for (const { sql: ddl } of db.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'").all())
    sql += `${ddl};\n`;
  for (const { name } of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all())
    for (const row of db.prepare(`SELECT * FROM ${name}`).all())
      sql += `INSERT INTO ${name} (${Object.keys(row).join(',')}) VALUES (${Object.values(row).map(quoted).join(',')});\n`;
  db.close();
  const target = join(directory, 'seed.sql');
  writeFileSync(target, sql);
  return target;
}

const freePort = () =>
  new Promise((resolve) => {
    const server = createServer().listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs the built site's Worker with a local database and checks which address is answered by what: a file page, the editor and the
 * CMS's own routes keep winning, and only a published page of the database is drawn at an address that has no file.
 * @param {string} site the installed starter, built; @param {string} directory a folder for the seed
 */
export async function checkStarterPages(site, directory) {
  const config = join(site, 'dist-server', 'wrangler.json');
  const wrangler = join(site, 'node_modules', '.bin', 'wrangler');
  execFileSync(wrangler, ['d1', 'execute', 'CONTENT', '--local', '--config', config, '--file', await seedSql(directory)], {
    cwd: site,
    stdio: 'ignore',
  });
  const port = await freePort();
  const worker = spawn(wrangler, ['dev', '--config', config, '--port', String(port), '--ip', '127.0.0.1'], { cwd: site, stdio: 'ignore' });
  const get = (path) => fetch(`http://127.0.0.1:${port}${path}`, { redirect: 'manual' }).catch(() => null);
  try {
    for (let tries = 0; tries < 60 && !(await get('/')); tries++) await wait(1000);
    const problems = [];
    const expect = async (path, status, text) => {
      const response = await get(path);
      const body = response ? await response.text() : '';
      if (response?.status !== status || (text && !body.includes(text)))
        problems.push(`${path} answered ${response?.status}${text && !body.includes(text) ? ` without "${text}"` : ''}, not ${status}`);
    };
    await expect('/', 200);
    await expect('/contact/', 200, 'Contact');
    await expect('/editor/', 200);
    await expect('/api/consent', 403);
    await expect('/from-database/', 200, 'Text of Live page');
    await expect('/draft-in-database/', 404, 'Page not found');
    await expect('/nowhere/', 404, 'Page not found');
    const raw = await (await get('/from-database/'))?.text();
    if (raw?.includes('::block')) problems.push('/from-database/ shows a block line as text');
    const css = join(site, 'dist', '_astro');
    const built = readdirSync(css)
      .filter((file) => file.endsWith('.css'))
      .map((file) => readFileSync(join(css, file), 'utf8'))
      .join('');
    if (built.includes(':lang(ae)'))
      problems.push('the built CSS turned :dir(rtl) into :lang(), which a page without a lang attribute never matches');
    if (problems.length) throw new Error(`The built site's Worker answered wrongly:\n${problems.join('\n')}`);
  } finally {
    worker.kill();
  }
}
