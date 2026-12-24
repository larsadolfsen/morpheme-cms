import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LISTS_TAG, PAGES_TAG, tagsToClear } from './cacheTags.mjs';

test('publishing a global clears every page, and publishing a page clears only that page and the pages with lists', () => {
  assert.deepEqual(tagsToClear(['p3k9w', 'b4m9']), ['p3k9w', 'b4m9', LISTS_TAG]);
  for (const id of ['site', 'menu', 'mobile-menu', 'footer', 'supportingPane', 'organization'])
    assert.ok(tagsToClear([id]).includes(PAGES_TAG), id);
});

test('a publish of more rows than a purge request takes clears every page by one tag', () => {
  const ids = Array.from({ length: 101 }, (_, i) => `row${i}`);
  assert.deepEqual(tagsToClear(ids), [PAGES_TAG]);
  assert.equal(tagsToClear(ids.slice(0, 99)).length, 100);
});
