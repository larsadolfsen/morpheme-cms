// Which samples of a carousel item's shape the scroll-driven keyframes keep (carouselLayout.ts, drive()). Plain JavaScript so it is tested without a build (carouselKeyframes.test.mjs).

/**
 * The samples a straight line between them does not give: `values[n]` is the item's channels (shift, inset, fade) with the row scrolled to sample n. A line is run from the last kept sample
 * (the anchor) as far as every sample between stays within `tolerance` of it; the sample before the first one that does not fit is kept. The two ends are always kept.
 * One pass: for each channel the slopes a line from the anchor may have, so that every sample before n is within `tolerance` of it, narrow as the samples come (the old check ran over all of them
 * again for each n, which for the long, flat stretch of an item far from the window grew with the square of the row's length: seconds of the page's first load on a phone).
 * @param {number[][]} values @param {number} tolerance @returns {number[]}
 */
export function keptSamples(values, tolerance) {
  const kept = [0];
  const last = values.length - 1;
  if (last < 1) return [...new Set([...kept, last])].filter((n) => n >= 0);
  const channels = values[0].length;
  let anchor = 0;
  let low = new Array(channels).fill(-Infinity);
  let high = new Array(channels).fill(Infinity);
  for (let n = 2; n < values.length; n++) {
    // The sample before n is now between the anchor and n.
    const m = n - 1;
    for (let c = 0; c < channels; c++) {
      const run = m - anchor;
      low[c] = Math.max(low[c], (values[m][c] - tolerance - values[anchor][c]) / run);
      high[c] = Math.min(high[c], (values[m][c] + tolerance - values[anchor][c]) / run);
    }
    let ok = true;
    for (let c = 0; c < channels && ok; c++) {
      const slope = (values[n][c] - values[anchor][c]) / (n - anchor);
      ok = slope > low[c] && slope < high[c];
    }
    if (!ok) {
      kept.push((anchor = n - 1));
      low = new Array(channels).fill(-Infinity);
      high = new Array(channels).fill(Infinity);
    }
  }
  kept.push(last);
  return [...new Set(kept)];
}
