import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { d1Connection } from '../lib/storage/connection.mjs';
import { openStorage } from '../lib/storage/storage.mjs';
import { d1 } from './fixtures/d1.mjs';

const SITE = `
import { api } from ${JSON.stringify(fileURLToPath(new URL('../lib/gateway/api.mjs', import.meta.url)))};
import { gateway } from ${JSON.stringify(fileURLToPath(new URL('../gateway.js', import.meta.url)))};

export const apps = { installed: ['probe', 'other', 'broken'] }, appTexts = {}, contact = {}, standard = {}, moved = {};
export const oldAddresses = { ids: {}, paths: {} };
export const appHosts = { probe: ['api.example.com'] };
export const appIdentifiers = { probe: 'app_7c1e4a9b2d5f8036', broken: 'app_2b6d9e1f4a7c3058' };
export const appSchedules = { probe: [{ name: 'sync', repeatFrequency: 'PT1H' }] };
export const appSecrets = { probe: ['key'], other: ['key'] };
export const appPermissions = {
  probe: [{ contract: 'storage', type: 'Message', operations: ['list'] }, { contract: 'storage', type: 'Event', operations: ['save'] }, { contract: 'media', operations: ['upload'] }],
};

const write = async () => {
  const answers = await Promise.all(
    ['Event', 'WebSite'].map((type) => gateway.storage.save([{ document: { '@type': type, '@id': type + 'saved' }, openedAt: null }])),
  );
  return answers.map((answer) => answer.error?.code ?? 'ok');
};

const outside = gateway.storage.list({ type: 'Message' });
const read = async () => {
  const [own, claimed, other] = await Promise.all([
    gateway.storage.list({ type: 'Message' }),
    gateway.storage.list({ kind: 'account', type: 'UpdateAction' }),
    gateway.storage.list({ type: 'Person' }),
  ]);
  return { own: own.value.length, claimed: claimed.value.length, other: other.value.length, outside: (await outside).error.code };
};

const probe = {
  async fetch(request, context, ...more) {
    const path = new URL(request.url).pathname;
    if (path.endsWith('/reads')) return Response.json(await read());
    if (path.endsWith('/save')) return Response.json(await write());
    if (path.endsWith('/upload')) return Response.json(await gateway.media.upload({ name: 'Harbor.png', bytes: new Uint8Array(await request.arrayBuffer()) }));
    if (path.endsWith('/later')) {
      const save = (name) => gateway.tasks.save({ name, scheduledTime: new URL(request.url).searchParams.get('at'), data: { booking: 'b4m9' } });
      await Promise.all([save('remind'), save('crash')]);
      return Response.json(await gateway.tasks.list());
    }
    if (path.endsWith('/crash')) throw new Error('private detail');
    if (path.endsWith('/nothing')) return;
    if (path.endsWith('/slow')) return new Promise(() => {});
    context.waitUntil(Promise.reject(new Error('late crash')));
    const out = await api.fetch({ host: 'api.example.com', path: '/' });
    return Response.json({
      more: more.length,
      context: Object.keys(context),
      headers: Object.fromEntries(request.headers),
      body: await request.text(),
      mayEdit: await context.mayEdit(),
      out: out.status,
    }, { headers: { 'set-cookie': 'editor_session=theirs', 'x-kept': '1' } });
  },
  async scheduled(context) {
    globalThis.scheduledGot = [Object.keys(context), await context.mayEdit()];
  },
  async task(task, context) {
    if (task.name === 'crash') throw new Error('private detail');
    globalThis.tasksGot.push([task, Object.keys(context), (await gateway.tasks.list()).ok]);
  },
};

export const appWorkers = { probe, other: { fetch: async (request) => Response.json(request.url.endsWith('/upload') ? await gateway.media.upload({ name: 'a.png', bytes: new Uint8Array(1) }) : request.url.endsWith('/save') ? await write() : await read()) }, broken: { scheduled: () => { throw new Error('crash'); } } };
`;

const HELPERS = ['mayEdit', 'waitUntil', 'mcp', 'notify'];
let worker;
let fallingBack;
let github;

async function built(storage) {
  const dir = mkdtempSync(join(tmpdir(), 'app-door-'));
  writeFileSync(
    join(dir, 'config.js'),
    `export const config = { repo: { owner: 'o', name: 'n', branch: 'main' }, reserved: [], redirects: 'src/data/redirects.json', siteRedirects: { rules: 'public/_redirects', map: 'src/data/old-addresses.json' }, storage: ${storage} };`,
  );
  writeFileSync(join(dir, 'worker.js'), SITE);
  const outfile = join(dir, 'index.mjs');
  await build({
    entryPoints: [fileURLToPath(new URL('./index.js', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
    alias: {
      '@site/config': join(dir, 'config.js'),
      '@site/worker': join(dir, 'worker.js'),
      '@data': fileURLToPath(new URL('../demo/src/data', import.meta.url)),
    },
    plugins: [
      {
        name: 'cloudflare-workers-stub',
        setup(b) {
          b.onResolve({ filter: /^cloudflare:workers$/ }, () => ({ path: 'cloudflare:workers', namespace: 'stub' }));
          b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const env = {};', loader: 'js' }));
        },
      },
    ],
    logLevel: 'silent',
  });
  return (await import(pathToFileURL(outfile).href)).default;
}

before(async () => {
  worker = await built("{ content: 'd1', media: 'r2' }");
  fallingBack = await built("{ content: 'd1', fallback: 'github' }");
  github = await built("{ content: 'github' }");
});

const context = () => {
  const waiting = [];
  return { waiting, waitUntil: (work) => waiting.push(work) };
};
const ask = (path, init, ctx = context()) => worker.fetch(new Request(`https://site.test/api/probe${path}`, init), {}, ctx);

test('an app gets the request without the sign-in headers, and only the four helpers', async (t) => {
  t.mock.method(console, 'log', () => {});
  const errors = t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url) =>
    String(url).startsWith('https://api.github.com/') ? Response.json({ permissions: { push: true } }) : new Response('ok'),
  );
  const ctx = context();
  const headers = { cookie: 'editor_session=key', authorization: 'Bearer key', 'sec-fetch-site': 'same-origin', 'x-own': '1' };
  const answer = await ask('/', { method: 'POST', headers, body: 'hello' }, ctx);
  assert.deepEqual([answer.headers.get('set-cookie'), answer.headers.get('x-kept')], [null, '1']);
  const got = await answer.json();
  assert.deepEqual([got.more, got.context, got.body, got.out, got.mayEdit], [0, HELPERS, 'hello', 200, true]);
  assert.deepEqual([got.headers.cookie, got.headers.authorization, got.headers['x-own']], [undefined, undefined, '1']);
  assert.equal((await (await ask('/')).json()).mayEdit, false);
  await Promise.all(ctx.waiting);
  assert.match(errors.mock.calls[0].arguments[0], /late crash/);
});

test('a visitor calls an app 120 times a minute, and holds up no other visitor, no other app and no one who may edit', async (t) => {
  for (const method of ['log', 'error']) t.mock.method(console, method, () => {});
  t.mock.method(globalThis, 'fetch', async () => Response.json({ permissions: { push: true } }));
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1, 12, 0, 20) });
  const call = (address, { app = 'probe', ...headers } = {}) =>
    worker.fetch(
      new Request(`https://site.test/api/${app}/nothing`, { headers: { ...(address && { 'cf-connecting-ip': address }), ...headers } }),
      {},
      context(),
    );
  const statuses = async (times, ...args) => {
    const all = await Promise.all(Array.from({ length: times }, () => call(...args)));
    const over = all.filter(({ status }) => status === 429).length;
    return [times - over, over];
  };
  assert.deepEqual(await statuses(125, '203.0.113.7'), [120, 5]);
  const over = await call('203.0.113.7');
  assert.deepEqual([over.status, over.headers.get('retry-after'), await over.json()], [429, '40', { error: 'rate limit' }]);
  assert.deepEqual(await statuses(1, '203.0.113.8'), [1, 0]);
  assert.deepEqual(await statuses(1, '203.0.113.7', { app: 'other' }), [1, 0]);
  const signedIn = { cookie: 'editor_session=key', 'sec-fetch-site': 'same-origin' };
  assert.deepEqual(await statuses(125, '203.0.113.9', signedIn), [125, 0]);
  assert.deepEqual(await statuses(1, '203.0.113.9'), [1, 0]);
  assert.deepEqual(await statuses(125, undefined), [125, 0]);

  assert.deepEqual(await statuses(120, '2001:db8:1:2::a'), [120, 0]);
  assert.deepEqual(await statuses(1, '2001:db8:1:2:3:4:5:6'), [0, 1]);
  assert.deepEqual(await statuses(1, '2001:db8:1:3::a'), [1, 0]);

  t.mock.timers.tick(40_000);
  assert.deepEqual(await statuses(1, '203.0.113.7'), [1, 0]);
});

test('one visitor uses at most half of the calls an app may make to a service', async (t) => {
  for (const method of ['log', 'error']) t.mock.method(console, method, () => {});
  t.mock.method(globalThis, 'fetch', async () => new Response('ok'));
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1, 13) });
  const outside = async (times, address) => {
    const all = await Promise.all(Array.from({ length: times }, () => ask('/', { headers: { 'cf-connecting-ip': address } })));
    return (await Promise.all(all.map((answer) => answer.json()))).filter(({ out }) => out === 200).length;
  };
  assert.deepEqual([await outside(60, '198.51.100.7'), await outside(10, '198.51.100.8')], [30, 10]);
});

test('an app without a permanent ID has no keys', async () => {
  const keyOf = async (app) => (await worker.fetch(new Request(`https://site.test/api/apps/${app}/secrets/key`), {}, context())).status;
  assert.deepEqual([await keyOf('probe'), await keyOf('other')], [403, 404]);
});

test('an app reads as itself, by its own permissions, and nothing outside its own request', async (t) => {
  t.mock.method(console, 'log', () => {});
  const env = { CONTENT: d1() };
  const storage = openStorage(d1Connection(env.CONTENT));
  await storage.setup();
  await storage.save(
    { kind: 'account', id: 'u5n2' },
    ['Message', 'UpdateAction', 'Person'].map((type) => ({ document: { '@type': type, '@id': `${type}1` }, openedAt: null })),
  );
  const got = async (app) => (await worker.fetch(new Request(`https://site.test/api/${app}/reads`), env, context())).json();
  assert.deepEqual(await got('probe'), { own: 1, claimed: 0, other: 0, outside: 'denied' });
  assert.deepEqual(await got('other'), { own: 0, claimed: 0, other: 0, outside: 'denied' });
});

test('an app saves as itself, and nothing on an installation whose repository it cannot check', async (t) => {
  t.mock.method(console, 'log', () => {});
  const env = { CONTENT: d1() };
  const storage = openStorage(d1Connection(env.CONTENT));
  await storage.setup();
  const save = async (app, site) => (await site.fetch(new Request(`https://site.test/api/${app}/save`), env, context())).json();
  assert.deepEqual(await save('probe', fallingBack), ['failed', 'denied']);
  assert.deepEqual(await save('other', worker), ['denied', 'denied']);
  assert.deepEqual(await save('probe', worker), ['ok', 'denied']);
  const revisions = await storage.history({ kind: 'account' }, 'Eventsaved');
  assert.deepEqual([revisions.length, revisions[0].savedBy], [1, 'app:app_7c1e4a9b2d5f8036']);
});

test('an app with the media permission uploads as itself, and only to a site with a database and a file storage', async (t) => {
  t.mock.method(console, 'log', () => {});
  const kept = [];
  const env = { CONTENT: d1(), MEDIA: { put: async (path) => kept.push(path), delete: async () => {} } };
  const storage = openStorage(d1Connection(env.CONTENT));
  await storage.setup();
  const body = readFileSync(new URL('../demo/public/apple-touch-icon.png', import.meta.url));
  const upload = async (app, site, bindings) =>
    (await site.fetch(new Request(`https://site.test/api/${app}/upload`, { method: 'POST', body }), bindings, context())).json();
  assert.equal((await upload('other', worker, env)).error.code, 'denied');
  assert.equal((await upload('probe', worker, { CONTENT: env.CONTENT })).error.code, 'failed');
  assert.equal((await upload('probe', github, env)).error.code, 'failed');
  assert.deepEqual(kept, []);
  const errors = t.mock.method(console, 'error', () => {});
  const down = { ...env, MEDIA: { put: async () => Promise.reject(new Error('bucket morpheme-media')), delete: async () => {} } };
  const failed = await upload('probe', worker, down);
  assert.deepEqual([failed.error.code, /bucket/.test(failed.error.message)], ['failed', false]);
  assert.match(errors.mock.calls[0].arguments[0], /"app":"probe".*bucket/);
  const { value } = await upload('probe', worker, env);
  assert.deepEqual([`/media/${kept}`, value.creativeWorkStatus], [value.contentUrl, 'Draft']);
  const [revision] = await storage.history({ kind: 'account' }, value['@id']);
  assert.equal(revision.savedBy, 'app:app_7c1e4a9b2d5f8036');
});

test('on a site without a database, an app’s save is one commit to the repository, and needs its token', async (t) => {
  t.mock.method(console, 'log', () => {});
  const commits = [];
  let moved = false;
  t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
    const { query, variables } = JSON.parse(body);
    if (query.includes('createCommitOnBranch')) {
      if (moved) return Response.json({ errors: [{ message: 'Expected branch to point to c1' }] });
      commits.push(variables.input);
      const file = { oid: 'b1', object: { isBinary: false } };
      return Response.json({ data: { createCommitOnBranch: { commit: { oid: 'c2', tree: { oid: 't2' }, f0: file } } } });
    }
    const target = { oid: 'c1', tree: { oid: 't1' }, history: { nodes: [], pageInfo: { hasNextPage: false } } };
    return Response.json({ data: { repository: { ref: { target }, t0: { entries: [] } } } });
  });
  const save = async (env) => (await github.fetch(new Request('https://site.test/api/probe/save'), env, context())).json();
  assert.deepEqual(await save({}), ['failed', 'denied']);
  assert.deepEqual(await save({ GITHUB_PUBLISH_TOKEN: 'key' }), ['ok', 'denied']);
  assert.deepEqual(
    commits.map((commit) => [commit.message.headline, commit.fileChanges.additions.map((file) => file.path)]),
    [['Save from the app probe', ['src/drafts/data/events/Eventsaved.json']]],
  );
  moved = true;
  assert.deepEqual(await save({ GITHUB_PUBLISH_TOKEN: 'key' }), ['failed', 'denied']);
});

test('an app that crashes, answers nothing or is too slow gives an error that says nothing', async (t) => {
  t.mock.method(console, 'error', () => {});
  for (const path of ['/crash', '/nothing']) {
    const answer = await ask(path);
    assert.deepEqual([answer.status, await answer.json()], [500, { error: 'app failed' }]);
  }
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(globalThis, 'fetch', () => new Promise(() => {}));
  const slow = ask('/slow');
  const noAnswerFromGitHub = ask('/', {
    headers: { 'cf-connecting-ip': '198.51.100.9', cookie: 'editor_session=new', 'sec-fetch-site': 'same-origin' },
  });
  t.mock.timers.tick(30_000);
  assert.deepEqual([(await slow).status, (await noAnswerFromGitHub).status], [500, 500]);
});

test('what fails for an app is kept without its error, and a call that works or a conflict writes nothing', async (t) => {
  for (const method of ['log', 'error']) t.mock.method(console, method, () => {});
  let status = 200;
  t.mock.method(globalThis, 'fetch', async () => new Response('private detail', { status }));
  const env = { CONTENT: d1() };
  await openStorage(d1Connection(env.CONTENT)).setup();
  const failures = async () => {
    const rows = await d1Connection(env.CONTENT).run('SELECT * FROM failures');
    assert.doesNotMatch(JSON.stringify(rows), /private detail|late crash/);
    return rows.map(({ app, contract, operation, host, result }) => [app, contract, operation, host, result].join(' ')).sort();
  };
  const run = async (site, path) => {
    const ctx = context();
    await (await site.fetch(new Request(`https://site.test/api/probe${path}`), env, ctx)).text();
    for (const work of ctx.waiting) await work;
  };
  const APP = 'app_7c1e4a9b2d5f8036';
  await run(worker, '/reads');
  assert.deepEqual(await failures(), []);
  await run(worker, '/save');
  await run(worker, '/save');
  assert.deepEqual(await failures(), [`${APP} storage save  denied`]);
  status = 500;
  await run(worker, '/');
  await run(worker, '/crash');
  await run(github, '/crash');
  assert.deepEqual(await failures(), [
    `${APP} api fetch api.example.com failed`,
    `${APP} app fetch  failed`,
    `${APP} app waitUntil  failed`,
    `${APP} storage save  denied`,
  ]);
});

test('the scheduled run gives an app only the helpers, keeps one that crashes, and deletes failures after 30 days', async (t) => {
  const errors = t.mock.method(console, 'error', () => {});
  const env = { CONTENT: d1() };
  const connection = d1Connection(env.CONTENT);
  await openStorage(connection).setup();
  await connection.run("INSERT INTO failures VALUES ('app_old', 'api', 'fetch', '', 'failed', '2020-01-01T00:00:00.000Z')");
  const ctx = context();
  await worker.scheduled({ cron: '7 * * * *' }, env, ctx);
  for (const work of ctx.waiting) await work;
  assert.deepEqual(
    (await connection.run('SELECT app, operation FROM failures')).map(({ app, operation }) => [app, operation]),
    [['app_2b6d9e1f4a7c3058', 'scheduled']],
  );
  assert.deepEqual(globalThis.scheduledGot, [HELPERS, false]);
  assert.ok(errors.mock.calls.some((call) => /"app":"broken","operation":"scheduled"/.test(call.arguments[0])));
});

test('the run each minute starts the tasks an app saved or has on a schedule, as that app, and a task that crashes is kept', async (t) => {
  t.mock.method(console, 'log', () => {});
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 500 }));
  const env = { CONTENT: d1() };
  await openStorage(d1Connection(env.CONTENT)).setup();
  globalThis.tasksGot = [];
  const scheduledTime = new Date(Date.now() - 1000).toISOString();
  const later = (site) => site.fetch(new Request(`https://site.test/api/probe/later?at=${scheduledTime}`), env, context());
  const saved = await (await later(worker)).json();
  assert.deepEqual(saved.value.map(({ name }) => name).sort(), ['crash', 'remind']);
  const ctx = context();
  await worker.scheduled({ cron: '* * * * *' }, env, ctx);
  await Promise.all(ctx.waiting);
  const [remind, sync] = globalThis.tasksGot.sort(([a], [b]) => a.name.localeCompare(b.name));
  assert.deepEqual(remind, [{ name: 'remind', scheduledTime, data: { booking: 'b4m9' } }, HELPERS, true]);
  assert.deepEqual([sync[0].name, sync[0].data], ['sync', null]);
  assert.deepEqual(await d1Connection(env.CONTENT).run("SELECT owner, name FROM tasks WHERE owner LIKE 'app_%' ORDER BY owner"), [
    { owner: 'app_7c1e4a9b2d5f8036', name: 'crash' },
    { owner: 'app_7c1e4a9b2d5f8036/schedule', name: 'sync' },
  ]);
  const kept = await d1Connection(env.CONTENT).run("SELECT contract, operation, result FROM failures WHERE contract = 'app'");
  assert.deepEqual(kept, [{ contract: 'app', operation: 'task', result: 'failed' }]);
  assert.equal((await (await later(github)).json()).error.code, 'failed');
});
