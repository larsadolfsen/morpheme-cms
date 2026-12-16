import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { API_LIMITS, openGateway } from './gateway.mjs';

const apps = { crm: { hosts: ['api.example-crm.com'], secrets: ['crmKey'] }, plugin: { hosts: [], secrets: [] } };
const json = (body, init = {}) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' }, ...init });

function setup(answer, extra = {}) {
  const sent = [];
  const lines = [];
  const gateway = openGateway({
    apps,
    secretOf: async (app, name) => (app === 'crm' && name === 'crmKey' ? 'sk-live-123' : null),
    send: async (url, init) => {
      sent.push({ url: String(url), ...init });
      return typeof answer === 'function' ? answer(url, init, sent.length) : answer;
    },
    log: (line) => lines.push(line),
    ...extra,
  });
  return { gateway, sent, lines, call: (app, request) => gateway.runAs(app, {}, () => gateway.api.fetch(request)) };
}

describe('gateway.api.fetch', () => {
  it('calls a declared host, adds the secret as a bearer token and returns the fixed shape', async () => {
    const { sent, call, lines } = setup(json({ id: 7 }));
    const answer = await call('crm', {
      host: 'api.example-crm.com',
      path: '/v1/contacts',
      method: 'POST',
      secret: 'crmKey',
      body: { email: 'a@b.c' },
    });
    assert.deepEqual([answer.ok, answer.status, answer.body], [true, 200, { id: 7 }]);
    assert.equal(sent[0].url, 'https://api.example-crm.com/v1/contacts');
    assert.equal(sent[0].headers.get('authorization'), 'Bearer sk-live-123');
    assert.equal(sent[0].body, '{"email":"a@b.c"}');
    assert.equal(JSON.parse(lines[0]).app, 'crm');
    assert.ok(!lines[0].includes('sk-live-123') && !lines[0].includes('a@b.c'));
  });

  it('refuses an undeclared host, a plugin, a secret the app has not declared and a call outside an app, without sending', async () => {
    const { gateway, sent, call } = setup(json({}));
    assert.equal((await call('crm', { host: 'evil.example', path: '/' })).error.code, 'denied');
    assert.equal((await call('plugin', { host: 'api.example-crm.com', path: '/' })).error.code, 'denied');
    assert.equal((await call('crm', { host: 'api.example-crm.com', path: '/', secret: 'other' })).error.code, 'denied');
    assert.equal((await gateway.api.fetch({ host: 'api.example-crm.com', path: '/' })).error.code, 'denied');
    assert.equal(sent.length, 0);
  });

  it('keeps the host: a path or a query value cannot change it, and Authorization and Cookie are refused', async () => {
    const { sent, call } = setup(json({}));
    for (const path of ['//evil.example/x', '/a?b=1', '/a#b', 'v1', '/a\\b']) {
      const answer = await call('crm', { host: 'api.example-crm.com', path });
      assert.ok(path === '//evil.example/x' ? answer.ok : answer.error.code === 'denied', path);
    }
    await call('crm', { host: 'api.example-crm.com', path: '/v1', query: { to: 'https://evil.example' } });
    assert.ok(sent.every((s) => new URL(s.url).host === 'api.example-crm.com'));
    for (const name of ['Authorization', 'cookie', 'Host'])
      assert.equal((await call('crm', { host: 'api.example-crm.com', path: '/', headers: { [name]: 'x' } })).error.code, 'denied');
  });

  it('follows no redirect off the host', async () => {
    const { sent, call } = setup((url, init, count) =>
      count === 1 ? new Response(null, { status: 302, headers: { location: 'https://evil.example/steal' } }) : json({}),
    );
    const answer = await call('crm', { host: 'api.example-crm.com', path: '/v1', secret: 'crmKey' });
    assert.equal(answer.error.code, 'denied');
    assert.equal(sent.length, 1);
  });

  it('returns failed with the service status and no Set-Cookie, and refuses an answer over the size limit', async () => {
    const down = setup(new Response('no', { status: 503, headers: { 'set-cookie': 'a=b' } }));
    const answer = await down.call('crm', { host: 'api.example-crm.com', path: '/' });
    assert.deepEqual([answer.ok, answer.status, answer.error.code, 'set-cookie' in answer.headers], [false, 503, 'failed', false]);
    const big = setup(new Response('x'.repeat(API_LIMITS.responseBytes + 1)));
    assert.equal((await big.call('crm', { host: 'api.example-crm.com', path: '/' })).error.code, 'failed');
  });

  it('returns rate-limited without sending once an app is over its limit for a host', async () => {
    const { sent, call } = setup(() => json({}));
    for (let i = 0; i < API_LIMITS.callsPerMinute; i++) await call('crm', { host: 'api.example-crm.com', path: '/' });
    assert.equal((await call('crm', { host: 'api.example-crm.com', path: '/' })).error.code, 'rate-limited');
    assert.equal(sent.length, API_LIMITS.callsPerMinute);
  });
});
