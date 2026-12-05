import test from 'node:test';
import assert from 'node:assert/strict';
import { copyWidth, countText, indexAt, isDoubleTap, moved, originPercent, zoomLimit } from './lightboxMath.mjs';

test('the track shows the image its scroll position is nearest, kept among the images', () => {
  assert.equal(indexAt(0, 400, 5), 0);
  assert.equal(indexAt(190, 400, 5), 0);
  assert.equal(indexAt(210, 400, 5), 1);
  assert.equal(indexAt(1600, 400, 5), 4);
  assert.equal(indexAt(9999, 400, 5), 4);
  assert.equal(indexAt(-800, 400, 5), 2, 'a right-to-left track scrolls into negative positions');
});

test('no width or no images is the first index', () => {
  assert.equal(indexAt(100, 0, 5), 0);
  assert.equal(indexAt(100, 400, 0), 0);
});

test('moving stops at the first and the last image', () => {
  assert.equal(moved(0, -1, 5), 0);
  assert.equal(moved(2, 1, 5), 3);
  assert.equal(moved(4, 1, 5), 4);
  assert.equal(moved(2, -9, 5), 0);
  assert.equal(moved(0, 1, 0), 0);
});

test('the count is the site’s text with the numbers from 1', () => {
  assert.equal(countText('{index} of {total}', 2, 12), '3 of 12');
  assert.equal(countText('{total} images, now {index}', 0, 4), '4 images, now 1');
});

test('a double tap is a second tap that is quick and near the first', () => {
  const first = { time: 1000, x: 100, y: 100 };
  assert.equal(isDoubleTap(first, { time: 1200, x: 104, y: 103 }, 300, 24), true);
  assert.equal(isDoubleTap(first, { time: 1301, x: 100, y: 100 }, 300, 24), false, 'too late');
  assert.equal(isDoubleTap(first, { time: 1100, x: 160, y: 100 }, 300, 24), false, 'too far');
  assert.equal(isDoubleTap(null, { time: 1100, x: 100, y: 100 }, 300, 24), false, 'no first tap');
});

test('the zoom keeps the point tapped fixed: its place along the image, kept inside it', () => {
  assert.equal(originPercent(150, 100, 200), 25);
  assert.equal(originPercent(50, 100, 200), 0);
  assert.equal(originPercent(500, 100, 200), 100);
  assert.equal(originPercent(150, 100, 0), 50, 'no size is the middle');
});

test('the zoom never goes beyond the image’s own size', () => {
  assert.equal(zoomLimit(2000, 500), 4);
  assert.equal(zoomLimit(500, 500), 1);
  assert.equal(zoomLimit(300, 500), 1, 'a shown image is never zoomed out');
  assert.equal(zoomLimit(0, 500), 1);
  assert.equal(zoomLimit(2000, 0), 1);
});

test('copyWidth is the widest copy of a srcset, or the natural width without one', () => {
  assert.equal(copyWidth('a-160.webp 160w, a-800.webp 800w, a.webp 1600w', 390), 1600);
  assert.equal(copyWidth('a-1200.webp 1200w,a-480.webp 480w', 390), 1200);
  assert.equal(copyWidth('', 390), 390);
  assert.equal(copyWidth(undefined, 390), 390);
  assert.equal(copyWidth('a.webp 2x', 390), 390);
});
