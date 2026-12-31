import test from 'node:test';
import assert from 'node:assert/strict';
import { mediaPlacementOf, opensOf, keywordList, keywordsOf } from './logic.mjs';

test('A block without imageOpensIn uses the theme default, and gallery opens the lightbox until the gallery page exists', () => {
  assert.equal(opensOf(undefined), 'lightbox');
  assert.equal(opensOf('gallery'), 'lightbox');
  assert.equal(opensOf('nonsense'), 'lightbox');
});

test('none and link are kept', () => {
  assert.equal(opensOf('none'), 'none');
  assert.equal(opensOf('link'), 'link');
});

const entries = [{ keywords: ['sea', 'food'] }, { keywords: ['sea'] }, { keywords: ['people'] }, { keywords: [] }];

test('the keywords of the entries, each once, in the order they come', () => {
  assert.deepEqual(keywordsOf(entries), ['sea', 'food', 'people']);
});

test('keywords read from a list or a comma separated text', () => {
  assert.deepEqual(keywordList(['a, b', ' c ', '', 2]), ['a, b', 'c']);
  assert.deepEqual(keywordList('editor, space,'), ['editor', 'space']);
  assert.deepEqual(keywordList(undefined), []);
});

test('the side of the media holds from the expanded window up, and a larger window only names a change', () => {
  assert.deepEqual(mediaPlacementOf({}), {});
  assert.deepEqual(mediaPlacementOf({ mediaPlacement: 'nonsense' }), {});
  assert.deepEqual(mediaPlacementOf({ mediaPlacement: 'Leading' }), { mediaPlacement: 'Leading' });
  assert.deepEqual(mediaPlacementOf({ mediaPlacement: 'Leading', breakpoints: { large: { mediaPlacement: 'Top' } } }), {
    mediaPlacement: 'Leading',
    mediaPlacementFrom: { large: 'Top' },
  });
  assert.deepEqual(mediaPlacementOf({ breakpoints: { expanded: { mediaPlacement: 'Trailing' }, large: { mediaPlacement: 'Trailing' } } }), {
    mediaPlacement: 'Trailing',
  });
});
