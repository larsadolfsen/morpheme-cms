import assert from 'node:assert/strict';
import test from 'node:test';
import { opensOf } from './opens.mjs';

test('A block without imageOpensIn uses the theme default, and gallery opens the lightbox until the gallery page exists', () => {
  assert.equal(opensOf(undefined), 'lightbox');
  assert.equal(opensOf('gallery'), 'lightbox');
  assert.equal(opensOf('nonsense'), 'lightbox');
});

test('none and link are kept', () => {
  assert.equal(opensOf('none'), 'none');
  assert.equal(opensOf('link'), 'link');
});
