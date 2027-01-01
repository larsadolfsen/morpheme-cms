import test from 'node:test';
import assert from 'node:assert/strict';
import { ASPECTS, aspectProp, cropFill, cropIn, cropOf, cutOf, DEFAULT_RATIO, movedCrop, ratioProp } from './crop.mjs';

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

/** What a browser shows with the style: lengths of the frame (`cqw`, `cqh`) and of the image (`%`) as numbers. */
function shownBy({ width, transform }, [frameWidth, frameHeight], aspect) {
  const number = (css, percent) => {
    const js = css
      .replace(
        /(-?[\d.]+)(cqw|cqh|%|px)/g,
        (_, n, unit) => `(${n} * ${{ cqw: frameWidth / 100, cqh: frameHeight / 100, '%': percent / 100, px: 1 }[unit]})`,
      )
      .replace(/\b(min|max)\(/g, 'Math.$1(');
    return new Function('clamp', `return ${js}`)((low, value, high) => Math.max(low, Math.min(value, high)));
  };
  const w = number(width, 0);
  const h = w / aspect;
  const [x, y] = transform.slice('translate('.length, -1).split(/, (?=clamp)/);
  return [-number(x, w) / w, -number(y, h) / h, frameWidth / w, frameHeight / h].map((n) => Math.abs(Math.round(n * 1000) / 1000));
}

test('a browser shows the part that holds the crop in a frame of any shape', () => {
  for (const frame of [
    [358, 224],
    [976, 549],
    [300, 300],
    [200, 400],
  ])
    for (const aspect of [0.7, 1, 1.5, 2])
      for (const crop of [
        [0, 0, 1, 1],
        [0.2, 0.25, 0.6, 0.5],
        [0, 0.6, 0.3, 0.4],
        [0.9, 0, 0.1, 0.2],
      ]) {
        const expected = cropIn(frame[0] / frame[1], aspect, crop);
        shownBy(cropFill(crop, aspect), frame, aspect).forEach((n, at) =>
          assert.ok(Math.abs(n - expected[at]) < 0.002, `${frame} ${aspect} ${crop}: ${n}, not ${expected}`),
        );
      }
});

test('a drag that moves nothing keeps the part that shows', () => {
  for (const crop of [undefined, [0.2, 0.25, 0.6, 0.5], [0.9, 0, 0.1, 0.2]]) {
    const shown = cropIn(1.6, 1.333, crop);
    assert.deepEqual(movedCrop(shown, 0, 0), shown);
  }
});
