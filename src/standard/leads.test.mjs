import assert from 'node:assert/strict';
import { test } from 'node:test';
import { leadsOf } from './leads.mjs';

test('keys a standard lead by its block type', () => {
  assert.deepEqual(leadsOf({ '/src/standard/faq/lead.ts': { lead: { body: 'text' } } }), { faq: { body: 'text' } });
});

test('an app lead is keyed by its app and block, so it never replaces a standard one', () => {
  const found = leadsOf({
    './faq/lead.ts': { lead: { heading: 'standard' } },
    '/src/apps/x/blocks/faq/lead.ts': { lead: { heading: 'app' } },
  });
  assert.deepEqual(found, { faq: { heading: 'standard' }, 'x/faq': { heading: 'app' } });
});

test('no modules, no leads', () => {
  assert.deepEqual(leadsOf({}), {});
});
