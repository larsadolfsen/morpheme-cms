import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, mock, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { newQuickJSWASMModule } from 'quickjs-emscripten';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(join(root, 'demo/src', file), 'utf8');

const outfile = join(mkdtempSync(join(tmpdir(), 'demo-sandbox-')), 'app.mjs');
await build({
  stdin: {
    contents: `export { default as plain } from './demo/src/apps/host-check/worker.js';
export { sandboxed } from './demo/src/sandbox/sandboxed.js';
export { api } from './lib/gateway/api.mjs';`,
    resolveDir: root,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  alias: { '@morphemecms/cms/gateway': './gateway.js', '@morphemecms/cms/lib': './lib' },
  outfile,
});
const { plain, sandboxed, api } = await import(pathToFileURL(outfile).href);

const inSandbox = (code, parts) =>
  sandboxed({
    load: () => newQuickJSWASMModule(),
    code,
    entry: read('sandbox/entry.js'),
    gatewayCode: read('sandbox/gateway.js'),
    ...parts,
  });

const context = { mayEdit: async () => true, waitUntil: () => {}, mcp: { call: async () => ({}) }, notify: async () => {} };

async function answerOf(app, headers = {}) {
  const asked = [];
  const send = mock.method(globalThis, 'fetch', async (url) => (asked.push(String(url)), new Response('hello')));
  const storage = async (operation, ...args) => {
    asked.push([operation, ...args]);
    const known = operation === 'save' ? args[0][0].document['@type'] === 'BlogPosting' : args[0].type === 'SiteNavigationElement';
    return known
      ? { ok: true, value: [{ creativeWorkStatus: 'Published' }] }
      : { ok: false, error: { code: 'denied', message: 'Not listed.' } };
  };
  try {
    const request = new Request('https://site.example/api/host-check/', { headers });
    const response = await api.runAs('host-check', { hosts: ['example.com'], storage }, () => app.fetch(request, context));
    return { asked, status: response.status, headers: Object.fromEntries(response.headers), body: await response.json() };
  } finally {
    send.mock.restore();
  }
}

const answers = (code) => answerOf(inSandbox(`export default { async fetch(request, context) { ${code} } };`));

describe("an app's server code in the sandbox", () => {
  test('Host check gives the same answer, with the same calls, reads and saves', async () => {
    const outside = await answerOf(plain);
    assert.equal(outside.asked.length, 6);
    assert.deepEqual(await answerOf(inSandbox(read('apps/host-check/worker.js'))), outside);
  });

  test('an endless loop is stopped while the clock stands still, as it does on Cloudflare', async () => {
    mock.timers.enable({ apis: ['Date'] });
    try {
      const tooManySteps = /^Error: timeout: the code took too many steps$/;
      await assert.rejects(answers('for (;;);'), tooManySteps);
      await assert.rejects(answers('for (;;) await null;'), tooManySteps);
      await assert.rejects(answers('const again = () => Promise.resolve().then(again); return again();'), tooManySteps);
    } finally {
      mock.timers.reset();
    }
  });

  test('code that uses too much memory is stopped, and the next call still answers', async () => {
    const app = inSandbox(`export default { async fetch(request) {
      for (const all = []; request.headers.get('x-fill'); ) all.push(new Uint8Array(1e6));
      return Response.json('hello');
    } };`);
    await assert.rejects(answerOf(app, { 'x-fill': 'yes' }), /^Error: memory: /);
    assert.equal((await answerOf(app)).body, 'hello');
  });

  test('a failed load is tried again at the next call', async () => {
    let loads = 0;
    const load = async () => (loads++ ? newQuickJSWASMModule() : Promise.reject(new Error('no memory')));
    const app = inSandbox("export default { fetch: () => Response.json('hello') };", { load });
    await assert.rejects(answerOf(app), /^Error: no memory$/);
    assert.equal((await answerOf(app)).body, 'hello');
  });

  test('work that fails after the answer is reported, as it is outside the sandbox', async () => {
    const code =
      "export default { fetch(request, context) { context.waitUntil(Promise.reject(new Error('late'))); return Response.json('hello'); } };";
    const waiting = [];
    const response = await inSandbox(code).fetch(new Request('https://site.example/'), {
      ...context,
      waitUntil: (work) => waiting.push(work),
    });
    assert.equal(await response.json(), 'hello');
    await assert.rejects(Promise.all(waiting), /^Error: late$/);
  });

  test('the code reaches no fetch, no environment and nothing an earlier call left behind', async () => {
    const app = inSandbox(`export default { async fetch() {
      const names = ['fetch', 'process', 'require', 'caches', 'WebSocket', 'navigator', 'left'].filter((name) => name in globalThis);
      globalThis.left = 'secret';
      const env = await import('cloudflare:workers').then(() => 'loaded', () => 'refused');
      return Response.json({ names, env });
    } };`);
    for (let call = 0; call < 2; call++) assert.deepEqual((await answerOf(app)).body, { names: [], env: 'refused' });
  });

  test('the sandbox passes on only the calls the gateway has', async () => {
    const entry = `export default async (request, helpers) => {
      const names = [['constructor', 'constructor'], ['api', 'toString'], ['media', 'upload']];
      const answers = await Promise.all(names.map((name) => helpers.gateway(...name, []).then(() => 'passed', () => 'refused')));
      return { body: JSON.stringify(answers), failed: [] };
    };`;
    assert.deepEqual((await answerOf(inSandbox('', { entry }))).body, ['refused', 'refused', 'refused']);
  });
});
