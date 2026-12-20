import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultProblems } from './theme-defaults.mjs';

test('a default Morpheme provides passes, and a default left out passes', () => {
  assert.deepEqual(defaultProblems({ imageOpensIn: 'lightbox' }), []);
  assert.deepEqual(defaultProblems({}), []);
});

test('a default naming something nothing provides fails', () => {
  assert.deepEqual(defaultProblems({ imageOpensIn: 'gallery' }), [
    '"imageOpensIn" is "gallery", which nothing provides. Use one of "none", "link", "lightbox".',
  ]);
});
