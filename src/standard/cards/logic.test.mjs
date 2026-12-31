import test from 'node:test';
import assert from 'node:assert/strict';
import { cutOf, mediaPlacementOf, opensOf, ratioProp, DEFAULT_RATIO, keywordList, keywordsOf } from './logic.mjs';

test('Cards without a ratio are 3:2 and a card without words in its image is drawn as before (the middle part, no crop)', () => {
  assert.equal(ratioProp({}), DEFAULT_RATIO);
  assert.equal(ratioProp({ ratio: 'wide' }), DEFAULT_RATIO);
  assert.deepEqual(cutOf('/images/a.webp', ratioProp({})), { src: '/images/a.webp' });
});

test('A card’s crop is used only when it was made for the block’s ratio, and its address is without the words', () => {
  const image = '/images/a.webp#format=1:1&crop=10,0,80,100';
  assert.deepEqual(cutOf(image, '1:1'), { src: '/images/a.webp', crop: [10, 0, 80, 100] });
  assert.deepEqual(cutOf(image, '16:9'), { src: '/images/a.webp' });
});

test('A card’s aspect is one of the nine-to-sixteen to sixteen-to-nine choices, else 1:1', async () => {
  const { aspectProp, ASPECTS } = await import('./logic.mjs');
  assert.equal(aspectProp('9:16'), '9:16');
  assert.equal(aspectProp('16:9'), '16:9');
  assert.equal(aspectProp('21:9'), '1:1');
  assert.equal(aspectProp(undefined), '1:1');
  assert.deepEqual(ASPECTS[0], '9:16');
});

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
