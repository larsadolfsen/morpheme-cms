import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { scriptHashes } from '../lib/csp.mjs';
import { LAST_CHANGE } from '../lib/deploy/cloudflareBuilds.mjs';
import { PAGE_MAX_AGE, PAGES_TAG } from '../lib/storage/cacheTags.mjs';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { openSiteStorage } from '../lib/storage/site.mjs';
import { binOf } from './bin.mjs';
import { seedSql } from './database-seed.mjs';
import { startServer, startWorker } from './draw-pages.mjs';

const documents = [
  { '@type': 'WebSite', '@id': 'site', name: 'Harbor Cafe', inLanguage: 'nb', creativeWorkStatus: 'Published' },
  {
    '@type': 'WebPage',
    '@id': 'live1',
    url: '/from-database/',
    previousUrls: [{ url: '/moved-away/' }],
    name: 'Live page',
    text: 'Text of Live page\n\n::block{#b1}',
    creativeWorkStatus: 'Published',
  },
  {
    '@type': 'ItemList',
    '@id': 'b1',
    componentType: 'FilledCard',
    itemListElement: [{ '@type': 'ListItem', '@id': 'e1', item: { '@type': 'Thing', name: 'Card of Live page' } }],
    creativeWorkStatus: 'Published',
  },
  ...[
    '/50%/',
    '/about.html/',
    '/index.html/',
    '/favicon.svg/',
    '/cafe\u0301/',
    '/no-slash',
    '/rss.xml/x/',
    '/sitemap-0.xml/',
    '/a\u2028b/',
  ].map((url, index) => ({
    '@type': 'WebPage',
    '@id': `unbuilt${index}`,
    url,
    name: "Page that can't be built",
    creativeWorkStatus: 'Published',
  })),
  {
    '@type': 'WebPage',
    '@id': 'draft1',
    url: '/draft-in-database/',
    name: 'Draft page',
    text: 'Text of Draft page',
    creativeWorkStatus: 'Draft',
  },
  {
    '@type': 'BlogPosting',
    '@id': 'post1',
    url: '/post-in-database/',
    name: 'Live post',
    text: 'Text of Live post',
    keywords: ['harbor', '50% off', 'AC/DC', 'main.html'],
    datePublished: '2026-01-01',
    creativeWorkStatus: 'Published',
  },
];

const IMAGE = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

/** The Worker's settings with GitHub answered on this computer: it says that whoever asks may write. @param {string} config @returns {string} */
function withLocalGitHub(config) {
  const settings = JSON.parse(readFileSync(config, 'utf8'));
  const main = 'local-github.mjs';
  writeFileSync(
    join(dirname(config), main),
    `import worker from './${settings.main}';
export * from './${settings.main}';
const ask = globalThis.fetch;
globalThis.fetch = (input, init) =>
  new URL(input.url ?? input).hostname === 'api.github.com'
    ? Promise.resolve(Response.json({ login: 'anna', permissions: { pull: true, push: true } }))
    : ask(input, init);
export default worker;
`,
  );
  const file = join(dirname(config), 'local-github.json');
  writeFileSync(file, JSON.stringify({ ...settings, main }));
  return file;
}

/**
 * What goes wrong when a picture is opened.
 * @param {string} base the site's address @param {string} path @param {string} [folder] the folder on this computer that keeps it
 */
async function pictureProblems(base, path, folder) {
  if (folder && !existsSync(join(folder, path))) return [`the picture ${path} is not in ${folder}`];
  const opened = await fetch(new URL(path, base));
  const type = opened.headers.get('content-type');
  return opened.status === 200 && type?.startsWith('image/') ? [] : [`the picture at ${path} answered ${opened.status} (${type})`];
}

/**
 * What goes wrong when a picture is uploaded to the site's file storage and opened.
 * @param {string} base the site's address @param {string} [folder] the folder on this computer that keeps the site's files
 */
async function uploadProblems(base, folder) {
  const form = new FormData();
  form.append('file', new File([IMAGE], 'harbor.png', { type: 'image/png' }));
  const saved = await fetch(`${base}/api/content/upload`, { method: 'POST', headers: { cookie: 'editor_session=token' }, body: form });
  const { file, error } = await saved.json();
  if (!file) return [`the upload of a picture answered ${saved.status}: ${error}`];
  return pictureProblems(base, file.contentUrl, folder);
}

/** What is wrong with an answer: its status, or a text its body lacks.
 * @param {string} base @param {string} path @param {number} status @param {string} [text] */
async function answerProblems(base, path, status, text = '') {
  const response = await fetch(`${base}${path}`, { redirect: 'manual' }).catch(() => null);
  const lacks = (response ? await response.text() : '').includes(text) ? '' : ` without "${text}"`;
  return response?.status === status && !lacks ? [] : [`${path} answered ${response?.status}${lacks}, not ${status}`];
}

/**
 * Runs the built site's Worker with a local database and checks which address is answered by what: a file page, the editor and the
 * CMS's own routes keep winning, and only a published page of the database is drawn at an address that has no file.
 * @param {string} site the installed starter, built; @param {string} directory a folder for the seed
 */
export async function checkStarterPages(site, directory) {
  const config = withLocalGitHub(join(site, 'dist-server', 'wrangler.json'));
  const worker = await startWorker(site, config, await seedSql(documents, directory));
  const get = (path) => fetch(`${worker.base}${path}`, { redirect: 'manual' }).catch(() => null);
  try {
    const problems = [];
    const expect = async (...wanted) => problems.push(...(await answerProblems(worker.base, ...wanted)));
    await expect('/', 200);
    await expect('/contact/', 200, 'Contact');
    await expect('/editor/', 200);
    await expect('/api/consent', 403);
    await expect('/from-database/', 200, 'Text of Live page');
    await expect('/from-database/', 200, 'Card of Live page');
    await expect('/from-database/', 200, '<title>Live page | Harbor Cafe</title>');
    await expect('/from-database/', 200, '<html lang="nb" ');
    await expect('/moved-away/', 301);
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
    problems.push(...(await uploadProblems(worker.base)));
    if (problems.length) throw new Error(`The built site's Worker answered wrongly:\n${problems.join('\n')}`);
  } finally {
    await worker.stop();
  }
}

/**
 * Builds the starter with `pages: 'html'` and checks that the build writes the pages of the database, that a draft is in none of it,
 * that the Worker only answers for an address without a page, and that a database that can't be read stops the build.
 * @param {string} site the installed starter @param {string} directory a folder for the seed
 */
export async function checkHtmlBuild(site, directory) {
  const settings = join(site, 'src', 'site', 'config.ts');
  writeFileSync(settings, readFileSync(settings, 'utf8').replace("pages: 'cached'", "pages: 'html'"));
  const seed = join(directory, 'html');
  mkdirSync(seed);
  const sql = await seedSql(documents, seed);
  mkdirSync(join(site, '.morpheme'), { recursive: true });
  cpSync(join(seed, 'seed.sqlite'), join(site, '.morpheme', 'site.sqlite'));
  const database = sqliteConnection(join(site, '.morpheme', 'site.sqlite'));
  const [{ id: change }] = await database.run(LAST_CHANGE);
  database.close?.();
  const build = [binOf('astro', 'astro', site), 'build'];
  execFileSync(process.execPath, build, { cwd: site, stdio: 'inherit' });

  const problems = [];
  const dist = join(site, 'dist');
  const built = (path) => (existsSync(join(dist, path)) ? readFileSync(join(dist, path), 'utf8') : '');
  for (const [path, text] of [
    ['index.html', '<html'],
    ['404.html', 'Page not found'],
    ['blog/index.html', '<html'],
    ['from-database/index.html', 'Text of Live page'],
    ['from-database/index.html', 'Card of Live page'],
    ['from-database/index.html', '<title>Live page | Harbor Cafe</title>'],
    ['from-database/index.html', '<style data-critical>'],
    ['blog/tags/harbor/index.html', 'Live post'],
    ['rss.xml', '<rss'],
    ['search.json', '/from-database/'],
    ['cookie-list.json', '['],
    ['sitemap-content.xml', '/from-database/'],
  ])
    if (!built(path).includes(text)) problems.push(`the build's ${path} lacks "${text}"`);
  if (built('sitemap-0.xml').includes('/from-database/')) problems.push('a page of the database is in two sitemaps');
  const listed = built('sitemap-content.xml');
  for (const path of ['50%', 'about.html', 'index.html', 'favicon.svg', 'cafe', 'no-slash', 'rss.xml', 'sitemap-0', 'AC/DC', 'main.html'])
    if (listed.includes(`/${path}`)) problems.push(`the sitemap lists ${path}, which can't be built`);
  for (const path of readdirSync(dist, { recursive: true, encoding: 'utf8' }))
    if (/\.(html|json|xml)$/.test(path) && /Draft page|draft-in-database/.test(built(path)))
      problems.push(`a draft is in the build's ${path}`);

  const server = join(site, 'dist-server');
  const code = readdirSync(server, { recursive: true, encoding: 'utf8' }).filter((path) => /\.m?js$/.test(path));
  if (!code.some((path) => readFileSync(join(server, path), 'utf8').includes(change)))
    problems.push('the Worker does not know which change it was built with');

  const copy = join(site, '.morpheme', 'build.sqlite');
  if (existsSync(copy)) problems.push('the copy of the content is still there after the build');

  const worker = await startWorker(site, join(site, 'dist-server', 'wrangler.json'), sql);
  try {
    const expect = async (...wanted) => problems.push(...(await answerProblems(worker.base, ...wanted)));
    await expect('/from-database/', 200, 'Text of Live page');
    await expect('/moved-away/', 301);
    await expect('/draft-in-database/', 404, 'Page not found');
    await expect('/nowhere/', 404, 'Page not found');
    await expect('/100%25/', 404, 'Page not found');
    const moved = await fetch(`${worker.base}/moved-away/`, { redirect: 'manual' });
    if (moved.headers.get('location') !== '/from-database/') problems.push('/moved-away/ does not lead to the page');
  } finally {
    await worker.stop();
  }

  const env = {
    ...process.env,
    MORPHEME_LIVE_CONTENT: '1',
    CLOUDFLARE_API_BASE_URL: 'http://127.0.0.1:9',
    CLOUDFLARE_ACCOUNT_ID: 'none',
    CLOUDFLARE_API_TOKEN: 'none',
  };
  const refused = spawnSync(process.execPath, build, { cwd: site, env, encoding: 'utf8' });
  if (refused.status === 0 || !`${refused.stdout}${refused.stderr}`.includes("The site's database could not be read"))
    problems.push(`a build without its database ended with ${refused.status}:\n${refused.stdout}${refused.stderr}`);
  if (existsSync(copy)) problems.push('the copy of the content is still there after a build that stopped');
  if (problems.length) throw new Error(`The starter built as HTML is wrong:\n${problems.join('\n')}`);
}

/** What is wrong with the picture that the editor put on the Contact page. @param {string} site @param {string} base the server's address */
async function addedPictureProblems(site, base) {
  const html = await (await fetch(`${base}/contact/`)).text();
  const address = /<img src="([^"]+)" alt="A harbor"/.exec(html)?.[1];
  return address ? pictureProblems(base, address, join(site, 'public')) : ['a picture added in the editor is not on the page'];
}

/**
 * What goes wrong when a person opens the editor of `morpheme dev`, adds a picture to a page of the repository and saves it.
 * @param {string} site @param {string} base the server's address
 */
async function editorProblems(site, base) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    await page.goto(`${base}/editor/#src/content/pages/contact.md`);
    await page.locator('.ProseMirror').first().click({ timeout: 60_000 });
    await page.keyboard.press('Control+End');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Insert block' }).first().click();
    await page.getByText('Select or upload an image.').first().click();
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByRole('button', { name: 'Upload a new image' }).click(),
    ]);
    await chooser.setFiles({ name: 'harbor.png', mimeType: 'image/png', buffer: IMAGE });
    await page.getByLabel('Alt text').first().fill('A harbor');
    await page.getByRole('button', { name: 'Close' }).last().click();
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    for (let left = 30; ; left--) {
      const problems = await addedPictureProblems(site, base);
      if (!problems.length || !left) return problems;
      await wait(1000);
    }
  } catch (error) {
    return [`the editor could not add a picture to a page: ${error.message}`];
  } finally {
    await browser.close();
  }
}

/** What the editor of `morpheme dev` can't save, or lets another website save. @param {string} site @param {string} base the server's address */
async function savingProblems(site, base) {
  const problems = [];
  const ask = async (path, body, headers) => {
    const init = body && { method: 'POST', body: JSON.stringify(body) };
    const response = await fetch(`${base}/api/${path}`, { ...init, headers: { 'sec-fetch-site': 'same-origin', ...headers } });
    return { status: response.status, ...(await response.json()) };
  };
  const path = 'src/content/pages/saved-here.md';
  const content = '---\ntitle: Saved here\nstatus: published\n---\n\nText saved in the editor\n';
  const saved = await ask('content/save', { changes: [{ path, content, oid: null }] });
  if (saved.status !== 200) problems.push(`a new page was not saved: ${JSON.stringify(saved)}`);
  const page = await fetch(`${base}/saved-here/`);
  if (!(await page.text()).includes('Text saved in the editor'))
    problems.push(`a page published in the editor is not on the site (${page.status})`);

  const file = 'src/content/pages/contact.md';
  const text = readFileSync(join(site, file), 'utf8');
  const { paths } = await ask('github/files', { folders: [], paths: [file] });
  const change = { path: file, content: `${text}\nText saved in the file\n`, oid: paths?.[0]?.oid };
  for (const headers of [{ 'sec-fetch-site': 'cross-site' }, { 'sec-fetch-site': '', origin: 'https://other.example' }]) {
    const { status } = await ask('content/save', { changes: [change] }, headers);
    if (status !== 403) problems.push(`another website could save: ${status}`);
  }
  if (readFileSync(join(site, file), 'utf8') !== text) problems.push('another website changed a page');
  const code = await fetch(`${base}/src/site/config.ts`, { headers: { origin: 'http://localhost:3000' } });
  if (code.headers.has('access-control-allow-origin')) problems.push('another website could read the files of the site');
  const kept = await ask('content/save', { changes: [change] });
  if (!readFileSync(join(site, file), 'utf8').includes('Text saved in the file'))
    problems.push(`a page that is a file was not saved in it: ${JSON.stringify(kept)}`);
  return problems;
}

/**
 * Runs `morpheme dev` on the installed starter, with a page in its SQLite file already, and checks that the page and the starter's
 * own pages open, with their icons, and that the editor saves pages and pictures.
 * @param {string} site the installed starter @param {boolean} editor whether it opens the editor too, which needs a browser
 */
export async function checkDevServer(site, editor) {
  const { storage, gateway } = openSiteStorage(site);
  await storage.setup();
  const page = { ...documents[1], '@id': 'local1', url: '/on-this-computer/', creativeWorkStatus: 'Draft' };
  const person = { kind: 'account', permissions: ['pages', 'publish'] };
  for (const { ok, error } of [await gateway.save(person, [{ document: page, base: null }]), await gateway.publish(person, page['@id'])])
    if (!ok) throw new Error(`The page was not put in the SQLite file: ${error.message}`);
  storage.close();
  writeFileSync(join(site, '.dev.vars'), 'SECRET=example\n');
  const args = [join(site, 'node_modules/@morphemecms/cms/bin/morpheme.mjs'), 'dev'];
  const server = await startServer(site, args, 'morpheme dev');
  try {
    const problems = [];
    for (const [path, text] of [
      ['/', ''],
      ['/blog/', ''],
      [page.url, 'Text of Live page'],
    ]) {
      const response = await fetch(`${server.base}${path}`);
      const body = await response.text();
      if (response.status !== 200) problems.push(`${path} answered ${response.status}, not 200`);
      if (!body.includes(text)) problems.push(`${path} lacks "${text}"`);
      if (body.includes('data-icon-missing=')) problems.push(`${path} lacks an icon`);
    }
    for (const path of ['/.morpheme/site.sqlite', '/.dev.vars'].flatMap((file) => [file, `/@fs${site}${file}`])) {
      const response = await fetch(`${server.base}${path}`);
      if (response.status !== 403) problems.push(`${path} answered ${response.status}, not 403`);
    }
    problems.push(...(await savingProblems(site, server.base)));
    problems.push(...(await uploadProblems(server.base, join(site, '.morpheme'))));
    if (editor) problems.push(...(await editorProblems(site, server.base)));
    if (problems.length) throw new Error(`morpheme dev answered wrongly:\n${problems.join('\n')}\n${server.log()}`);
  } finally {
    await server.stop();
  }
}
