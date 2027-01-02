import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { API_LIMITS, openApi, STORAGE_READS_PER_MINUTE } from './api.mjs';

const HOST = 'api.example-crm.com';

function setup(answer = () => new Response('{}')) {
  const sent = [];
  const lines = [];
  const api = openApi({
    send: async (url, init) => {
      sent.push({ url: String(url), ...init });
      return answer(sent.length);
    },
    log: (line) => lines.push(line),
  });
  const call = (request) => api.runAs('crm', { hosts: [HOST] }, () => api.fetch({ host: HOST, path: '/', ...request }));
  return { api, call, sent, lines };
}

const redirect = (location) => new Response(null, { status: 302, headers: { location } });

describe('gateway.api.fetch', () => {
  it('calls a listed host and logs no body and no header', async () => {
    const { call, sent, lines } = setup(
      () => new Response('{"id":7}', { headers: { 'content-type': 'application/json', 'set-cookie': 'a=b' } }),
    );
    const answer = await call({ path: '/v1', query: { q: 'a b' }, method: 'POST', headers: { 'x-key': 'k3y' }, body: { email: 'a@b.c' } });
    assert.deepEqual([answer.ok, answer.status, answer.body, 'set-cookie' in answer.headers], [true, 200, { id: 7 }, false]);
    assert.deepEqual([sent[0].url, sent[0].body], [`https://${HOST}/v1?q=a+b`, '{"email":"a@b.c"}']);
    assert.match(lines[0], /^\{"app":"crm","contract":"api","operation":"fetch","host":"api\.example-crm\.com","result":"ok","ms":\d+\}$/);
  });

  it('hands on a call that fails, without what it held, and names only a host the app declared', async () => {
    const failures = [];
    let status = 200;
    const api = openApi({ log: () => {}, send: async () => new Response('private', { status }) });
    const call = (request) =>
      api.runAs('crm', { hosts: [HOST], onFailure: (failure) => failures.push(failure) }, () =>
        api.fetch({ host: HOST, path: '/ada', method: 'POST', body: { email: 'a@b.c' }, ...request }),
      );
    await call();
    assert.deepEqual(failures, []);
    status = 500;
    await call();
    await call({ host: 'ada.example' });
    assert.deepEqual(failures, [
      { contract: 'api', operation: 'fetch', host: HOST, result: 'failed' },
      { contract: 'api', operation: 'fetch', host: '', result: 'denied' },
    ]);
  });

  it('refuses without sending: an unlisted host, a call outside an app, a secret and a header the gateway sets', async () => {
    const { api, call, sent } = setup();
    for (const request of [{ host: 'evil.example' }, { secret: 'crmKey' }, { headers: [['Authorization', 'x']] }])
      assert.equal((await call(request)).error.code, 'denied');
    assert.equal((await api.fetch({ host: HOST, path: '/' })).error.code, 'denied');
    assert.equal(sent.length, 0);
  });

  it('adds a declared secret to the call, and keeps it out of the answer, the log and the error', async () => {
    const { api, sent, lines } = setup((call) => {
      if (call === 3) throw new Error('refused Bearer sk-live-123');
      return new Response(call === 4 ? '{"you sent":"sk-live-123"}' : 'ok', { headers: { 'content-type': 'application/json' } });
    });
    const grant = { hosts: [HOST], secrets: ['crmKey'], secretOf: async () => 'sk-live-123' };
    const call = (request) => api.runAs('crm', grant, () => api.fetch({ host: HOST, path: '/', secret: 'crmKey', ...request }));
    const answers = [await call(), await call({ secretHeader: 'X-Api-Key' }), await call(), await call()];
    assert.equal(sent[0].headers.get('authorization'), 'Bearer sk-live-123');
    assert.deepEqual([sent[1].headers.get('x-api-key'), sent[1].headers.get('authorization')], ['sk-live-123', null]);
    assert.deepEqual(
      answers.map((answer) => answer.error?.code ?? 'ok'),
      ['ok', 'ok', 'failed', 'failed'],
    );
    assert.doesNotMatch(JSON.stringify([answers, lines]), /sk-live-123/);
  });

  it('keeps a secret out of the answer when the service writes it with escapes', async () => {
    const echoes = [
      [String.raw`{"auth":"ab\/cd+ef=="}`, 'ab/cd+ef=='],
      [String.raw`{"auth":"ab/cd\u002Bef=="}`, 'ab/cd+ef=='],
      [String.raw`"{\"auth\":\"ab\\/cd\\u002bef==\"}"`, 'ab/cd+ef=='],
      [String.raw`x\uabcd1234`, 'uabcd1234'],
      [String.raw`pa\u1234`, String.raw`pa\u12`],
      ['next?token=ab%2fcd%2Bef%3D%3D', 'ab/cd+ef=='],
      ['ab%2fcd', 'ab%2fcd'],
      ['ab/cd%2Bef%3d=', 'ab/cd+ef=='],
      ['sk%21live', 'sk!live'],
    ];
    const { api } = setup((call) => new Response(echoes[call - 1][0]));
    for (const [echo, secret] of echoes) {
      const grant = { hosts: [HOST], secrets: ['crmKey'], secretOf: async () => secret };
      const answer = await api.runAs('crm', grant, () => api.fetch({ host: HOST, path: '/', secret: 'crmKey' }));
      assert.equal(answer.error?.code, 'failed', echo);
    }
  });

  it('checks an answer full of backslashes at once', async () => {
    const { api } = setup(() => new Response('\\'.repeat(200_000)));
    const grant = { hosts: [HOST], secrets: ['crmKey'], secretOf: async () => 'sk-live-123' };
    const started = performance.now();
    assert.equal((await api.runAs('crm', grant, () => api.fetch({ host: HOST, path: '/', secret: 'crmKey' }))).ok, true);
    assert.ok(performance.now() - started < 2000);
  });

  it('refuses a secret the app did not declare and a header that can not carry one', async () => {
    const { api, sent } = setup();
    const grant = { hosts: [HOST], secrets: ['crmKey'], secretOf: async () => 'sk-live-123' };
    for (const request of [{ secret: 'other' }, { secret: 'crmKey', secretHeader: 'Cookie' }, { secretHeader: 'x-api-key' }]) {
      const answer = await api.runAs('crm', grant, () => api.fetch({ host: HOST, path: '/', ...request }));
      assert.equal(answer.error.code, 'denied');
    }
    assert.equal(sent.length, 0);
  });

  it('follows a redirect on the same host at most three times, and never off it', async () => {
    const off = setup(() => redirect('https://evil.example/'));
    assert.equal((await off.call()).error.code, 'denied');
    assert.equal(off.sent.length, 1);
    const loop = setup(() => redirect('/again'));
    assert.equal((await loop.call()).error.code, 'failed');
    assert.equal(loop.sent.length, 1 + API_LIMITS.redirects);
  });

  it('refuses a body or an answer over the size limit', async () => {
    const { call, sent } = setup(() => new Response('x'.repeat(API_LIMITS.responseBytes + 1)));
    assert.equal((await call({ method: 'POST', body: 'x'.repeat(API_LIMITS.requestBytes + 1) })).error.code, 'failed');
    assert.equal(sent.length, 0);
    assert.equal((await call()).error.code, 'failed');
  });

  it('counts calls to an MCP server with the others, and refuses the call over the limit', async () => {
    const { api, call, sent } = setup();
    const mcp = () => api.mcp('crm', `https://${HOST}/mcp`, {}, async () => 'done');
    for (let i = 1; i < API_LIMITS.callsPerMinute; i++) await call();
    assert.equal(await mcp(), 'done');
    assert.equal((await call()).error.code, 'rate-limited');
    await assert.rejects(mcp, { status: 429 });
    assert.equal(sent.length, API_LIMITS.callsPerMinute - 1);
  });
});

describe('gateway.storage', () => {
  it('runs an app\u2019s saves one at a time, also from different requests, never counts them, and never holds up another app\u2019s', async () => {
    const api = openApi({ log: () => {} });
    let running = 0;
    let most = 0;
    const storage = async () => {
      most = Math.max(most, ++running);
      await new Promise(setImmediate);
      running--;
      return { ok: true };
    };
    const save = (app, to = storage) => api.runAs(app, { storage: to }, () => api.storage('save', []));
    const answers = await Promise.all(Array.from({ length: 100 }, () => save('crm')));
    assert.deepEqual([answers.filter(({ ok }) => ok).length, most], [100, 1]);

    let finish;
    const slow = save('crm', () => new Promise((resolve) => (finish = resolve)));
    let waited = false;
    const next = save('crm').then(({ ok }) => (waited = ok));
    assert.equal((await save('other')).ok, true);
    assert.equal(waited, false);
    finish({ ok: true });
    await Promise.all([slow, next]);
    assert.equal(waited, true);
  });

  it('runs a save that came during an import before the import\u2019s next one', async () => {
    const api = openApi({ log: () => {} });
    const order = [];
    const save = (name) =>
      api.runAs(
        'shop',
        { storage: async () => (order.push(name), await new Promise((resolve) => setTimeout(resolve, 5)), { ok: true }) },
        () => api.storage('save', []),
      );
    const importing = (async () => {
      for (let i = 0; i < 10; i++) await save('import');
    })();
    await save('visitor');
    await importing;
    assert.deepEqual(order.slice(0, 3), ['import', 'visitor', 'import']);
  });

  it('saves what each call held when it was made, also when the app changes it while the save waits', async () => {
    const api = openApi({ log: () => {} });
    const saved = [];
    const storage = async (_operation, [{ document }]) => {
      await new Promise(setImmediate);
      saved.push(document.name);
      return { ok: true };
    };
    const document = { name: '' };
    await api.runAs('crm', { storage }, () =>
      Promise.all(['a', 'b', 'c'].map((name) => ((document.name = name), api.storage('save', [{ document, openedAt: null }])))),
    );
    assert.deepEqual(saved, ['a', 'b', 'c']);
    assert.equal((await api.runAs('crm', { storage }, () => api.storage('save', [{ document: () => {} }]))).error.code, 'failed');
  });

  it('refuses the read over an app\u2019s limit without running it, and still saves', async () => {
    const api = openApi({ log: () => {} });
    let ran = 0;
    const run = (operation) => api.runAs('crm', { storage: async () => ({ ok: true, value: ++ran }) }, () => api.storage(operation, []));
    for (let i = 0; i < STORAGE_READS_PER_MINUTE; i++) await run('get');
    assert.equal((await run('list')).error.code, 'rate-limited');
    assert.equal(ran, STORAGE_READS_PER_MINUTE);
    assert.equal((await run('save')).ok, true);
  });
});

describe('a visitor', () => {
  const ok = async () => ({ ok: true });
  const grant = { hosts: [HOST], storage: ok, tasks: ok };

  it('uses at most half of each limit an app has, and leaves the rest to the others', async () => {
    const { api } = setup();
    const answered = async (visitor, times, work) => {
      const answers = await Promise.all(Array.from({ length: times }, () => api.runAs('shop', { ...grant, visitor }, work)));
      return answers.filter((answer) => answer.ok).length;
    };
    const calls = [
      [60, () => api.fetch({ host: HOST, path: '/' })],
      [60, () => api.tasks('list')],
      [STORAGE_READS_PER_MINUTE, () => api.storage('get', 'a')],
    ];
    for (const [limit, work] of calls)
      assert.deepEqual(
        [await answered('a', limit, work), await answered('b', 1, work), await answered(undefined, limit, work)],
        [limit / 2, 1, limit / 2 - 1],
      );
  });

  it('has no new half when the clock minute changes, so the other half stays free', async () => {
    let at = Date.UTC(2027, 0, 1, 12, 0, 58);
    const api = openApi({ send: async () => new Response('{}'), log: () => {}, now: () => at });
    const answered = async (visitor, times) => {
      const answers = await Promise.all(
        Array.from({ length: times }, () => api.runAs('shop', { ...grant, visitor }, () => api.fetch({ host: HOST, path: '/' }))),
      );
      return answers.filter((answer) => answer.ok).length;
    };
    const first = await answered('a', 60);
    at += 3_000;
    assert.deepEqual([first, await answered('a', 60), await answered('b', 10)], [30, 0, 10]);
    at += 60_000;
    assert.equal(await answered('a', 60), 30);
  });

  it('has one save in an app\u2019s line at a time, so the next visitor waits for one and not for all', async () => {
    const api = openApi({ log: () => {} });
    const order = [];
    const save = (visitor, name) =>
      api.runAs(
        'shop',
        { storage: async () => (order.push(name), await new Promise((resolve) => setTimeout(resolve, 5)), { ok: true }), visitor },
        () => api.storage('save', []),
      );
    await Promise.all([...[1, 2, 3, 4, 5].map((number) => save('a', number)), save('b', 'next')]);
    assert.deepEqual(order, [1, 'next', 2, 3, 4, 5]);
  });
});

describe('gateway.media', () => {
  it('refuses code that is no app\u2019s, and never counts an app\u2019s uploads', async () => {
    const api = openApi({ log: () => {} });
    const media = async () => ({ ok: true });
    assert.equal((await api.media('upload', {})).error.code, 'denied');
    const answers = await api.runAs('photos', { media }, () => Promise.all(Array.from({ length: 200 }, () => api.media('upload', {}))));
    assert.equal(answers.filter(({ ok }) => ok).length, 200);
  });
});
