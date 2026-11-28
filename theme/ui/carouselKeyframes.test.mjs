import test from 'node:test';
import assert from 'node:assert/strict';
import { keptSamples } from './carouselKeyframes.mjs';

const lerp = (a, b, t) => a + (b - a) * t;
/** The check the script ran before: all samples between the anchor and n looked at again for each n. */
const before = (values, tolerance) => {
  const kept = [0];
  let anchor = 0;
  for (let n = 2; n < values.length; n++) {
    const ok = values
      .slice(anchor + 1, n)
      .every((v, m) => v.every((x, c) => Math.abs(x - lerp(values[anchor][c], values[n][c], (m + 1) / (n - anchor))) < tolerance));
    if (!ok) kept.push((anchor = n - 1));
  }
  kept.push(values.length - 1);
  return [...new Set(kept)];
};

test('a flat or straight stretch keeps only its two ends', () => {
  assert.deepEqual(
    keptSamples(
      Array.from({ length: 500 }, () => [3]),
      0.05,
    ),
    [0, 499],
  );
  assert.deepEqual(
    keptSamples(
      Array.from({ length: 500 }, (_, n) => [n * 0.5, n * 2]),
      0.05,
    ),
    [0, 499],
  );
});

test('a bend is kept', () => {
  const values = Array.from({ length: 101 }, (_, n) => [n < 50 ? 0 : (n - 50) * 4]);
  const kept = keptSamples(values, 0.05);
  assert.ok(kept.includes(49) || kept.includes(50));
  assert.equal(kept[0], 0);
  assert.equal(kept.at(-1), 100);
});

test('short lists keep their ends', () => {
  assert.deepEqual(keptSamples([[1]], 0.05), [0]);
  assert.deepEqual(keptSamples([[1], [2]], 0.05), [0, 1]);
  assert.deepEqual(keptSamples([[1], [2], [9]], 0.05), [0, 1, 2]);
});

test('the same samples as the check it replaces, on shapes like an item passing a window', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let round = 0; round < 60; round++) {
    const count = 3 + Math.floor(rnd() * 900);
    const a = Math.floor(rnd() * count);
    const b = a + Math.floor(rnd() * (count - a));
    const values = Array.from({ length: count }, (_, n) => {
      const t = n < a ? 0 : n > b ? 1 : (n - a) / Math.max(1, b - a);
      return [t * t * 80 + (n % 7) * 0.0123, t * 20, Math.sin(t * 3) * 10];
    });
    assert.deepEqual(keptSamples(values, 0.05), before(values, 0.05), `round ${round}`);
  }
});

test('every dropped sample is within the tolerance of the line between the samples kept, on values rounded as the script rounds them', () => {
  const values = Array.from({ length: 700 }, (_, n) => {
    const t = Math.min(1, Math.max(0, (n - 200) / 300));
    return [Math.round(t * t * 80 * 100) / 100, Math.round(t * 20 * 100) / 100, Math.round(t * 1000) / 1000];
  });
  const kept = keptSamples(values, 0.05);
  for (let k = 0; k < kept.length - 1; k++)
    for (let n = kept[k] + 1; n < kept[k + 1]; n++)
      values[n].forEach((x, c) =>
        assert.ok(
          Math.abs(x - lerp(values[kept[k]][c], values[kept[k + 1]][c], (n - kept[k]) / (kept[k + 1] - kept[k]))) < 0.05 + 1e-9,
          `sample ${n}`,
        ),
      );
});
