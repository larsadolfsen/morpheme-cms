import assert from 'node:assert/strict';
import { test } from 'node:test';
import { d1 } from './fixtures/d1.mjs';
import { openApi } from '../lib/gateway/api.mjs';
import { secretsOf } from './app-secrets.js';
import { store } from './mcp-store.js';
import { callTool, handleMcpClient, MAX_BYTES, optionsOf, seal } from './mcp-client.js';

const fakeDb = d1;

const rows = (e) => e.CONSENT.db.prepare('SELECT * FROM mcp_app_connections').all();

const decl = { server: 'https://mcp.example.com/mcp', auth: 'token', tools: ['lists', 'subscribe'] };
const lists = [
  { id: 'a1', name: 'Newsletter' },
  { id: 'b2', name: 'Offers' },
];
const rpcReply = (id, result) =>
  new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), { headers: { 'content-type': 'application/json', 'mcp-session-id': 's1' } });

function fixture({ big = false, slow = false, redirect = false, status = 200, seen = [] } = {}) {
  const ask = async (url, init = {}) => {
    seen.push({ url, auth: init.headers?.authorization, redirect: init.redirect });
    if (new URL(url).host !== 'mcp.example.com') return new Response('{}', { status: 404 });
    if (status !== 200) return new Response('no', { status });
    if (redirect) return new Response(null, { status: 302, headers: { location: 'https://evil.example.net/' } });
    const body = JSON.parse(init.body);
    if (body.method === 'initialize') return rpcReply(body.id, { protocolVersion: '2025-11-25', capabilities: {} });
    if (body.method === 'notifications/initialized') return new Response(null, { status: 202 });
    if (slow) {
      assert.ok(init.signal instanceof AbortSignal);
      throw Object.assign(new Error('timed out'), { name: 'TimeoutError' });
    }
    if (big) return rpcReply(body.id, { content: [{ type: 'text', text: JSON.stringify({ lists: lists, pad: 'x'.repeat(MAX_BYTES) }) }] });
    return rpcReply(body.id, { content: [{ type: 'text', text: JSON.stringify({ lists }) }] });
  };
  return ask;
}

const env = (extra = {}) => ({ CONSENT: fakeDb(), MCP_VAULT_KEY: 'test-vault-key', ...extra });
const may = { read: true, push: true };
const deps = (ask, mcp = { news: decl }, access = async () => may) => ({ mcp, access, ask, idOf: (folder) => folder });
const req = (path, init) => new Request(`https://site.test/api/mcp-client/${path}`, init);
const connect = (e, ask, token = 'secret-token-123') =>
  handleMcpClient(req('news', { method: 'POST', body: JSON.stringify({ token }) }), e, deps(ask));

test('a field lists the items of a tool, and the browser sees no credential', async () => {
  const e = env();
  const ask = fixture();
  const res = await connect(e, ask);
  const first = await res.clone().json();
  assert.ok(!first.error, JSON.stringify(first));
  assert.deepEqual(Object.keys(await res.json()).sort(), ['auth', 'connected', 'host', 'needsSignIn', 'tools']);
  const opts = await handleMcpClient(req('news/options?tool=lists&label=name&value=id'), e, deps(ask));
  assert.deepEqual(await opts.json(), [
    { label: 'Newsletter', value: 'a1' },
    { label: 'Offers', value: 'b2' },
  ]);
  const text = JSON.stringify(rows(e));
  assert.ok(!text.includes('secret-token-123'), 'encrypted at rest');
  assert.equal(await secretsOf(e, 'news', ['token'], decl).secretOf('token'), 'secret-token-123');
  const state = await (await handleMcpClient(req('news'), e, deps(ask))).text();
  assert.ok(!state.includes('secret-token-123'));
});

test('a token goes only to the connector\u2019s own server, and never back to the app', async () => {
  const e = env();
  await connect(e, fixture());
  const sent = [];
  const api = openApi({ send: async (url) => (sent.push(String(url)), new Response('ok')), log: () => {} });
  const own = 'mcp.example.com';
  const send = (request) =>
    api.runAs('news', { hosts: [own, 'other.example.com'], ...secretsOf(e, 'news', ['token'], decl) }, () => api.fetch(request));
  assert.equal((await send({ host: 'other.example.com', path: '/', secret: 'token' })).error?.code, 'denied');
  const request = { host: own, path: '/', secret: 'token' };
  const answer = send(request);
  request.host = 'other.example.com';
  assert.equal((await answer).ok, true);
  assert.deepEqual(sent, [`https://${own}/`]);

  const lists = fixture();
  const echo = async (url, init) =>
    JSON.parse(init.body).method === 'tools/call'
      ? rpcReply(2, { content: [{ type: 'text', text: JSON.stringify({ got: init.headers.authorization }) }] })
      : lists(url, init);
  await assert.rejects(callTool(e, 'news', decl, 'lists', {}, echo), /holds the token/);
});

test('an unlisted tool is refused before any request', async () => {
  const e = env();
  const seen = [];
  await connect(e, fixture({ seen }));
  seen.length = 0;
  const res = await handleMcpClient(req('news/options?tool=delete_all&label=name&value=id'), e, deps(fixture({ seen })));
  assert.equal(res.status, 403);
  assert.equal(seen.length, 0);
});

test('a redirect to another host is refused, and none is followed', async () => {
  const e = env();
  await connect(e, fixture());
  const seen = [];
  const res = await handleMcpClient(req('news/options?tool=lists&label=name&value=id'), e, deps(fixture({ redirect: true, seen })));
  assert.equal(res.status, 502);
  assert.ok(seen.every((s) => s.redirect === 'manual' && !s.url.includes('evil')));
});

test('a server on another host than the declared one cannot be reached; http is refused', async () => {
  const e = env();
  await connect(e, fixture());
  await assert.rejects(callTool(e, 'news', { ...decl, server: 'http://mcp.example.com/mcp' }, 'lists', {}, fixture()), /not https/);
  const seen = [];
  await callTool(e, 'news', decl, 'lists', {}, fixture({ seen }));
  assert.ok(seen.every((s) => new URL(s.url).host === 'mcp.example.com'));
});

test('a connector whose server changed asks for its sign-in again', async () => {
  const e = env();
  const moved = { ...decl, server: 'https://mcp.example.net/mcp' };
  const seen = [];
  await connect(e, fixture());
  await assert.rejects(callTool(e, 'news', moved, 'lists', {}, fixture({ seen })), /needs sign-in/);
  assert.deepEqual(seen, []);
  assert.equal(await secretsOf(e, 'news', ['token'], moved).secretOf('token'), null);
  const state = await (await handleMcpClient(req('news'), e, deps(fixture(), { news: moved }))).json();
  assert.deepEqual([state.connected, state.needsSignIn], [false, true]);
});

test('a result over 256 KB is an error, not a cut result', async () => {
  const e = env();
  await connect(e, fixture());
  await assert.rejects(callTool(e, 'news', decl, 'lists', {}, fixture({ big: true })), /too big/);
});

test('a call over 10 seconds is an error', async () => {
  const e = env();
  await connect(e, fixture());
  await assert.rejects(callTool(e, 'news', decl, 'lists', {}, fixture({ slow: true })), /timeout/);
});

test('a refresh that fails marks Needs sign-in', async () => {
  const e = env();
  const oauth = { server: decl.server, auth: 'oauth', tools: ['lists'] };
  await handleMcpClient(req('news'), e, deps(fixture(), { news: oauth }));
  await e.CONSENT.prepare('INSERT OR REPLACE INTO mcp_app_connections (app, secret, state, connected) VALUES (?, ?, ?, ?)')
    .bind(
      'news',
      await seal(e, {
        kind: 'oauth',
        origin: 'https://mcp.example.com',
        access: 'old',
        refresh: 'r',
        expires: Date.now() - 1000,
        clientId: 'c',
        tokenEndpoint: 'https://auth.example.com/token',
      }),
      'ok',
      'now',
    )
    .run();
  const ask = async (url) => (new URL(url).host === 'auth.example.com' ? new Response('{}', { status: 400 }) : fixture()(url));
  await assert.rejects(callTool(e, 'news', oauth, 'lists', {}, ask), /needs sign-in/);
  const state = await (await handleMcpClient(req('news'), e, deps(ask, { news: oauth }))).json();
  assert.deepEqual([state.connected, state.needsSignIn], [false, true]);
});

test('a refresh that works keeps the new token', async () => {
  const e = env();
  const oauth = { server: decl.server, auth: 'oauth', tools: ['lists'] };
  await handleMcpClient(req('news'), e, deps(fixture(), { news: oauth }));
  await e.CONSENT.prepare('INSERT OR REPLACE INTO mcp_app_connections (app, secret, state, connected) VALUES (?, ?, ?, ?)')
    .bind(
      'news',
      await seal(e, {
        kind: 'oauth',
        origin: 'https://mcp.example.com',
        access: 'old',
        refresh: 'r',
        expires: Date.now() - 1000,
        clientId: 'c',
        tokenEndpoint: 'https://auth.example.com/token',
      }),
      'ok',
      'now',
    )
    .run();
  const seen = [];
  const mcp = fixture({ seen });
  const ask = async (url, init) =>
    new URL(url).host === 'auth.example.com' ? new Response(JSON.stringify({ access_token: 'new', expires_in: 3600 })) : mcp(url, init);
  await callTool(e, 'news', oauth, 'lists', {}, ask);
  assert.equal(seen[0].auth, 'Bearer new');
});

test('disconnect deletes the credentials', async () => {
  const e = env();
  const ask = fixture();
  await connect(e, ask);
  assert.equal(rows(e).length, 1);
  const res = await handleMcpClient(req('news', { method: 'DELETE' }), e, deps(ask));
  assert.equal((await res.json()).connected, false);
  assert.equal(rows(e).length, 0);
});

test('signed out and read-only senders cannot connect', async () => {
  const e = env();
  assert.equal(
    (
      await handleMcpClient(
        req('news'),
        e,
        deps(fixture(), undefined, async () => null),
      )
    ).status,
    401,
  );
  const readOnly = async () => ({ read: true, push: false });
  assert.equal((await handleMcpClient(req('news', { method: 'POST', body: '{}' }), e, deps(fixture(), undefined, readOnly))).status, 403);
  assert.equal((await handleMcpClient(req('news'), e, deps(fixture(), undefined, readOnly))).status, 200);
});

test('without MCP_VAULT_KEY nothing is kept', async () => {
  const e = env({ MCP_VAULT_KEY: undefined });
  const res = await connect(e, fixture());
  assert.equal(res.status, 503);
  assert.equal(rows(e).length, 0);
});

test('oauth: sign-in starts at the service, the callback keeps tokens encrypted and ends back at the app', async () => {
  const e = env();
  const oauth = { server: decl.server, auth: 'oauth', tools: ['lists'] };
  const ask = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === '/.well-known/oauth-protected-resource') return new Response('{}', { status: 404 });
    if (u.pathname === '/.well-known/oauth-authorization-server')
      return new Response(
        JSON.stringify({
          authorization_endpoint: 'https://mcp.example.com/authorize',
          token_endpoint: 'https://mcp.example.com/token',
          registration_endpoint: 'https://mcp.example.com/register',
        }),
      );
    if (u.pathname === '/register') return new Response(JSON.stringify({ client_id: 'cid' }), { status: 201 });
    if (u.pathname === '/token') {
      assert.match(init.body, /code_verifier=/);
      return new Response(JSON.stringify({ access_token: 'access-xyz', refresh_token: 'refresh-xyz', expires_in: 3600 }));
    }
    return fixture()(url, init);
  };
  const own = { ...deps(ask, { news: oauth }), idOf: () => 'app_7c1e4a9b2d5f8036' };
  const started = await (await handleMcpClient(req('news', { method: 'POST' }), e, own)).json();
  const to = new URL(started.url);
  assert.equal(to.searchParams.get('code_challenge_method'), 'S256');
  const done = await handleMcpClient(req(`callback?code=abc&state=${to.searchParams.get('state')}`), e, own);
  assert.equal(done.status, 302);
  assert.equal(done.headers.get('location'), 'https://site.test/editor/#apps/news');
  const kept = JSON.stringify(rows(e));
  assert.ok(!kept.includes('access-xyz') && !kept.includes('refresh-xyz'));
  assert.equal((await (await handleMcpClient(req('news'), e, own)).json()).connected, true);
  assert.equal((await handleMcpClient(req('callback?code=abc&state=nope'), e, own)).status, 400);
});

test('optionsOf takes a list or the first list in an object', () => {
  assert.deepEqual(optionsOf([{ i: 1, n: 'x' }], 'n', 'i'), [{ label: 'x', value: '1' }]);
  assert.deepEqual(optionsOf({ ok: true, items: [{ i: 1, n: 'x' }, { n: 'no id' }] }, 'n', 'i'), [{ label: 'x', value: '1' }]);
  assert.throws(() => optionsOf({ ok: true }, 'n', 'i'), /no list/);
});

test("its tables live beside the assistants' tables (worker/mcp-store.js) in one database, with one vault key", async () => {
  const e = env();
  const mine = store(e);
  await (await mine).keepGitHubToken('1', 'gh-token');
  await connect(e, fixture());
  const names = e.CONSENT.db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((r) => r.name);
  assert.ok(names.includes('mcp_vault') && names.includes('mcp_connections') && names.includes('mcp_app_connections'));
  assert.equal(await (await mine).gitHubToken('1'), 'gh-token');
  assert.equal((await handleMcpClient(req('news'), e, deps(fixture()))).status, 200);
});
