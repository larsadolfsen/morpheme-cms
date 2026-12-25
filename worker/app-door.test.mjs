import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const SITE = `
import { api } from ${JSON.stringify(fileURLToPath(new URL('../lib/gateway/api.mjs', import.meta.url)))};

export const apps = { installed: ['probe', 'broken'] }, appTexts = {}, contact = {}, standard = {}, moved = {};
export const oldAddresses = { ids: {}, paths: {} };
export const appHosts = { probe: ['api.example.com'] };

const probe = {
  async fetch(request, context, ...more) {
    const path = new URL(request.url).pathname;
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
};

export const appWorkers = { probe, broken: { scheduled: () => { throw new Error('crash'); } } };
`;

const HELPERS = ['mayEdit', 'waitUntil', 'mcp', 'notify'];
let worker;

before(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'app-door-'));
  writeFileSync(join(dir, 'config.js'), "export const config = { repo: { owner: 'o', name: 'n', branch: 'main' } };");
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
  worker = (await import(pathToFileURL(outfile).href)).default;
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

test('an app that crashes, answers nothing or is too slow gives an error that says nothing', async (t) => {
  t.mock.method(console, 'error', () => {});
  for (const path of ['/crash', '/nothing']) {
    const answer = await ask(path);
    assert.deepEqual([answer.status, await answer.json()], [500, { error: 'app failed' }]);
  }
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const slow = ask('/slow');
  t.mock.timers.tick(30_000);
  assert.equal((await slow).status, 500);
});

test('the scheduled run gives an app only the helpers, and one that crashes stops nothing', async (t) => {
  const errors = t.mock.method(console, 'error', () => {});
  const ctx = context();
  await worker.scheduled({ cron: '7 * * * *' }, {}, ctx);
  await Promise.all(ctx.waiting);
  assert.deepEqual(globalThis.scheduledGot, [HELPERS, false]);
  assert.ok(errors.mock.calls.some((call) => /"app":"broken","operation":"scheduled"/.test(call.arguments[0])));
});
