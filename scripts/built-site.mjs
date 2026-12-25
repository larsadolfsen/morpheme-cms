import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, posix } from 'node:path';
import { APP_API, THEME_API } from '../lib/contracts.mjs';
import { gatewayStorage } from '../lib/gateway/storage.mjs';
import { githubProvider } from '../lib/storage/githubProvider.mjs';
import { menuList } from '../lib/storage/menuList.mjs';

const ROOT = `${process.cwd()}/`;

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
};

const virtual = {};
let links;
const menuLinks = () => {
  const list = async () =>
    readdirSync(join(ROOT, 'src'), { recursive: true })
      .map((path) => `src/${path}`)
      .filter((path) => /\.(md|json)$/.test(path));
  const read = async (paths) => new Map(paths.map((path) => [path, readFileSync(join(ROOT, path), 'utf8')]));
  return (links ??= menuList(gatewayStorage(githubProvider({ list, read }))).links());
};
export const virtualFile = (path, text) => void (virtual[path] = text);
export const removeVirtualFile = (path) => void delete virtual[path];

export async function serveBuilt(dist) {
  const standard = (() => {
    try {
      const pages = JSON.parse(readFileSync(join(ROOT, 'src/data/standard-pages.json'), 'utf8'));
      return { [pages.front]: '/', [pages.blog]: '/blog/' };
    } catch {
      return {};
    }
  })();
  const server = createServer((req, res) => {
    const asked = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let path = join(dist, standard[asked] ?? asked);
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { server, site: `http://127.0.0.1:${server.address().port}` };
}

const TEXT = /\.(md|mdx|jsonc?|ya?ml|txt|ts|js|mjs|css|astro|svg)$/;
const listed = (path, texts) => ({ path, oid: `blob:${path}`, binary: !(path in texts) && !TEXT.test(path) });
function filesIn(dir, depth, texts) {
  const entries = new Map();
  if (existsSync(join(ROOT, dir)) && statSync(join(ROOT, dir)).isDirectory())
    for (const d of readdirSync(join(ROOT, dir), { withFileTypes: true })) entries.set(d.name, d.isDirectory());
  for (const path of Object.keys(texts)) {
    if (!path.startsWith(`${dir}/`)) continue;
    const [name, ...rest] = path.slice(dir.length + 1).split('/');
    entries.set(name, entries.get(name) || rest.length > 0);
  }
  return [...entries].flatMap(([name, isDirectory]) => {
    const path = posix.join(dir, name);
    if (isDirectory) return depth > 1 ? filesIn(path, depth - 1, texts) : [];
    return [listed(path, texts)];
  });
}
function answer(query, texts) {
  const repository = { ref: { target: { oid: 'head' } }, viewerPermission: 'ADMIN' };
  for (const [, key, path] of query.matchAll(/(f\d+): object\(expression: "[^:"]+:([^"]+)"\)/g)) {
    const full = join(ROOT, path);
    if (path in texts) repository[key] = { oid: `blob:${path}`, text: texts[path] };
    else if (!existsSync(full) || statSync(full).isDirectory()) repository[key] = null;
    else repository[key] = { oid: `blob:${path}`, text: TEXT.test(path) ? readFileSync(full, 'utf8') : null };
  }
  return { data: { viewer: { login: 'editor-screens', name: 'Anna Jensen' }, repository } };
}
function workerAnswer(route, body, texts) {
  if (route === 'graphql') return answer(body.query ?? '', texts);
  if (route === 'head') return { commit: 'head', tree: 'root' };
  if (route === 'files')
    return {
      commit: 'head',
      tree: 'root',
      folders: (body.folders ?? []).map((dir) => filesIn(dir, body.depth ?? 3, texts)),
      paths: (body.paths ?? []).map((path) =>
        path in texts || (existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile()) ? listed(path, texts) : null,
      ),
    };
  if (route === 'trees') return { trees: (body.at ?? []).map(() => null) };
  if (route === 'texts') {
    const paths = (body.oids ?? []).map((oid) => oid.replace(/^blob:/, ''));
    return { texts: Object.fromEntries(paths.map((path) => [`blob:${path}`, texts[path] ?? readFileSync(join(ROOT, path), 'utf8')])) };
  }
  return null;
}

const STORE_CATALOG = {
  apps: [
    {
      id: 'sample-app',
      version: '1.0.0',
      api: APP_API,
      label: 'Sample app',
      publisher: 'Example Studio',
      icon: 'star',
      hint: 'A made-up app for the checks.',
      adds: { blocks: [], lists: [], kinds: [] },
      files: [{ path: 'index.ts', oid: '0'.repeat(40) }],
    },
  ],
  themes: [
    {
      id: 'theme_0123456789abcdef',
      handle: 'example-studio/scored-theme',
      version: '1.0.0',
      api: THEME_API,
      name: 'Scored theme',
      author: 'Example Studio',
      icon: 'palette',
      score: 87,
      files: [{ path: 'theme.json', oid: '1'.repeat(40) }],
    },
    {
      id: 'theme_fedcba9876543210',
      handle: 'example-studio/unscored-theme',
      version: '1.0.0',
      api: THEME_API,
      name: 'Unscored theme',
      author: 'Example Studio',
      icon: 'palette',
      files: [{ path: 'theme.json', oid: '2'.repeat(40) }],
    },
  ],
};

export const CMS_STATUS = {
  running: '0.0.9',
  token: false,
  kv: true,
  checked: { at: '2026-11-03T08:00:00.000Z', latest: '99.0.0', noChecks: true },
  update: { state: 'stuck', to: '0.0.1', at: '2026-11-02T10:30:00.000Z', buildUrl: 'https://github.com/made-up/site/commit/abc/checks' },
  failed: [
    {
      version: '99.0.0',
      at: '2026-11-03T08:00:00.000Z',
      reason: 'build-failed',
      buildUrl: 'https://github.com/made-up/site/commit/def/checks',
      retryAt: Date.parse('2026-11-04T08:00:00.000Z'),
    },
  ],
  skipped: ['99.0.0'],
  notes: [{ version: '99.0.0', text: 'A made-up note for the checks.\n\nA second paragraph.' }],
};

export const STORE_STATES = {
  button: { connected: true, by: 'button', site: 'site_sample', since: '2026-11-04T08:00:00.000Z', mayChange: true },
  open: { connected: false, mayChange: true },
  readOnly: { connected: false, mayChange: false },
};

export const ASSISTANTS = {
  ready: true,
  address: 'https://editor.example/mcp',
  mayChange: true,
  connections: [
    {
      id: 'sample-connection',
      name: 'Claude',
      login: 'anna-jensen',
      created: '2026-11-09T08:00:00.000Z',
      lastUsed: '2026-11-11T09:30:00.000Z',
    },
  ],
};

export async function clickPreview(page) {
  await page.waitForSelector('.mo-editor-tools button[aria-label="Undo"]', { timeout: 30_000 });
  const button = page.locator('.mo-editor-tools button[aria-label="Preview"]:visible');
  if (await button.count()) return button.first().click();
  await page.locator('.mo-editor-tools button[aria-label="More"]').first().click();
  await page
    .locator('[role=menu][aria-label="More"] [role^=menuitem]', { hasText: /^Preview$/ })
    .first()
    .click();
}

export async function openEditor(page, site, texts = {}, store = 'button', dashboard = { saved: [], fail: null }) {
  let state = STORE_STATES[store];
  await page.route(`${site}/api/dashboard`, (r) => {
    const answer = (status, body) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (r.request().method() === 'PUT') {
      if (dashboard.fail === 'no-storage') return answer(503, { error: 'no-storage' });
      dashboard.saved.push(JSON.parse(r.request().postData() || 'null'));
      return r.fulfill({ status: 204 });
    }
    return answer(200, { dashboard: dashboard.saved.at(-1) ?? null });
  });
  await page.route(`${site}/api/r2?**`, (r) =>
    r.fulfill({ contentType: 'application/json', body: JSON.stringify({ bound: false, bucket: 'ready' }) }),
  );
  let assistants = ASSISTANTS;
  await page.route(`${site}/api/mcp/connections**`, (r) => {
    if (r.request().method() === 'DELETE') assistants = { ...ASSISTANTS, connections: [] };
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(assistants) });
  });
  await page.route(`${site}/api/cms`, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(CMS_STATUS) }));
  await page.route(`${site}/api/store/**`, (r) => {
    const path = new URL(r.request().url()).pathname;
    const answer = (body) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
    if (path === '/api/store/catalog') return answer(state.connected ? STORE_CATALOG : { connected: false });
    if (path === '/api/store/connection') {
      if (r.request().method() === 'POST') state = STORE_STATES.button;
      if (r.request().method() === 'DELETE') state = STORE_STATES.open;
      return answer(state);
    }
    return r.fulfill({ status: 404 });
  });
  await page.route(`${site}/api/content/**`, async (r) => {
    const sent = JSON.parse(r.request().postData() || '{}');
    const saving = r.request().url().endsWith('/api/content/save');
    const git = saving ? sent.changes.map((change) => change.path) : [];
    const answer = sent.action === 'links' ? await menuLinks() : { token: '' };
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(saving ? { saved: {}, git } : answer) });
  });
  await page.route(`${site}/api/github/**`, (r) => {
    const route = new URL(r.request().url()).pathname.slice('/api/github/'.length);
    const found = workerAnswer(route, JSON.parse(r.request().postData() || '{}'), { ...virtual, ...texts });
    return found ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(found) }) : r.fulfill({ status: 404 });
  });
  await page.goto(`${site}/editor/`);
  await page.waitForFunction(() => document.querySelectorAll('a[href^="#"]').length > 3, null, { timeout: 60_000 });
}
