import test from 'node:test';
import assert from 'node:assert/strict';
import {
  containFit,
  copyWidth,
  countText,
  indexAt,
  largestCopy,
  isDoubleTap,
  moved,
  originPercent,
  panned,
  pinchPan,
  pinchScale,
  reanchored,
  steppedZoom,
  wheelScale,
  zoomAvailable,
  zoomLimit,
} from './lightboxMath.mjs';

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

test('largestCopy is the address and width of the widest candidate of a srcset', () => {
  assert.deepEqual(largestCopy('a-160.webp 160w, a-800.webp 800w, a.webp 1600w'), { src: 'a.webp', width: 1600 });
  assert.deepEqual(largestCopy('a-1200.webp 1200w,a-480.webp 480w'), { src: 'a-1200.webp', width: 1200 });
  assert.equal(largestCopy('a.webp 2x'), null);
  assert.equal(largestCopy(''), null);
  assert.equal(largestCopy(undefined), null);
});

test('a drag moves a zoomed image by the distance of the pointer', () => {
  // An image 800 wide at 100 to 900 in a viewport 0 to 400 wide.
  assert.equal(panned(0, -30, -100, 800, 0, 400), -30);
  assert.equal(panned(-30, 50, -100, 800, 0, 400), 20);
});

test('a drag stops where an edge of the image meets the edge of the viewport', () => {
  // The image starts at -100 and ends at 700: it can move 100 towards the end of the viewport and 300 towards its start.
  assert.equal(panned(0, 9999, -100, 800, 0, 400), 100);
  assert.equal(panned(0, -9999, -100, 800, 0, 400), -300);
  assert.equal(panned(100, 50, -100, 800, 0, 400), 100, 'at the edge it stays');
  assert.equal(panned(-300, -50, -100, 800, 0, 400), -300);
});

test('an image that is not larger than the viewport on an axis does not pan on it', () => {
  assert.equal(panned(0, 40, 50, 300, 0, 400), 0);
  assert.equal(panned(0, -40, 50, 400, 0, 400), 0, 'as large as the viewport is not larger');
  assert.equal(panned(0, 40, 0, 0, 0, 0), 0);
});

test('a drag leaves no gap, wherever the viewport is in the window', () => {
  // The viewport 200 to 600; the image 300 to 1100 (zoomed round its start).
  const base = 300;
  const size = 800;
  const edge = (pan) => [base + pan, base + pan + size];
  const [startsAt] = edge(panned(0, -9999, base, size, 200, 400));
  assert.equal(startsAt + size, 600, 'its end edge stops at the viewport end');
  const left = panned(-100, 9999, base, size, 200, 400);
  assert.equal(base + left, 200, 'its start edge stops at the viewport start');
});

test('a gap the zoom left is never made wider, and the drag does not jump to close it', () => {
  // The viewport 0 to 400; the image 40 to 840 (a gap of 40 at the start): the pan stays within what leaves the gap no wider.
  assert.equal(panned(0, 30, 40, 800, 0, 400), 0, 'it cannot move away from the start edge');
  assert.equal(panned(0, -30, 40, 800, 0, 400), -30, 'it can move towards closing the gap');
  assert.equal(panned(0, -9999, 40, 800, 0, 400), -440, 'and then stops at the end edge');
});

test('a pinch zooms by how far the fingers have moved apart, from fit to the limit', () => {
  assert.equal(pinchScale(1, 100, 200, 4), 2);
  assert.equal(pinchScale(1, 100, 100, 4), 1);
  assert.equal(pinchScale(2, 100, 150, 4), 3, 'it starts from the zoom it began at');
  assert.equal(pinchScale(1, 100, 900, 4), 4, 'never beyond the limit');
  assert.equal(pinchScale(2, 100, 10, 4), 1, 'never below fit');
  assert.equal(pinchScale(1, 100, 300, 0.5), 1, 'a limit below fit leaves the image at fit');
  assert.equal(pinchScale(2, 0, 50, 4), 2, 'no start distance leaves the zoom as it is');
});

test('a touchpad pinch changes the zoom by the same ratio in both directions, from fit to the limit', () => {
  const out = wheelScale(1, -50, 100, 8);
  assert.ok(Math.abs(out - Math.exp(0.5)) < 1e-9);
  assert.ok(Math.abs(wheelScale(out, 50, 100, 8) - 1) < 1e-9, 'the same distance back is where it began');
  assert.equal(wheelScale(1, -9999, 100, 4), 4, 'never beyond the limit');
  assert.equal(wheelScale(2, 9999, 100, 4), 1, 'never below fit');
});

test('moving the point a zoom grows from does not move the image', () => {
  // An image 400 wide from 0, zoomed 3 times round 100: its start edge is 0 + 0 + 100 * (1 - 3) = -200.
  const edge = (pan, origin, scale) => pan + origin * (1 - scale);
  const to = 300;
  const pan = reanchored(0, 3, 100, to);
  assert.equal(edge(pan, to, 3), edge(0, 100, 3));
  assert.equal(reanchored(40, 1, 100, to), 40, 'at fit the origin does not matter');
});

test('a pinch leaves no gap: an image larger than the viewport covers it, a smaller one stays inside it', () => {
  // The viewport 0 to 400; an image 800 wide grown round its start (fraction 0, pivot 0): it can move 0 to -400.
  assert.equal(pinchPan(50, 0, 0, 800, 0, 400), 0);
  assert.equal(pinchPan(-900, 0, 0, 800, 0, 400), -400);
  assert.equal(pinchPan(-120, 0, 0, 800, 0, 400), -120);
  // Round its end (fraction 1, pivot 800 with no pan, at the viewport's far edge when the image is 800 wide from 0): the start edge is pivot + pan - size.
  assert.equal(pinchPan(900, 800, 1, 800, 0, 400), 0, 'the start edge stops at the viewport start');
  assert.equal(pinchPan(-900, 800, 1, 800, 0, 400), -400, 'and the end edge at the viewport end');
  // An image 200 wide in the viewport 0 to 400, grown round its middle (fraction .5, pivot 100): it stays between the edges.
  assert.equal(pinchPan(-500, 100, 0.5, 200, 0, 400), 0);
  assert.equal(pinchPan(500, 100, 0.5, 200, 0, 400), 200);
  assert.equal(pinchPan(30, 100, 0.5, 200, 0, 400), 30);
});

test('a shrinking pinch pulls a gap closed, which a drag never does', () => {
  // The viewport 0 to 400; an image that was 800 wide and moved 300 towards the end, now 500 wide, round its start: its start edge must be at or before 0.
  assert.equal(pinchPan(300, 0, 0, 500, 0, 400), 0);
  assert.equal(panned(300, 0, 0, 800, 0, 400), 300, 'a drag leaves a gap as it is');
});

test('an image in a box of another proportion is drawn smaller than the box, centred: the picture is what zooms', () => {
  // A portrait image (640 by 853) in a box 640 wide and 676 high (the Lightbox on a computer): the height decides, and bars are left at the sides.
  const portrait = containFit(640, 853, 640, 676);
  assert.ok(Math.abs(portrait.height - 676) < 1e-9);
  assert.ok(Math.abs(portrait.width - 507.1) < 0.1);
  assert.ok(Math.abs(portrait.x - (640 - portrait.width) / 2) < 1e-9);
  assert.equal(portrait.y, 0);
  // A landscape image (1280 by 720) in a box 390 wide and 600 high (a phone): the width decides, and the bars are above and below.
  const landscape = containFit(1280, 720, 390, 600);
  assert.equal(landscape.width, 390);
  assert.ok(Math.abs(landscape.height - 219.375) < 1e-9);
  assert.equal(landscape.x, 0);
  assert.ok(Math.abs(landscape.y - (600 - 219.375) / 2) < 1e-9);
  // An image of the box's own proportions fills it; a small one is drawn larger (contain scales up too).
  assert.deepEqual(containFit(400, 300, 800, 600), { x: 0, y: 0, width: 800, height: 600 });
  assert.deepEqual(containFit(100, 100, 300, 200), { x: 50, y: 0, width: 200, height: 200 });
  assert.deepEqual(
    containFit(0, 0, 300, 200),
    { x: 0, y: 0, width: 300, height: 200 },
    'an image that has not loaded has no size: the picture is the box',
  );
});

test('the limit is the picture’s: a portrait image in a wide box zooms, the box would have said it cannot', () => {
  // The largest copy is 640 px wide. In a box 640 wide the portrait picture is 507 wide: it can be drawn 1.26 times larger. Measured by the box it could not (640 over 640).
  const picture = containFit(640, 853, 640, 676);
  assert.ok(Math.abs(zoomLimit(640, picture.width) - 1.262) < 0.001);
  assert.equal(zoomLimit(640, 640), 1);
});

test('+ goes from fit to the double tap’s zoom, never beyond the image’s own size, and - goes back to fit', () => {
  assert.equal(steppedZoom(1, 1, 2, 5), 2);
  assert.equal(steppedZoom(1, 1, 2, 1.5), 1.5, 'an image that is not twice its fit size stops at its own size');
  assert.equal(steppedZoom(1, 1, 2, 1), 1, 'an image shown at its own size has nothing to zoom');
  assert.equal(steppedZoom(2, -1, 2, 5), 1);
  assert.equal(steppedZoom(1, -1, 2, 5), 1);
});

test('+ takes a pinch that stopped short up to the step and never down from beyond it', () => {
  assert.equal(steppedZoom(1.4, 1, 2, 5), 2);
  assert.equal(steppedZoom(3.2, 1, 2, 5), 3.2);
  assert.equal(steppedZoom(3.2, -1, 2, 5), 1);
});

test('the buttons are disabled where they have nothing to do', () => {
  assert.deepEqual(zoomAvailable(1, 2, 5), { zoomIn: true, zoomOut: false });
  assert.deepEqual(zoomAvailable(1.4, 2, 5), { zoomIn: true, zoomOut: true });
  assert.deepEqual(zoomAvailable(2, 2, 5), { zoomIn: false, zoomOut: true });
  assert.deepEqual(zoomAvailable(3.2, 2, 5), { zoomIn: false, zoomOut: true });
  assert.deepEqual(zoomAvailable(1.5, 2, 1.5), { zoomIn: false, zoomOut: true }, 'at the image’s own size, which is below the step');
  assert.deepEqual(zoomAvailable(1, 2, 1), { zoomIn: false, zoomOut: false }, 'an image with nothing to zoom');
});
