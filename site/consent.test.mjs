import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test('the banner asks about every cookie an installed app lists, also one that is not in use, and about no other', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'consent-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const write = (file, value) => {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), JSON.stringify(value));
  };
  const app = (id, category, more = {}) => write(`src/apps/${id}/app.json`, { cookies: [{ name: id, category, ...more }] });
  write('src/data/apps.json', { installed: ['no-setting', 'off', 'older'], off: ['off'] });
  write('src/data/cookies.json', { enabled: true });
  write('src/data/cookie-list/by-hand.json', { name: 'by-hand', category: 'targeting' });
  app('no-setting', 'statistics', { when: { setting: 'trackingId' } });
  app('off', 'marketing');
  app('not-installed', 'targeting');
  mkdirSync(join(root, 'src/apps/older'));
  writeFileSync(
    join(root, 'src/apps/older/index.ts'),
    "export default { cookieList: [{ name: 'older', category: 'preferences' }], cookies: () => ['targeting'] };",
  );

  const server = await createServer({
    root,
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    resolve: { alias: { '@data': join(root, 'src/data') } },
  });
  t.after(() => server.close());
  const { consentCategories } = await server.ssrLoadModule(fileURLToPath(new URL('./consent.ts', import.meta.url)));
  assert.deepEqual(consentCategories, ['preferences', 'statistics', 'marketing']);
});

test('a declined cookie is not set, and one from before is removed, until the visitor says yes', async (t) => {
  const jar = new Map([['_ga', '1']]);
  const stored = new Map();
  const storage = { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  const globals = {
    location: { search: '', hostname: 'example.com' },
    localStorage: storage,
    sessionStorage: storage,
    addEventListener() {},
    fetch: async () => new Response(),
    document: {
      addEventListener() {},
      getElementById: () => ({ dataset: { cookies: '[["test_id","statistics"]]' } }),
      get cookie() {
        return [...jar].map((pair) => pair.join('=')).join('; ');
      },
      set cookie(text) {
        const [name, value] = text.split(';')[0].split('=');
        if (value) jar.set(name, value);
        else jar.delete(name);
      },
    },
  };
  globals.window = globals;
  const before = Object.keys(globals).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  for (const [name, value] of Object.entries(globals)) Object.defineProperty(globalThis, name, { value, configurable: true });
  t.after(() => {
    for (const [name, was] of before) was ? Object.defineProperty(globalThis, name, was) : delete globalThis[name];
  });

  const file = fileURLToPath(new URL('./tracking.client.ts', import.meta.url));
  const own = { './tracking': "export const tracking = { hosts: ['example.com'] };", './site': 'export const site = {};' };
  const server = await createServer({
    configFile: false,
    logLevel: 'error',
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [
      {
        name: 'own-site',
        enforce: 'pre',
        resolveId: (id, from) => (from === file && id in own ? `\0${id}` : undefined),
        load: (id) => own[id.slice(1)],
      },
    ],
  });
  t.after(() => server.close());
  const { afterConsent, choose } = await server.ssrLoadModule(file);

  afterConsent(['statistics'], () => (document.cookie = 'test_id=1'));
  jar.set('_ga', '1');
  choose({ statistics: false });
  assert.equal(document.cookie, '');
  choose({ statistics: true });
  assert.equal(document.cookie, 'test_id=1');
});
