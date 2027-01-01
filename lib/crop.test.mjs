import test from 'node:test';
import assert from 'node:assert/strict';
import { ASPECTS, aspectProp, cropIn, cropOf, cutOf, DEFAULT_RATIO, movedCrop, ratioProp } from './crop.mjs';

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

test('A card’s aspect is one of the nine-to-sixteen to sixteen-to-nine choices, else 1:1', () => {
  assert.equal(aspectProp('9:16'), '9:16');
  assert.equal(aspectProp('16:9'), '16:9');
  assert.equal(aspectProp('21:9'), '1:1');
  assert.equal(aspectProp(undefined), '1:1');
  assert.deepEqual(ASPECTS[0], '9:16');
});

test('an image’s crop is four numbers that stay inside the image', () => {
  assert.deepEqual(cropOf([0.1, 0.05, 0.9, 0.75]), [0.1, 0.05, 0.9, 0.75]);
  for (const wrong of [undefined, 'a', [0.1, 0.1, 0.5], [0.6, 0, 0.5, 1], [0, 0, 0, 1], [-0.1, 0, 0.5, 1], [0, 0, '1', 1], [0, 0, NaN, 1]])
    assert.equal(cropOf(wrong), undefined);
});

test('a shape shows the largest part of an image, or a part that holds its crop, and never goes outside the image', () => {
  assert.deepEqual(cropIn(1, 2), [0.25, 0, 0.5, 1]);
  assert.deepEqual(cropIn(2, 1), [0, 0.25, 1, 0.5]);
  const square = [0.1, 0.2, 0.2, 0.4];
  assert.deepEqual(cropIn(1, 2, square), square);
  assert.deepEqual(cropIn(2, 2, square), [0, 0.2, 0.4, 0.4]);
  assert.deepEqual(cropIn(2, 2, [0.5, 0, 0.5, 1]), [0, 0, 1, 1]);
});

test('a crop moves and zooms around its middle, inside the image', () => {
  assert.deepEqual(movedCrop([0.2, 0.2, 0.4, 0.4], 0.1, -0.1), [0.3, 0.1, 0.4, 0.4]);
  assert.deepEqual(movedCrop([0.2, 0.2, 0.4, 0.4], 9, -9), [0.6, 0, 0.4, 0.4]);
  assert.deepEqual(movedCrop([0.2, 0.2, 0.4, 0.4], 0, 0, 0.2), [0.3, 0.3, 0.2, 0.2]);
});
