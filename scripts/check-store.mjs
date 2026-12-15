import { APP_API, ICON_PACK_API, THEME_API } from '../lib/contracts.mjs';
import { DatabaseSync } from 'node:sqlite';
import { workerModules } from './worker-modules.mjs';

const [{ handleStore, STORE_URL }, , { storeKey }] = await workerModules('store.js', 'session.js', 'store-connection.js');

const problems = [];
const expect = (ok, what) => ok || problems.push(what);

const KEY = 'site-key-for-test';
const OID = 'a'.repeat(40);
const BYTES = new Uint8Array([1, 2, 3, 250]);

function world({ repoAccess = { pull: true, push: false }, store = () => new Response('{}', { status: 200 }) } = {}) {
  const storeCalls = [];
  const ask = async (url, init = {}) => {
    if (String(url).startsWith('https://api.github.com/')) return Response.json({ permissions: repoAccess });
    storeCalls.push({ url: String(url), headers: init.headers ?? {} });
    return store(String(url), init);
  };
  return { ask, storeCalls };
}

function d1() {
  const db = new DatabaseSync(':memory:');
  const statement = (sql, args = []) => ({
    bind: (...values) => statement(sql, values),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    first: async (column) => db.prepare(sql).get(...args)?.[column] ?? null,
  });
  return { db, prepare: (sql) => statement(sql), batch: async (list) => Promise.all(list.map((s) => s.run())) };
}
async function envWithRow(key) {
  const CONSENT = d1();
  await storeKey({ CONSENT });
  CONSENT.db
    .prepare('INSERT INTO store_connection (site, key, connected) VALUES (?, ?, ?)')
    .run(`site_${'a1'.repeat(12)}`, key, '2026-11-04T10:00:00.000Z');
  return { CONSENT };
}
const rowCount = (env) => env.CONSENT.db.prepare('SELECT COUNT(*) AS n FROM store_connection').get().n;

let n = 0;
const request = (path, { signedIn = true, method = 'GET' } = {}) =>
  new Request(`https://editor.example/api/store/${path}`, {
    method,
    headers: { ...(signedIn ? { cookie: `editor_session=token-${++n}` } : {}), 'sec-fetch-site': 'same-origin' },
  });
const call = async (w, path, env = { MORPHEME_STORE_KEY: KEY }, options) => {
  const res = await handleStore(request(path, options), env, {}, w.ask);
  const bytes = new Uint8Array(await res.clone().arrayBuffer());
  return { res, bytes, text: new TextDecoder().decode(bytes) };
};

{
  const w = world();
  const { res } = await call(w, 'catalog', undefined, { signedIn: false });
  expect(res.status === 401, `uden login var svaret ${res.status}, ikke 401`);
  expect(w.storeCalls.length === 0, 'uden login blev butikken spurgt');
}

{
  const w = world({ repoAccess: { pull: false, push: false } });
  const { res } = await call(w, 'catalog');
  expect(res.status === 403, `without read access the answer was ${res.status}, not 403`);
  expect(w.storeCalls.length === 0, 'without read access the store was asked');
}

{
  const w = world();
  const catalog = await call(w, 'catalog', {});
  expect(catalog.res.status === 200 && JSON.parse(catalog.text).connected === false, `without a key the catalog was ${catalog.text}`);
  const file = await call(w, `files/${OID}`, {});
  expect(file.res.status === 404, `without a key a file was ${file.res.status}, not 404`);
  expect(w.storeCalls.length === 0, 'without a key the store was asked');
}

{
  const w = world({ store: () => Response.json({ apps: [{ id: 'x' }] }) });
  const { res, text } = await call(w, 'catalog');
  expect(res.status === 200 && JSON.parse(text).apps?.[0]?.id === 'x', `kataloget var ${res.status} ${text}`);
  expect(w.storeCalls.length === 1, `butikken blev spurgt ${w.storeCalls.length} gange, ikke 1`);
  expect(
    w.storeCalls[0]?.url === `${STORE_URL}/store/catalog?app=${APP_API}&theme=${THEME_API}&icons=${ICON_PACK_API}`,
    `adressen var ${w.storeCalls[0]?.url}`,
  );
  expect(w.storeCalls[0]?.headers.authorization === `Bearer ${KEY}`, 'the catalog was asked without the key as bearer');
  expect(!text.includes(KEY), 'the catalog contained the key');
}

{
  const w = world();
  await call(w, 'catalog', { MORPHEME_STORE_KEY: KEY, MORPHEME_STORE_URL: 'https://store.example' });
  expect(
    w.storeCalls[0]?.url === `https://store.example/store/catalog?app=${APP_API}&theme=${THEME_API}&icons=${ICON_PACK_API}`,
    `MORPHEME_STORE_URL blev ikke brugt: ${w.storeCalls[0]?.url}`,
  );
}

{
  const w = world();
  const bad = await call(w, 'files/xyz');
  expect(bad.res.status === 404, `oid xyz gav ${bad.res.status}, ikke 404`);
  expect(w.storeCalls.length === 0, 'oid xyz blev spurgt om i butikken');
}
{
  const w = world({
    store: () =>
      new Response(BYTES, {
        status: 200,
        headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable' },
      }),
  });
  const { res, bytes } = await call(w, `files/${OID}`);
  expect(res.status === 200 && bytes.join() === BYTES.join(), `filens bytes var ${bytes.join()}`);
  expect(
    res.headers.get('cache-control') === 'public, max-age=31536000, immutable',
    `cache-control var ${res.headers.get('cache-control')}`,
  );
  expect(res.headers.get('content-type') === 'image/png', `content-type var ${res.headers.get('content-type')}`);
  expect(w.storeCalls[0]?.url === `${STORE_URL}/store/files/${OID}`, `filens adresse var ${w.storeCalls[0]?.url}`);
  expect(w.storeCalls[0]?.headers.authorization === `Bearer ${KEY}`, 'the file was asked without the key as bearer');
}
{
  const w = world({ store: () => new Response('no', { status: 404 }) });
  const { res } = await call(w, `files/${OID}`);
  expect(res.status === 404, `en fil butikken ikke har gav ${res.status}, ikke 404`);
}

for (const [status, error] of [
  [401, 'store refused'],
  [403, 'store refused'],
  [500, 'store failed'],
  [400, 'store failed'],
  [404, 'store failed'],
]) {
  for (const path of ['catalog', ...(status === 404 || status === 400 ? [] : [`files/${OID}`])]) {
    const w = world({ store: () => new Response(`secret ${KEY}`, { status }) });
    const { res, text } = await call(w, path);
    expect(res.status === 502 && JSON.parse(text).error === error, `the store's ${status} on ${path} gave ${res.status} ${text}`);
    expect(
      !text.includes(KEY) && ![...res.headers.values()].some((v) => v.includes(KEY)),
      `the answer to the store's ${status} contained the key`,
    );
  }
}
{
  const w = world({
    store: () => {
      throw new Error(`no network, ${KEY}`);
    },
  });
  const { res, text } = await call(w, 'catalog');
  expect(res.status === 502 && JSON.parse(text).error === 'store failed', `a network error gave ${res.status} ${text}`);
  expect(!text.includes(KEY), 'the answer to a network error contained the key');
}

{
  const w = world();
  await call(w, 'catalog', await envWithRow('isk_row'));
  expect(
    w.storeCalls[0]?.headers.authorization === 'Bearer isk_row',
    `kataloget blev spurgt med ${w.storeCalls[0]?.headers.authorization}`,
  );
}
for (const status of [401, 403]) {
  for (const path of ['catalog', `files/${OID}`]) {
    const env = await envWithRow('isk_row');
    const { res, text } = await call(world({ store: () => new Response('no', { status }) }), path, env);
    const want = path === 'catalog' ? res.status === 200 && JSON.parse(text).connected === false : res.status === 404;
    expect(want, `the store's ${status} on ${path} with a key from the button gave ${res.status} ${text}`);
    expect(rowCount(env) === 0, `the store's ${status} on ${path} left the key from the button`);
  }
}
{
  const env = { ...(await envWithRow('isk_row')), MORPHEME_STORE_KEY: KEY };
  const { res, text } = await call(world({ store: () => new Response('no', { status: 401 }) }), 'catalog', env);
  expect(res.status === 502 && JSON.parse(text).error === 'store refused', `a key by hand that was refused gave ${res.status} ${text}`);
  expect(rowCount(env) === 1, 'a key by hand that was refused deleted the row');
}

{
  const w = world();
  expect((await call(w, 'catalog', undefined, { method: 'POST' })).res.status === 405, 'POST gav ikke 405');
  expect((await call(w, 'other')).res.status === 404, 'en ukendt adresse gav ikke 404');
  expect(w.storeCalls.length === 0, 'en forkert metode eller adresse blev spurgt om i butikken');
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}
console.log("The Worker's questions to the store are fine.");
