import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleAppSecrets, secretOf } from './app-secrets.js';

function database() {
  const rows = new Map();
  return {
    prepare(sql) {
      return {
        args: [],
        bind(...args) {
          this.args = args;
          return this;
        },
        async run() {
          if (/^INSERT/.test(sql)) rows.set(this.args.slice(0, 2).join('/'), this.args[2]);
          if (/^DELETE/.test(sql)) rows.delete(this.args.join('/'));
        },
        async all() {
          const secret = rows.get(this.args.join('/'));
          return { results: secret ? [{ secret }] : [] };
        },
      };
    },
  };
}

const env = () => ({ CONSENT: database(), MCP_VAULT_KEY: 'k'.repeat(43) });
const secrets = { crm: ['crmKey'] };
const call = (e, path, init, edits = true) =>
  handleAppSecrets(new Request(`https://site.test${path}`, init), e, secrets, async () => edits);
const put = (value) => ({ method: 'PUT', body: JSON.stringify({ value }) });

test('a secret goes in sealed, the gateway reads it back, and the route says only that it is set', async () => {
  const e = env();
  assert.deepEqual(await (await call(e, '/api/apps/crm/secrets/crmKey')).json(), { set: false });
  assert.equal((await call(e, '/api/apps/crm/secrets/crmKey', put('sk-live-123'))).status, 200);
  const answer = await call(e, '/api/apps/crm/secrets/crmKey');
  assert.equal(await answer.text(), '{"set":true}');
  assert.equal(await secretOf(e, 'crm', 'crmKey'), 'sk-live-123');
  await call(e, '/api/apps/crm/secrets/crmKey', { method: 'DELETE' });
  assert.equal(await secretOf(e, 'crm', 'crmKey'), null);
});

test('only someone who can save the site sets a secret, and only one the app declared', async () => {
  const e = env();
  assert.equal((await call(e, '/api/apps/crm/secrets/crmKey', put('x'), false)).status, 403);
  assert.equal((await call(e, '/api/apps/crm/secrets/other', put('x'))).status, 404);
  assert.equal((await call(e, '/api/apps/unknown/secrets/crmKey', put('x'))).status, 404);
  assert.equal(await secretOf(e, 'crm', 'crmKey'), null);
});
