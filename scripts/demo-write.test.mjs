import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { demoDocuments } from '../demo/src/demoDocuments.js';
import { demoWrite } from '../demo/src/demoWrite.js';
import { workerModules } from './worker-modules.mjs';

const KEY = 'a-long-random-key-for-the-test-0123456789';

describe("the demo's save with a key", () => {
  const calls = [];
  const clock = { at: 1_700_000_000_000 };
  const write = demoWrite({
    handleContent: async (request, env, ctx, options) => (
      calls.push({ url: request.url, options, may: await options.mayEdit() }),
      new Response('ok')
    ),
    now: () => clock.at,
  });
  const env = { DEMO_WRITE_KEY: KEY };
  const login = (key, headers = {}) =>
    write(new Request('https://demo.test/demo/write-login', { method: 'POST', headers, body: new URLSearchParams({ key }) }), env, {});
  const content = (cookie, init = {}) =>
    write(
      new Request('https://demo.test/api/content/save', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: '{}',
        ...init,
      }),
      env,
      {},
    );
  const cookieOf = async () => (await login(KEY)).headers.get('set-cookie').split(';')[0];

  test('with no secret bound it answers nothing, and the Worker goes on', async () => {
    assert.equal(await write(new Request('https://demo.test/demo/write-login'), {}, {}), null);
    assert.equal(await write(new Request('https://demo.test/api/content/head'), { DEMO_WRITE_KEY: '' }, {}), null);
  });

  test('a wrong key gets no cookie; the right key gets an HttpOnly, Secure, SameSite=Strict one', async () => {
    const wrong = await login('nope');
    assert.equal(wrong.status, 401);
    assert.equal(wrong.headers.get('set-cookie'), null);
    const right = await login(KEY);
    assert.equal(right.status, 303);
    assert.match(
      right.headers.get('set-cookie'),
      /^demo_write=\d+\.[0-9a-f]{64}; Path=\/api\/content\/; Max-Age=28800; HttpOnly; Secure; SameSite=Strict$/,
    );
    assert.equal((await login(KEY, { 'sec-fetch-site': 'cross-site' })).status, 403);
  });

  test('a signed-in request goes to the content route as the writer demo; the others are left alone', async () => {
    const cookie = await cookieOf();
    assert.equal((await content(cookie)).status, 200);
    assert.deepEqual(calls.at(-1).options.writer, { kind: 'account', id: 'demo' });
    assert.deepEqual(calls.at(-1).may, { push: true });
    assert.equal(await content(''), null);
    assert.equal(await content(`${cookie.slice(0, -1)}0`), null);
    clock.at += 9 * 60 * 60 * 1000;
    assert.equal(await content(cookie), null);
    clock.at -= 9 * 60 * 60 * 1000;
  });

  test('only an upload may send a form, and only from the same origin', async () => {
    const cookie = await cookieOf();
    const send = (path, headers = {}) => {
      const body = new FormData();
      body.set('file', new File(['a'], 'a.png'));
      return write(
        new Request(`https://demo.test/api/content/${path}`, { method: 'POST', headers: { cookie, ...headers }, body }),
        env,
        {},
      );
    };
    assert.equal((await send('upload', { 'sec-fetch-site': 'same-origin' })).status, 200);
    assert.equal((await send('upload', { 'sec-fetch-site': 'cross-site' })).status, 403);
    assert.equal((await send('save', { 'sec-fetch-site': 'same-origin' })).status, 415);
  });

  test('a write needs a JSON body and the same origin', async () => {
    const cookie = await cookieOf();
    assert.equal((await content(cookie, { headers: { cookie, 'content-type': 'text/plain' } })).status, 415);
    assert.equal(
      (await content(cookie, { headers: { cookie, 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' } })).status,
      403,
    );
  });
});

test('a visitor who is not signed in lists their own menus, and a new one comes back as a file to keep', async () => {
  const [{ handleContent }] = await workerModules('editor-content.js');
  const menu = (id, name) => JSON.stringify({ '@graph': [{ '@type': 'SiteNavigationElement', '@id': id, name, hasPart: [] }] });
  const manifest = { files: [{ path: 'src/data/menus/menu.json', text: menu('menu', 'Main menu') }] };
  const env = { ASSETS: { fetch: async () => Response.json(manifest) } };
  const ask = async (input, saves) => {
    const request = new Request('https://demo.test/demo/documents', { method: 'POST', body: JSON.stringify({ input, saves }) });
    return (await demoDocuments({ handleContent })(request, env, {})).json();
  };
  const made = await ask({ type: 'SiteNavigationElement', action: 'create', name: 'Footer links' });
  assert.deepEqual(
    made.changes.map((change) => change.path),
    [`src/drafts/data/menus/${made.id}.json`],
  );
  const { menus } = await ask({ type: 'SiteNavigationElement', action: 'list' }, { [made.changes[0].path]: made.changes[0].text });
  assert.deepEqual(menus.map((found) => found.name).sort(), ['Footer links', 'Main menu']);
});
