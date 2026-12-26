import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byFolder } from './appId.mjs';

test('settings saved under a permanent ID reach the app with that ID, and no other app in a folder with the old name', () => {
  const saved = { app_7c1e4a9b2d5f8036: { currency: 'EUR' }, app_a030dfba69793996: { on: true } };
  const manifests = {
    agenda: { identifier: 'app_7c1e4a9b2d5f8036' },
    events: { identifier: 'app_0000000000000000' },
    app_a030dfba69793996: {},
  };
  assert.deepEqual(byFolder(saved, manifests), { agenda: { currency: 'EUR' }, app_a030dfba69793996: { on: true } });
});
