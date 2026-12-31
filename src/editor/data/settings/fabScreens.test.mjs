import assert from 'node:assert/strict';
import { test } from 'node:test';
import { START_FAB } from './fabScreens.ts';

test('the start screen makes a page or a blog post', () => {
  assert.deepEqual(START_FAB, ['pages', 'blog']);
});
