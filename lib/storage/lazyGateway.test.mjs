import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lazyGateway } from './lazyGateway.mjs';

test('a site with no database binding has no pages, and is not asked again', async () => {
  let asked = 0;
  const gateway = lazyGateway(async () => ((asked += 1), undefined));
  assert.deepEqual(await gateway.get({ kind: 'visitor' }, { url: '/' }), { ok: true, value: null });
  assert.deepEqual(await gateway.list({ kind: 'visitor' }, {}), { ok: true, value: [] });
  assert.equal(asked, 1);
});

test('a binding that cannot be looked up yet is asked again on the next read', async () => {
  let asked = 0;
  const gateway = lazyGateway(async () => {
    asked += 1;
    if (asked === 1) throw new Error('not in Node');
    return undefined;
  });
  await assert.rejects(gateway.get({ kind: 'visitor' }, { url: '/' }), /not in Node/);
  assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/' })).ok, true);
});
