import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareVersions } from '../lib/cms-version.mjs';
import { CMS_STATUS } from './built-site.mjs';

test('the made-up status compares as a plain older running version', () => {
  assert.equal(compareVersions(CMS_STATUS.checked.latest, CMS_STATUS.running), 1);
});
