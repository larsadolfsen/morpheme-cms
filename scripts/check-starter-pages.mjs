import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { scriptHashes } from '../lib/csp.mjs';
import { PAGE_MAX_AGE, PAGES_TAG } from '../lib/storage/cacheTags.mjs';
import { seedSql } from './database-seed.mjs';

const documents = [
  { '@type': 'WebSite', '@id': 'site', name: 'Harbor Cafe', inLanguage: 'nb', creativeWorkStatus: 'Published' },
  {
    '@type': 'WebPage',
    '@id': 'live1',
    url: '/from-database/',
    name: 'Live page',
    text: 'Text of Live page\n\n::block{#b1}',
    creativeWorkStatus: 'Published',
  },
  {
    '@type': 'WebPage',
    '@id': 'draft1',
    url: '/draft-in-database/',
    name: 'Draft page',
    text: 'Text of Draft page',
    creativeWorkStatus: 'Draft',
  },
];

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
  execFileSync(wrangler, ['d1', 'execute', 'CONTENT', '--local', '--config', config, '--file', await seedSql(documents, directory)], {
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
    await expect('/from-database/', 200, '<title>Live page | Harbor Cafe</title>');
    await expect('/from-database/', 200, '<html lang="nb" ');
    await expect('/draft-in-database/', 404, 'Page not found');
    await expect('/nowhere/', 404, 'Page not found');
    const live = await get('/from-database/');
    const tags = live?.headers.get('cache-tag')?.split(',') ?? [];
    for (const tag of ['live1', 'site', PAGES_TAG])
      if (!tags.includes(tag)) problems.push(`/from-database/ is not tagged ${tag} for the cache (tags: ${tags})`);
    if (!live?.headers.get('cloudflare-cdn-cache-control')?.includes(`max-age=${PAGE_MAX_AGE}`))
      problems.push('/from-database/ has no Cloudflare-CDN-Cache-Control with the page max-age');
    for (const path of ['/draft-in-database/', '/nowhere/']) {
      const missing = await get(path);
      const control = missing?.headers.get('cloudflare-cdn-cache-control');
      if (missing?.headers.has('cache-tag') || (control && control !== 'no-store'))
        problems.push(`${path} may be cached (${control ?? 'no cache header'}), and only a published page may be`);
    }
    const home = await get('/');
    for (const name of ['strict-transport-security', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'permissions-policy'])
      if (!home?.headers.has(name) || live?.headers.get(name) !== home.headers.get(name))
        problems.push(`/from-database/ does not have the ${name} header that / has`);
    const raw = (await live?.text()) ?? '';
    const policy = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(raw)?.[1] ?? '';
    if (!policy.includes("default-src 'self'") || !scriptHashes(raw).every((hash) => policy.includes(hash)))
      problems.push('/from-database/ has no Content-Security-Policy that allows its own scripts');
    if (raw.includes('::block')) problems.push('/from-database/ shows a block line as text');
    if (!raw.includes('<style data-critical>')) problems.push('/from-database/ has no critical CSS of its own');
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
