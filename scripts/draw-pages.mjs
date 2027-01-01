import { execFileSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from 'github-slugger';
import { scriptHashes } from '../lib/csp.mjs';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { renamedPreview } from '../lib/previewAddress.mjs';
import { stateOf } from '../lib/status.mjs';
import { binOf } from './bin.mjs';
import { seedSql } from './database-seed.mjs';

const SELF = fileURLToPath(import.meta.url);
const ROWS = "SELECT url FROM rows WHERE status = 'Published' AND type IN ('WebPage', 'BlogPosting')";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const freePort = () =>
  new Promise((done) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => done(port));
    });
  });

/**
 * Starts a server of a site on a free port and waits until it answers.
 * @param {string} site the site's folder @param {string[]} args what Node runs, without the port @param {string} name what an error calls it
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {Promise<{ base: string, log: () => string, stop: () => Promise<void> }>}
 */
export async function startServer(site, args, name, env = process.env) {
  const port = await freePort();
  const child = spawn(process.execPath, [...args, '--port', String(port)], {
    cwd: site,
    env,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const signal = (type) => {
    try {
      process.kill(-child.pid, type);
    } catch {
      child.kill(type);
    }
  };
  const abort = () => process.exit(1);
  const kill = () => signal('SIGKILL');
  const stop = async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const ended = new Promise((done) => child.once('exit', done));
      signal('SIGTERM');
      await Promise.race([ended, wait(5000)]);
    }
    kill();
    process.off('exit', kill).off('SIGINT', abort).off('SIGTERM', abort);
  };
  process.on('exit', kill).on('SIGINT', abort).on('SIGTERM', abort);
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => (output += chunk));
  const base = `http://127.0.0.1:${port}`;
  const until = Date.now() + 90_000;
  while (!(await fetch(base, { redirect: 'manual' }).catch(() => null))) {
    if (child.exitCode !== null || Date.now() > until) {
      await stop();
      throw new Error(`${name} did not start:\n${output}`);
    }
    await wait(250);
  }
  return { base, log: () => output, stop };
}

/**
 * Runs a built site's Worker on a free port, with a local database of its own in a temporary folder.
 * @param {string} site the site's folder @param {string} config the Worker's generated wrangler.json
 * @param {string} [sql] what fills the database (default: the empty tables)
 * @returns {Promise<{ base: string, rows: string[], log: () => string, stop: () => Promise<void> }>} rows: the addresses of the published rows
 */
export async function startWorker(site, config, sql) {
  const state = mkdtempSync(join(tmpdir(), 'morpheme-worker-'));
  const wrangler = binOf('wrangler', 'wrangler', site);
  const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_REGISTRY_PATH: join(state, 'registry') };
  const local = ['--config', config, '--persist-to', state];
  const d1 = (...args) =>
    execFileSync(process.execPath, [wrangler, 'd1', 'execute', 'CONTENT', '--local', ...local, ...args], {
      cwd: site,
      env,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  const clean = () => rmSync(state, { recursive: true, force: true, maxRetries: 5 });
  try {
    d1('--file', sql ?? (await seedSql([], state)));
    const rows = JSON.parse(d1('--json', '--command', ROWS))[0].results.map((row) => row.url);
    const args = [wrangler, 'dev', ...local, '--ip', '127.0.0.1', '--inspector-port', '0'];
    const worker = await startServer(site, args, 'The built Worker', env);
    return { ...worker, rows, stop: () => worker.stop().finally(clean) };
  } catch (error) {
    clean();
    throw error;
  }
}

function publishedFiles(site, folder) {
  const dir = join(site, 'src/content', folder);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const data = readFields(splitFrontmatter(readFileSync(join(dir, file), 'utf8')).yaml);
      const id = file
        .replaceAll('\\', '/')
        .slice(0, -3)
        .split('/')
        .map((part) => slug(part))
        .join('/')
        .replace(/\/index$/, '');
      return stateOf(data) === 'published' ? [{ id, data }] : [];
    });
}

function contentAddresses(site) {
  const standard = JSON.parse(readFileSync(join(site, 'src/data/standard-pages.json'), 'utf8'));
  const elsewhere = [standard.front, standard.blog, standard.notFound];
  const pages = publishedFiles(site, 'pages').map(({ id, data }) => renamedPreview(data.path ?? `/${id}/`));
  return ['/', '/blog/', ...pages.filter((path) => !elsewhere.includes(path)), ...publishedFiles(site, 'blog').map(({ id }) => `/${id}/`)];
}

async function draw(site, out, dist, sql) {
  if (resolve(out) !== resolve(dist)) {
    rmSync(out, { recursive: true, force: true });
    cpSync(dist, out, { recursive: true });
  }
  const { config: settings } = await import('../site/siteConfig.mjs');
  if (settings.storage?.content === 'github' || settings.deploy?.pages === 'html') return console.log('The pages are built: none to draw.');
  const worker = await startWorker(site, resolve(dist, '../dist-server/wrangler.json'), sql);
  const problems = [];
  const drawn = new Map();
  const save = async (address, status = 200, file = address.endsWith('/') ? `${address}index.html` : address) => {
    const response = await fetch(`${worker.base}${address}`, { redirect: 'manual' });
    const body = Buffer.from(await response.arrayBuffer());
    const isPage = file.endsWith('.html');
    if (response.status !== status) problems.push(`${address} answered ${response.status}, not ${status}`);
    else if (isPage && !response.headers.get('content-type')?.startsWith('text/html')) problems.push(`${address} is not a page`);
    else {
      if (isPage) {
        const html = body.toString();
        const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1];
        if (!policy) problems.push(`${address} has no Content-Security-Policy`);
        else if (!scriptHashes(html).every((hash) => policy.includes(hash)))
          problems.push(`${address} has an inline script that its Content-Security-Policy blocks`);
      }
      drawn.set(file, body);
    }
    return body.toString();
  };
  try {
    for (const address of new Set([...contentAddresses(site), ...worker.rows])) await save(address);
    const sitemap = await save('/sitemap-content.xml');
    for (const [, location] of sitemap.matchAll(/<loc>([^<]+\/blog\/tags\/[^<]+)<\/loc>/g))
      await save(decodeURIComponent(new URL(location).pathname));
    await save('/404/', 404, '/404.html');
    await save('/rss.xml');
    await save('/search.json');
    await save('/cookie-list.json');
  } finally {
    if (problems.length) console.error(worker.log());
    await worker.stop();
  }
  if (problems.length) throw new Error(`The built site's Worker answered wrongly:\n${problems.join('\n')}`);
  for (const [file, body] of drawn) {
    mkdirSync(dirname(join(out, file)), { recursive: true });
    writeFileSync(join(out, file), body);
  }
  console.log(`Drew ${drawn.size} addresses into ${out}.`);
}

/** Draws the pages of a build that is not deployed into its own folder. @param {string} site @param {string} dist */
export const drawInto = (site, dist) =>
  execFileSync(process.execPath, [SELF, dist, dist], { cwd: site, stdio: 'pipe', maxBuffer: 64 * 1024 * 1024 });

/** The folder of the built site with every page in it: `dist`, or for a site with a database a copy of it with the pages drawn.
 * The working folder is the site's. */
export async function builtFolder() {
  const { config } = await import('../site/siteConfig.mjs');
  if (config.storage?.content === 'github' || !existsSync('dist-server/wrangler.json')) return 'dist';
  execFileSync(process.execPath, [SELF, '.astro/drawn'], { stdio: 'inherit' });
  return '.astro/drawn';
}

if (process.argv[1] === SELF) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--sql');
  const sql = at >= 0 ? resolve(args.splice(at, 2)[1]) : undefined;
  const [out, dist = 'dist'] = args;
  if (!out) throw new Error('Usage: node draw-pages.mjs <folder to write> [built site, else dist] [--sql <file>]');
  await draw(process.cwd(), out, dist, sql);
}
