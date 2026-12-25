importScripts('/editor/sw-notifications.js');

const REPO = '/editor/demo-repo/';
const DB = 'morpheme-demo-editor';
const TEXT = /\.(md|mdx|jsonc?|ya?ml|txt|ts|js|mjs|css|astro|svg)$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

const open = () =>
  new Promise((done, fail) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('saves');
    req.onsuccess = () => done(req.result);
    req.onerror = () => fail(req.error);
  });
const run = async (mode, work) => {
  const db = await open();
  return new Promise((done, fail) => {
    const tx = db.transaction('saves', mode);
    const out = work(tx.objectStore('saves'));
    tx.oncomplete = () => (db.close(), done(out?.result));
    tx.onerror = () => fail(tx.error);
  });
};
const readAll = () =>
  run('readonly', (store) => {
    const all = store.getAll();
    const keys = store.getAllKeys();
    return {
      get result() {
        return Object.fromEntries(keys.result.map((k, i) => [k, all.result[i]]));
      },
    };
  });
const put = (key, value) => run('readwrite', (store) => store.put(value, key));
const reset = () => run('readwrite', (store) => store.clear());

let manifest;
async function base() {
  if (!manifest) manifest = await (await fetch(`${REPO}manifest.json`)).json();
  return manifest;
}

async function tree() {
  const { build = '0', files: own } = await base();
  const files = new Map(own.map((f) => [f.path, { oid: `blob:${f.path}:${build}.0`, text: f.text ?? null }]));
  const saves = await readAll();
  for (const [path, s] of Object.entries(saves)) {
    if (path === 'commit') continue;
    if (s.deleted) files.delete(path);
    else files.set(path, { oid: `blob:${path}:${build}.${s.version}`, text: s.text ?? null, saved: s });
  }
  return files;
}
const commitNow = async () => (await readAll()).commit ?? 0;
async function keep(changes) {
  const n = (await commitNow()) + 1;
  for (const [path, save] of changes) await put(path, { ...save, version: n });
  await put('commit', n);
  return n;
}
const head = async () => {
  const n = await commitNow();
  const { build = '0' } = await base();
  return { commit: `commit-${build}-${n}`, tree: `root-${build}-${n}` };
};
const listed = (path, f) => ({
  path,
  oid: f.oid,
  binary: !(f.text !== null || (f.saved && f.saved.bytes === undefined)) && !TEXT.test(path),
});

function filesIn(files, dir, depth) {
  const out = [];
  for (const [path, f] of files) {
    if (!path.startsWith(`${dir}/`)) continue;
    if (path.slice(dir.length + 1).split('/').length > depth) continue;
    out.push(listed(path, f));
  }
  return out;
}

async function text(path, f) {
  if (f.text !== null) return f.text;
  if (f.saved?.bytes !== undefined && TEXT.test(path)) return atob(f.saved.bytes);
  return null;
}

const askedFor = (request, name) => {
  try {
    return new URL(request.referrer).searchParams.get(name);
  } catch {
    return null;
  }
};

async function graphql(body, files, request) {
  const query = body.query ?? '';
  if (query.includes('checkSuites'))
    return {
      data: {
        repository: {
          object: {
            checkSuites: {
              nodes: [
                {
                  conclusion: askedFor(request, 'demo-build') === 'failed' ? 'FAILURE' : 'SUCCESS',
                  app: { slug: 'cloudflare-workers-and-pages' },
                },
              ],
            },
          },
        },
      },
    };
  const repository = { ref: { target: { oid: (await head()).commit } }, viewerPermission: 'ADMIN' };
  for (const [, key, path] of query.matchAll(/(f\d+): object\(expression: "[^:"]+:([^"]+)"\)/g)) {
    const f = files.get(path);
    repository[key] = f ? { oid: f.oid, text: TEXT.test(path) ? await text(path, f) : null } : null;
  }
  return { data: { viewer: { login: 'demo', name: 'Demo editor' }, repository } };
}

async function github(route, request) {
  if (route === 'logout') return new Response(null, { status: 204 });
  const files = await tree();
  const body = request.method === 'POST' ? await request.json().catch(() => ({})) : {};
  if (route === 'graphql') return json(await graphql(body, files, request));
  if (route === 'head') return json(await head());
  if (route === 'files')
    return json({
      ...(await head()),
      folders: (body.folders ?? []).map((dir) => filesIn(files, dir, body.depth ?? 3)),
      paths: (body.paths ?? []).map((p) => (files.has(p) ? listed(p, files.get(p)) : null)),
    });
  if (route === 'trees') return json({ trees: (body.at ?? []).map(() => null) });
  if (route === 'texts') {
    const byOid = new Map([...files].map(([p, f]) => [f.oid, [p, f]]));
    const out = {};
    for (const oid of body.oids ?? []) {
      const found = byOid.get(oid);
      const t = found && (await text(found[0], found[1]));
      if (t !== null && t !== undefined) out[oid] = t;
    }
    return json({ texts: out });
  }
  if (route.startsWith('blob/')) {
    const oid = decodeURIComponent(route.slice(5));
    const found = [...files].find(([, f]) => f.oid === oid);
    if (!found) return json({ error: 'not found' }, 404);
    const [path, f] = found;
    const headers = { 'content-type': 'application/octet-stream', 'cache-control': 'private, max-age=31536000, immutable' };
    if (f.saved?.bytes !== undefined)
      return new Response(
        Uint8Array.from(atob(f.saved.bytes), (c) => c.charCodeAt(0)),
        { headers },
      );
    if (f.text !== null) return new Response(f.text, { headers });
    return new Response((await fetch(`${REPO}bin/${path}`)).body, { headers });
  }
  if (route === 'commit') {
    const changes = (body.changes ?? []).map(({ path, content }) => {
      if (content === null) return [path, { deleted: true }];
      return [
        path,
        TEXT.test(path) ? { text: new TextDecoder().decode(Uint8Array.from(atob(content), (x) => x.charCodeAt(0))) } : { bytes: content },
      ];
    });
    const n = await keep(changes);
    const { build = '0' } = await base();
    const blobs = Object.fromEntries(
      (body.changes ?? []).filter((c) => c.content !== null).map((c) => [c.path, `blob:${c.path}:${build}.${n}`]),
    );
    return json({ commit: `commit-${build}-${n}`, blobs });
  }
  return json({ error: 'not found' }, 404);
}

const cmsFixture = (state, running) => {
  const at = new Date(Date.now() - 3600_000).toISOString();
  const retryAt = Date.now() + 23 * 3600_000;
  const base = { running, token: true, kv: true, checked: { at, latest: '99.0.0' }, update: null, failed: [], skipped: [], notes: [] };
  if (state === 'held') return { ...base, checked: { ...base.checked, problem: { kind: 'contract', item: 'theme', id: 'venus' } } };
  if (state === 'failed')
    return {
      ...base,
      failed: [{ version: '99.0.0', at, reason: 'build-failed', buildUrl: 'https://github.com/example/site/commit/abc/checks', retryAt }],
      skipped: ['99.0.0'],
    };
  if (state === 'stuck')
    return { ...base, update: { state: 'stuck', to: '99.0.0', at, buildUrl: 'https://github.com/example/site/commit/abc/checks' } };
  if (state === 'trying') return { ...base, update: { state: 'trying', to: '99.0.0', at } };
  return { ...base, checked: { at, latest: null } };
};

const storeFixture = {
  apps: [],
  themes: [
    {
      id: 'theme_0123456789abcdef',
      handle: 'example-studio/scored-theme',
      version: '1.0.0',
      api: 8,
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
      api: 8,
      name: 'Unscored theme',
      author: 'Example Studio',
      icon: 'palette',
      files: [{ path: 'theme.json', oid: '2'.repeat(40) }],
    },
  ],
};

async function documents(request) {
  const input = await request.json().catch(() => ({}));
  const saves = Object.fromEntries(
    Object.entries(await readAll())
      .filter(([path, s]) => path !== 'commit' && (s.deleted || s.text !== undefined))
      .map(([path, s]) => [path, s.deleted ? null : s.text]),
  );
  const res = await fetch('/demo/documents', { method: 'POST', body: JSON.stringify({ input, saves }) }).catch(() => null);
  if (!res || res.status === 404) return json({ token: '' });
  const { changes = [], ...answer } = await res.json();
  if (changes.length) await keep(changes.map(({ path, text }) => [path, text === null ? { deleted: true } : { text }]));
  return json(answer, res.status);
}

async function content(path, request) {
  const real = await fetch(request.clone()).catch(() => null);
  if (real && ![401, 403, 404].includes(real.status)) return real;
  if (path === '/api/content/save') {
    const { changes = [] } = await request
      .clone()
      .json()
      .catch(() => ({}));
    return json({ saved: {}, git: changes.map((c) => c.path) });
  }
  if (path === '/api/content/documents') return documents(request);
  return path === '/api/content/head' || !real ? json({ token: '' }) : real;
}

const fakes = {
  '/api/cms': async (request) => {
    const real = await fetch('/editor/version.json', { cache: 'no-store' }).then(
      (r) => r.json(),
      () => ({}),
    );
    return json(cmsFixture(askedFor(request, 'cms'), real.cms ?? '0.19.8'));
  },
  '/editor/version.json': async (request) => {
    const real = await fetch(request, { cache: 'no-store' }).then(
      (r) => r.json(),
      () => ({}),
    );
    return json(askedFor(request, 'demo-build') === 'failed' ? real : { ...real, commit: (await head()).commit });
  },
  '/api/dashboard': (request) => (request.method === 'PUT' ? new Response(null, { status: 204 }) : json({ dashboard: null })),
  '/api/autosave': (request) => (request.method === 'GET' ? new Response('', { status: 404 }) : json({ error: 'off' }, 409)),
  '/api/autosave/flush': () => json({ error: 'off' }, 409),
  '/api/r2': () => json({ bound: false, bucket: 'ready' }),
  '/api/store/connection': () => json({ connected: false, mayChange: false }),
  '/api/store/catalog': (request) => json(askedFor(request, 'store') === 'scores' ? storeFixture : { connected: false }),
};

self.addEventListener('message', (event) => {
  if (event.data?.demoEditor === 'reset') event.waitUntil(reset().then(() => event.source?.postMessage({ demoEditor: 'reset-done' })));
});

if (new URL(self.location.href).searchParams.has('demo')) {
  self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;
    const mine = url.pathname.startsWith('/api/github/')
      ? (r) => github(url.pathname.slice('/api/github/'.length), r)
      : url.pathname.startsWith('/api/content/')
        ? (r) => content(url.pathname, r)
        : fakes[url.pathname];
    if (mine) event.respondWith(Promise.resolve(mine(event.request)).catch((e) => json({ error: String(e) }, 500)));
  });
}
