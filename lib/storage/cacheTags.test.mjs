import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PAGES_TAG, tagsToClear } from './cacheTags.mjs';

test('publishing a global clears every page, and publishing a page clears only that page', () => {
  assert.deepEqual(tagsToClear(['p3k9w', 'b4m9']), ['p3k9w', 'b4m9']);
  for (const id of ['site', 'header', 'menu', 'mobile-menu', 'footer', 'supportingPane', 'organization'])
    assert.ok(tagsToClear([id]).includes(PAGES_TAG), id);
});

test('a publish of more rows than a purge request takes clears every page by one tag', () => {
  const ids = Array.from({ length: 101 }, (_, i) => `row${i}`);
  assert.deepEqual(tagsToClear(ids), [PAGES_TAG]);
  assert.equal(tagsToClear(ids.slice(0, 100)).length, 100);
});
