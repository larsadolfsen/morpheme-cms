import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleAppSecrets, secretsOf } from './app-secrets.js';
import { d1 } from './fixtures/d1.mjs';
import { handleMcpClient } from './mcp-client.js';
import { handleMediaProviders } from './media-providers.js';
import { forgetRemovedApps, handleAppKeys } from './removed-apps.js';

const DAY = 24 * 60 * 60 * 1000;
const START = Date.parse('2027-01-01T00:00:00Z');
const CRM = 'app_7c1e4a9b2d5f8036';
const MAIL = 'app_1f2e3d4c5b6a7980';
const idOf = () => CRM;
const declared = { mcp: [CRM], media: [CRM] };
const access = async () => ({ read: true, push: true });
const mcp = { server: 'https://mcp.example.com/mcp', auth: 'token', tools: ['lists'] };
const media = { providers: [{ id: 'photos', label: 'Photos', key: true }], hosts: ['api.example.com'] };

async function withCredentials(e = { CONSENT: d1(), MCP_VAULT_KEY: 'k'.repeat(43) }) {
  const site = 'https://site.test/api';
  await handleAppSecrets(
    new Request(`${site}/apps/crm/secrets/crmKey`, { method: 'PUT', body: '{"value":"sk-live-123"}' }),
    e,
    { crm: ['crmKey'] },
    async () => true,
    idOf,
  );
  await handleMcpClient(new Request(`${site}/mcp-client/crm`, { method: 'POST', body: '{"token":"t-1"}' }), e, {
    mcp: { crm: mcp },
    access,
    idOf,
  });
  await handleMediaProviders(new Request(`${site}/media-providers/crm/photos/key`, { method: 'PUT', body: '{"key":"m-1"}' }), e, {
    media: { crm: media },
    access,
    idOf,
  });
  return e;
}
const kept = (e) =>
  ['app_secrets', 'mcp_app_connections', 'media_provider_keys'].map(
    (table) => e.CONSENT.db.prepare(`SELECT count(*) AS n FROM ${table} WHERE app = '${CRM}'`).get().n,
  );

test('an app installed again within 30 days has its saved keys and sign-ins, and the 30 days start over', async () => {
  const e = await withCredentials();
  await forgetRemovedApps(e, [], declared, START);
  await forgetRemovedApps(e, [], declared, START + 29 * DAY);
  await forgetRemovedApps(e, [CRM], declared, START + 29.5 * DAY);
  assert.deepEqual(kept(e), [1, 1, 1]);
  await forgetRemovedApps(e, [], declared, START + 31 * DAY);
  await forgetRemovedApps(e, [], declared, START + 60 * DAY);
  assert.deepEqual(kept(e), [1, 1, 1]);
  assert.equal(await secretsOf(e, CRM, ['crmKey']).secretOf('crmKey'), 'sk-live-123');
});

test('a request for an app that is off or removed leaves its sign-in', async () => {
  const e = await withCredentials();
  const res = await handleMcpClient(new Request('https://site.test/api/mcp-client/crm'), e, { mcp: {}, access, idOf });
  assert.equal(res.status, 404);
  assert.deepEqual(kept(e), [1, 1, 1]);
});

test('30 days after an app is removed its saved keys and sign-ins are deleted, and another app never gets them', async () => {
  const e = await withCredentials();
  await forgetRemovedApps(e, [MAIL], declared, START);
  assert.equal(await secretsOf(e, MAIL, ['crmKey']).secretOf('crmKey'), null);
  await forgetRemovedApps(e, [MAIL], declared, START + 30 * DAY);
  assert.deepEqual(kept(e), [0, 0, 0]);
});

test('a different app in the folder of the removed one gets none of its keys and sign-ins', async () => {
  const e = await withCredentials();
  const other = { access, idOf: () => MAIL };
  const asked = async (path, handle, deps) => (await handle(new Request(`https://site.test/api/${path}`), e, { ...deps, ...other })).json();
  assert.equal((await asked('mcp-client/crm', handleMcpClient, { mcp: { crm: mcp } })).connected, false);
  assert.equal((await asked('media-providers', handleMediaProviders, { media: { crm: media } }))[0].connected, false);
  const secret = new Request('https://site.test/api/apps/crm/secrets/crmKey');
  assert.deepEqual(await (await handleAppSecrets(secret, e, { crm: ['crmKey'] }, async () => true, other.idOf)).json(), { set: false });
});

test('an installed app that is off keeps its sign-in and media key, and one that no longer uses them loses them', async () => {
  const e = await withCredentials();
  await forgetRemovedApps(e, [CRM], declared, START);
  assert.deepEqual(kept(e), [1, 1, 1]);
  await forgetRemovedApps(e, [CRM], { mcp: [], media: [] }, START);
  assert.deepEqual(kept(e), [1, 0, 0]);
});

test('a person who may save the site deletes all the saved keys and sign-ins of one app at once', async () => {
  const e = await withCredentials();
  const call = async (method, app, may = true, installed = []) => {
    const res = await handleAppKeys(new Request(`https://site.test/api/apps/${app}/keys`, { method }), e, async () => may, installed);
    return [res.status, (await res.json()).saved];
  };
  assert.deepEqual(await call('GET', CRM), [200, true]);
  assert.deepEqual(await call('GET', MAIL), [200, false]);
  assert.deepEqual(await call('GET', CRM, false), [403, undefined]);
  assert.deepEqual(await call('DELETE', CRM, false), [403, undefined]);
  assert.deepEqual(await call('DELETE', CRM, true, [CRM]), [409, undefined]);
  await call('DELETE', MAIL);
  assert.deepEqual(kept(e), [1, 1, 1]);
  assert.deepEqual(await call('DELETE', CRM), [200, false]);
  assert.deepEqual(kept(e), [0, 0, 0]);
});

test('keys saved after a person deleted the old ones stay 30 days of their own', async () => {
  const e = await withCredentials();
  await forgetRemovedApps(e, [MAIL], declared, START);
  await handleAppKeys(new Request(`https://site.test/api/apps/${CRM}/keys`, { method: 'DELETE' }), e, async () => true, []);
  await withCredentials(e);
  await forgetRemovedApps(e, [MAIL], declared, START + 100 * DAY);
  assert.deepEqual(kept(e), [1, 1, 1]);
});
