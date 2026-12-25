import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openApi } from '../lib/gateway/api.mjs';
import { forgetAppSecrets, handleAppSecrets, secretsOf } from './app-secrets.js';

function database() {
  const rows = new Map();
  return {
    rows,
    prepare(sql) {
      return {
        args: [],
        bind(...args) {
          this.args = args;
          return this;
        },
        async run() {
          if (/^INSERT/.test(sql)) rows.set(this.args.slice(0, 2).join('/'), this.args[2]);
          if (/^DELETE/.test(sql)) for (const key of rows.keys()) if (`${key}/`.startsWith(`${this.args.join('/')}/`)) rows.delete(key);
        },
        async all() {
          if (/^SELECT DISTINCT/.test(sql)) return { results: [...rows.keys()].map((key) => ({ app: key.split('/')[0] })) };
          const secret = rows.get(this.args.join('/'));
          return { results: secret ? [{ secret }] : [] };
        },
      };
    },
  };
}

const env = () => ({ CONSENT: database(), MCP_VAULT_KEY: 'k'.repeat(43) });
const declared = { crm: ['crmKey'], mail: ['crmKey'] };
const call = (e, path, init, edits = true) =>
  handleAppSecrets(new Request(`https://site.test${path}`, init), e, declared, async () => edits);
const put = (value) => ({ method: 'PUT', body: JSON.stringify({ value }) });

test('a secret goes in sealed, is never returned, and only its app gets it', async () => {
  const e = env();
  assert.deepEqual(await (await call(e, '/api/apps/crm/secrets/crmKey')).json(), { set: false });
  assert.equal(await (await call(e, '/api/apps/crm/secrets/crmKey', put('sk-live-123'))).text(), '{"set":true}');
  assert.equal(await (await call(e, '/api/apps/crm/secrets/crmKey')).text(), '{"set":true}');
  assert.doesNotMatch(JSON.stringify([...e.CONSENT.rows]), /sk-live-123/);

  const sent = [];
  const api = openApi({ send: async (url, init) => (sent.push(init), new Response('ok')), log: () => {} });
  const ask = (app) =>
    api.runAs(app, { hosts: ['api.example.com'], ...secretsOf(e, app, declared[app]) }, () =>
      api.fetch({ host: 'api.example.com', path: '/', secret: 'crmKey' }),
    );
  assert.equal((await ask('crm')).ok, true);
  assert.equal((await ask('mail')).error.code, 'failed');
  assert.deepEqual(
    sent.map((init) => init.headers.get('authorization')),
    ['Bearer sk-live-123'],
  );

  await forgetAppSecrets(e, ['crm']);
  assert.equal(await secretsOf(e, 'crm', declared.crm).secretOf('crmKey'), 'sk-live-123');
  await forgetAppSecrets(e, []);
  assert.equal(await secretsOf(e, 'crm', declared.crm).secretOf('crmKey'), null);
});

test('nothing is saved without a database, by someone who cannot save the site, or for a name the app did not declare', async () => {
  const e = env();
  const noDatabase = await call({ MCP_VAULT_KEY: e.MCP_VAULT_KEY }, '/api/apps/crm/secrets/crmKey', put('x'));
  assert.deepEqual([noDatabase.status, await noDatabase.json()], [503, { error: 'no database' }]);
  assert.equal((await call({ CONSENT: e.CONSENT }, '/api/apps/crm/secrets/crmKey', put('x'))).status, 503);
  assert.equal((await call(e, '/api/apps/crm/secrets/crmKey', put('x'), false)).status, 403);
  assert.equal((await call(e, '/api/apps/crm/secrets/other', put('x'))).status, 404);
  assert.equal((await call(e, '/api/apps/crm/secrets/crmKey', put('a\nb'))).status, 400);
  assert.equal(e.CONSENT.rows.size, 0);
});
