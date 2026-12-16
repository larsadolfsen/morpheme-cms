import { DatabaseSync } from 'node:sqlite';
import { workerModules } from './worker-modules.mjs';

const [{ handleConnection, storeKey, forgetKey }] = await workerModules('store-connection.js', 'session.js', 'store.js');

const problems = [];
const expect = (ok, what) => ok || problems.push(what);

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
const rowsOf = (store) => store.db.prepare('SELECT site, key FROM store_connection').all();

const SITE = `site_${'a1'.repeat(12)}`;
const KEY = 'isk_x';
const HAND = 'hand-key-for-test';

function world({ repoAccess = { pull: true, push: true }, store = () => Response.json({ site: SITE, key: KEY }, { status: 201 }) } = {}) {
  const storeCalls = [];
  const ask = async (url, init = {}) => {
    if (String(url).startsWith('https://api.github.com/')) return Response.json({ permissions: repoAccess });
    storeCalls.push({ url: String(url), method: init.method ?? 'GET', headers: init.headers ?? {}, body: init.body });
    return store(String(url), init);
  };
  return { ask, storeCalls };
}

let n = 0;
const call = async (w, method, env, { signedIn = true } = {}) => {
  const request = new Request('https://site.example/api/store/connection', {
    method,
    headers: { ...(signedIn ? { cookie: `editor_session=token-${++n}` } : {}), 'sec-fetch-site': 'same-origin' },
  });
  const res = await handleConnection(request, env, {}, w.ask);
  const text = await res.text();
  return { res, text, body: text.startsWith('{') ? JSON.parse(text) : null };
};
const envWith = async (rows = [], extra = {}) => {
  const CONSENT = d1();
  if (rows.length) {
    await call(world(), 'GET', { CONSENT });
    for (const [site, key] of rows) {
      CONSENT.db.prepare('INSERT INTO store_connection (site, key, connected) VALUES (?, ?, ?)').run(site, key, '2026-11-04T10:00:00.000Z');
    }
  }
  return { CONSENT, ...extra };
};

for (const method of ['GET', 'POST', 'DELETE']) {
  const w = world();
  const { res } = await call(w, method, await envWith(), { signedIn: false });
  expect(res.status === 401, `uden login var ${method} ${res.status}, ikke 401`);
  expect(w.storeCalls.length === 0, `uden login blev butikken spurgt (${method})`);
}

{
  const w = world({ repoAccess: { pull: false, push: false } });
  const { res } = await call(w, 'GET', await envWith());
  expect(res.status === 403, `without read access the answer was ${res.status}, not 403`);
}

{
  const w = world({ repoAccess: { pull: true, push: false } });
  const env = await envWith();
  const get = await call(w, 'GET', env);
  expect(
    get.res.status === 200 && get.body.connected === false && get.body.mayChange === false,
    `GET with read access only gave ${get.text}`,
  );
  for (const method of ['POST', 'DELETE']) {
    const { res } = await call(w, method, env);
    expect(res.status === 403, `${method} with read access only gave ${res.status}, not 403`);
  }
  expect(w.storeCalls.length === 0, 'with read access only the store was asked');
  expect(rowsOf(env.CONSENT).length === 0, 'with read access only a row was saved');
}

{
  const w = world();
  const env = await envWith();
  const { res, text, body } = await call(w, 'POST', env);
  expect(
    res.status === 200 &&
      body.connected === true &&
      body.by === 'button' &&
      body.site === SITE &&
      body.mayChange === true &&
      typeof body.since === 'string',
    `POST gav ${res.status} ${text}`,
  );
  expect(!text.includes(KEY), 'the answer to POST contained the key');
  expect(w.storeCalls.length === 1 && w.storeCalls[0].method === 'POST', `butikken blev spurgt ${w.storeCalls.length} gange`);
  expect(w.storeCalls[0]?.url.endsWith('/store/connect'), `adressen var ${w.storeCalls[0]?.url}`);
  const sent = JSON.parse(w.storeCalls[0]?.body ?? '{}');
  expect(sent.address === 'https://site.example' && /^[^/]+\/[^/]+$/.test(sent.repo), `butikken fik ${w.storeCalls[0]?.body}`);
  const rows = rowsOf(env.CONSENT);
  expect(rows.length === 1 && rows[0].site === SITE && rows[0].key === KEY, 'the row does not have the key');
  const get = await call(w, 'GET', env);
  expect(get.body.by === 'button' && get.body.site === SITE && !get.text.includes(KEY), `GET efter POST gav ${get.text}`);
  const second = await call(w, 'POST', env);
  expect(second.res.status === 409, `en anden POST gav ${second.res.status}, ikke 409`);
  expect(w.storeCalls.length === 1, 'en anden POST spurgte butikken');
  const w2 = world();
  await call(w2, 'POST', await envWith([], { MORPHEME_STORE_URL: 'https://store.example' }));
  expect(w2.storeCalls[0]?.url === 'https://store.example/store/connect', `MORPHEME_STORE_URL blev ikke brugt: ${w2.storeCalls[0]?.url}`);
}

{
  const env = await envWith();
  const { res, body } = await call(world({ store: () => new Response('{}', { status: 429 }) }), 'POST', env);
  expect(res.status === 429 && body.error === 'busy', `butikkens 429 gav ${res.status}`);
  expect(rowsOf(env.CONSENT).length === 0, "the store's 429 gave a row");
}
for (const [what, store] of [
  ['500', () => new Response(`secret ${KEY}`, { status: 500 })],
  ['an answer without a key', () => Response.json({ site: SITE }, { status: 201 })],
  [
    'a network error',
    () => {
      throw new Error(`no network, ${KEY}`);
    },
  ],
]) {
  const env = await envWith();
  const { res, text, body } = await call(world({ store }), 'POST', env);
  expect(res.status === 502 && body.error === 'store failed', `butikkens ${what} gav ${res.status} ${text}`);
  expect(!text.includes(KEY), `the answer to the store's ${what} contained the key`);
  expect(rowsOf(env.CONSENT).length === 0, `the store's ${what} gave a row`);
}

{
  const w = world();
  const get = await call(w, 'GET', {});
  expect(get.res.status === 200 && get.body.connected === false, `GET uden CONSENT gav ${get.text}`);
  const post = await call(w, 'POST', {});
  expect(post.res.status === 503 && post.body.error === 'no database', `POST uden CONSENT gav ${post.res.status}`);
  expect(w.storeCalls.length === 0, 'POST uden CONSENT spurgte butikken');
}

{
  const w = world();
  const env = await envWith([], { MORPHEME_STORE_KEY: HAND });
  const get = await call(w, 'GET', env);
  expect(get.body.connected === true && get.body.by === 'hand' && !get.text.includes(HAND), `GET with a key by hand gave ${get.text}`);
  expect((await call(w, 'DELETE', env)).res.status === 409, 'DELETE with a key by hand did not give 409');
  expect((await call(w, 'POST', env)).res.status === 409, 'POST with a key by hand did not give 409');
  expect(w.storeCalls.length === 0, 'with a key by hand the store was asked');
}

for (const status of [200, 401]) {
  const w = world({ store: () => new Response('{}', { status }) });
  const env = await envWith([[SITE, KEY]]);
  const { res, body, text } = await call(w, 'DELETE', env);
  expect(
    res.status === 200 && body.connected === false && body.mayChange === true,
    `DELETE med butikkens ${status} gav ${res.status} ${text}`,
  );
  expect(rowsOf(env.CONSENT).length === 0, `DELETE with the store's ${status} left the row`);
  expect(w.storeCalls[0]?.method === 'DELETE' && w.storeCalls[0].url.endsWith('/store/connect'), 'DELETE spurgte ikke butikken rigtigt');
  expect(w.storeCalls[0]?.headers.authorization === `Bearer ${KEY}`, "DELETE did not use the row's key as bearer");
}
for (const store of [
  () => new Response('{}', { status: 500 }),
  () => {
    throw new Error('no network');
  },
]) {
  const env = await envWith([[SITE, KEY]]);
  const { res, body } = await call(world({ store }), 'DELETE', env);
  expect(res.status === 502 && body.error === 'store failed', `DELETE med en fejl i butikken gav ${res.status}`);
  expect(rowsOf(env.CONSENT).length === 1, 'DELETE with an error in the store deleted the row');
}
{
  const w = world();
  const { res, body } = await call(w, 'DELETE', await envWith());
  expect(res.status === 200 && body.connected === false, `DELETE without a key gave ${res.status}`);
  expect(w.storeCalls.length === 0, 'DELETE without a key asked the store');
}

expect((await call(world(), 'PUT', await envWith())).res.status === 405, 'PUT gav ikke 405');

{
  const env = await envWith([[SITE, KEY]], { MORPHEME_STORE_KEY: HAND });
  const hand = await storeKey(env);
  expect(hand?.key === HAND && hand.by === 'hand', `storeKey med begge gav ${JSON.stringify(hand)}`);
  const row = await storeKey({ CONSENT: env.CONSENT });
  expect(
    row?.key === KEY && row.by === 'button' && row.site === SITE && typeof row.since === 'string',
    `storeKey with a row gave ${JSON.stringify(row)}`,
  );
  expect((await storeKey({ MORPHEME_STORE_KEY: HAND }))?.by === 'hand', 'storeKey without CONSENT did not give the key by hand');
  expect((await storeKey({})) === null, 'storeKey uden noget gav ikke null');
  await forgetKey(env);
  expect(rowsOf(env.CONSENT).length === 0, 'forgetKey did not delete the row');
  expect((await storeKey({ CONSENT: env.CONSENT })) === null, 'storeKey efter forgetKey gav ikke null');
}

{
  const planned = (plan) => {
    const store = d1();
    const real = store.prepare;
    const seen = { creates: 0 };
    store.prepare = (sql) => {
      const statement = real(sql);
      if (!sql.startsWith('CREATE TABLE')) return statement;
      return {
        ...statement,
        run: () => {
          const how = plan[seen.creates++];
          if (how === 'hang') return new Promise(() => {});
          if (how === 'fail') return Promise.reject(new Error('D1 failed'));
          return statement.run();
        },
      };
    };
    return { CONSENT: store, seen };
  };
  const within = (promise) =>
    Promise.race([
      promise.then(
        () => 'done',
        () => 'failed',
      ),
      new Promise((resolve) => setTimeout(() => resolve('hung'), 1000)),
    ]);

  const hung = planned(['hang']);
  void storeKey(hung).catch(() => {});
  const later = await within(storeKey(hung));
  expect(later === 'done', `a later call to storeKey was ${later} when the first call's creation hung`);
  expect(hung.seen.creates === 2, `det senere kald oprettede tabellen ${hung.seen.creates - 1} gange, ikke 1`);

  const once = planned([]);
  await storeKey(once);
  await storeKey(once);
  await forgetKey(once);
  expect(once.seen.creates === 1, `tabellen blev oprettet ${once.seen.creates} gange efter en vellykket oprettelse, ikke 1`);

  const failed = planned(['fail']);
  expect((await within(storeKey(failed))) === 'failed', 'storeKey gav ikke fejlen fra en oprettelse, der fejlede');
  expect((await within(storeKey(failed))) === 'done', 'storeKey did not retry after a creation that failed');
  expect(failed.seen.creates === 2, `efter en fejl blev tabellen oprettet ${failed.seen.creates} gange, ikke 2`);
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}
console.log("The Worker's key from Connect to Morpheme is fine.");
