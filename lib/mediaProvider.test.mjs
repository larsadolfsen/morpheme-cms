import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { openGateway } from './gateway.mjs';
import { manifestProblems } from './appManifest.mjs';
import { mediaProviderDeclProblems, mediaRequest, mediaTransform } from './mediaProvider.mjs';

const provider = () => ({
  hosts: ['api.example-files.com', 'cdn.example-files.com'],
  auth: { type: 'credentials' },
  requests: {
    put: {
      method: 'PUT',
      url: 'https://api.example-files.com/v1/files/{path}',
      headers: { Authorization: 'Bearer {token}', 'Content-Type': '{contentType}' },
    },
    delete: { method: 'DELETE', url: 'https://api.example-files.com/v1/files/{path}', headers: { Authorization: 'Bearer {token}' } },
    list: {
      method: 'GET',
      url: 'https://api.example-files.com/v1/files?prefix={path}',
      headers: { Authorization: 'Bearer {token}' },
      entries: 'files',
      path: 'name',
      size: 'size',
    },
  },
  address: 'https://cdn.example-files.com/{path}',
  transform: 'https://cdn.example-files.com/{path}?w={width}&f={format}',
});
const manifest = (extra = {}) => ({
  role: 'connector',
  job: 'media-provider',
  mediaProvider: provider(),
  settings: { fields: [{ name: 'token', type: 'text', secret: true }], values: {} },
  ...extra,
});
const problems = (m) => mediaProviderDeclProblems(m, ['token']);

describe('the media-provider job', () => {
  it('accepts a declared provider', () => assert.deepEqual(problems(manifest()), []));

  it('refuses what could send a file or the token somewhere else', () => {
    const swap = (change) => {
      const decl = provider();
      change(decl);
      return problems(manifest({ mediaProvider: decl })).join(' ');
    };
    assert.match(
      swap((d) => (d.requests.put.url = 'https://evil.example/{path}')),
      /evil\.example.*not in "hosts"/,
    );
    assert.match(
      swap((d) => (d.requests.put.url = 'https://{path}.example-files.com/x')),
      /placeholder in the host/,
    );
    assert.match(
      swap((d) => (d.requests.list.url = 'https://api.example-files.com/?t={token}')),
      /placeholder \{token\}/,
    );
    assert.match(
      swap((d) => (d.requests.delete.body = '{"t":"{token}"}')),
      /credential goes in a header/,
    );
    assert.match(
      swap((d) => (d.requests.put.body = '{path}')),
      /the body is the file/,
    );
    assert.match(
      swap((d) => (d.address = 'https://evil.example/{path}')),
      /evil\.example/,
    );
    assert.match(
      swap((d) => (d.auth = { type: 'oauth2' })),
      /credentials/,
    );
    assert.match(problems(manifest({ role: 'plugin' })).join(' '), /connector/);
    assert.match(problems({ ...manifest(), job: undefined }).join(' '), /needs the key "job"/);
  });

  it('is checked with the rest of app.json: needs a secret token field and no code', () => {
    const base = {
      api: 8,
      label: 'Files',
      publisher: 'Example',
      license: 'MIT',
      icon: 'folder',
      hint: 'Files',
      version: '1.0.0',
      ...manifest(),
    };
    assert.deepEqual(manifestProblems(base, ['app.json']), []);
    assert.match(manifestProblems({ ...base, settings: undefined }, ['app.json']).join(' '), /field named "token"/);
    assert.match(manifestProblems(base, ['app.json', 'worker.js']).join(' '), /runs no code, but it has worker\.js/);
  });
});

describe('gateway.media', () => {
  const setup = (answer, extra = {}) => {
    const sent = [];
    const lines = [];
    const gateway = openGateway({
      apps: {},
      media: { app: 'example-files', provider: provider() },
      secretOf: async (app, name) => (app === 'example-files' && name === 'token' ? 'tok-123' : null),
      send: async (url, init) => (sent.push({ url: String(url), ...init }), typeof answer === 'function' ? answer(url, init) : answer),
      log: (line) => lines.push(line),
      ...extra,
    });
    return { gateway, sent, lines, site: (work) => gateway.runAsSite({}, work) };
  };

  it('puts, lists and deletes through the declared requests, with the token only in the header', async () => {
    const { gateway, sent, lines, site } = setup(
      () =>
        new Response(
          JSON.stringify({
            files: [
              { name: 'a/b.webp', size: 12 },
              { name: '../x', size: 1 },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        ),
    );
    const put = await site(() => gateway.media.put({ path: 'a/b.webp', bytes: new Uint8Array([1, 2]), contentType: 'image/webp' }));
    assert.deepEqual([put.ok, put.path], [true, 'a/b.webp']);
    assert.equal(sent[0].url, 'https://api.example-files.com/v1/files/a/b.webp');
    assert.equal(sent[0].headers.Authorization, 'Bearer tok-123');
    assert.equal(sent[0].headers['Content-Type'], 'image/webp');
    assert.deepEqual([...sent[0].body], [1, 2]);
    const list = await site(() => gateway.media.list({ path: 'a' }));
    assert.deepEqual(list.files, [{ path: 'a/b.webp', size: 12 }]);
    assert.equal(sent[1].url, 'https://api.example-files.com/v1/files?prefix=a');
    assert.equal((await site(() => gateway.media.delete({ path: 'a/b.webp' }))).ok, true);
    assert.ok(lines.every((line) => !line.includes('tok-123')));
  });

  it('gives addresses and sizes from the templates, and refuses a bad size or path', async () => {
    const { gateway } = setup(new Response('{}'));
    assert.equal(gateway.media.address({ path: 'a/c.jpg' }).url, 'https://cdn.example-files.com/a/c.jpg');
    assert.equal(
      gateway.media.transform({ path: 'c.jpg', width: 640, format: 'avif' }).url,
      'https://cdn.example-files.com/c.jpg?w=640&f=avif',
    );
    assert.equal(gateway.media.transform({ path: 'c.jpg', width: 0, format: 'avif' }).error.code, 'denied');
    assert.equal(gateway.media.address({ path: '../etc/passwd' }).error.code, 'denied');
    assert.equal(mediaTransform({ ...provider(), transform: undefined }, { path: 'c.jpg', width: 1, format: 'webp' }), null);
  });

  it('is for the site only: an app, and a call outside the site, are denied without sending', async () => {
    const { gateway, sent } = setup(new Response('{}'));
    const bytes = new Uint8Array([1]);
    assert.equal((await gateway.runAs('some-app', {}, () => gateway.media.put({ path: 'a.png', bytes }))).error.code, 'denied');
    assert.equal((await gateway.media.put({ path: 'a.png', bytes })).error.code, 'denied');
    assert.equal(sent.length, 0);
  });

  it('keeps the path and the size in bounds, treats a redirect or an error status as failed, and limits the calls', async () => {
    const { gateway, sent, site } = setup(new Response(null, { status: 302, headers: { location: 'https://evil.example/' } }), {});
    const bytes = new Uint8Array([1]);
    assert.equal((await site(() => gateway.media.put({ path: 'a//b.png', bytes }))).error.code, 'denied');
    assert.equal((await site(() => gateway.media.put({ path: 'a.png', bytes: new Uint8Array(26 * 1_048_576) }))).error.code, 'failed');
    assert.equal((await site(() => gateway.media.put({ path: 'a.png', bytes }))).error.code, 'failed');
    assert.equal(sent.length, 1);
    const limited = setup(new Response(null));
    let last;
    for (let i = 0; i < 601; i++) last = await limited.site(() => limited.gateway.media.delete({ path: 'a.png' }));
    assert.equal(last.error.code, 'rate-limited');
  });

  it('fills the request without the token anywhere but the header', () => {
    const request = mediaRequest(provider(), 'delete', { path: 'x/y.png', token: 'T' });
    assert.deepEqual([request.url, request.headers], ['https://api.example-files.com/v1/files/x/y.png', { Authorization: 'Bearer T' }]);
  });
});
