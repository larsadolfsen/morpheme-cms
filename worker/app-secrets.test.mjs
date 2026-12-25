import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openApi } from '../lib/gateway/api.mjs';
import { forgetAppSecrets, handleAppSecrets, secretsOf } from './app-secrets.js';
import { d1 } from './fixtures/d1.mjs';

const env = () => ({ CONSENT: d1(), MCP_VAULT_KEY: 'k'.repeat(43) });
const rowsOf = (e) => e.CONSENT.db.prepare('SELECT * FROM app_secrets').all();
const declared = { crm: ['crmKey'], mail: ['crmKey'] };
const call = (e, path, init, edits = true) =>
  handleAppSecrets(new Request(`https://site.test${path}`, init), e, declared, async () => edits);
const put = (value) => ({ method: 'PUT', body: JSON.stringify({ value }) });

test('a secret goes in sealed, is never returned, and only its app gets it', async () => {
  const e = env();
  assert.deepEqual(await (await call(e, '/api/apps/crm/secrets/crmKey')).json(), { set: false });
  assert.equal(await (await call(e, '/api/apps/crm/secrets/crmKey', put('sk-live-123'))).text(), '{"set":true}');
  assert.equal(await (await call(e, '/api/apps/crm/secrets/crmKey')).text(), '{"set":true}');
  assert.doesNotMatch(JSON.stringify(rowsOf(e)), /sk-live-123/);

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
  assert.equal(rowsOf(e).length, 0);
});
