import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fontLoader, fontMetrics, withFontSizeAdjust, xHeightRatio } from './fontFallback.mjs';

const roboto = new URL('../node_modules/@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2', import.meta.url);
const metricsOf = await fontMetrics();
const load = () => readFileSync(roboto);
const face = (family, src = '/a.woff2') => `@font-face{font-family:"${family}";src:url(${src})format("woff2")}`;
const sans = 'var(--mo-ref-typeface-fallback-sans-serif)';

test("the number is the font file's x-height over its em (Roboto: 1082 / 2048)", () => {
  assert.equal(xHeightRatio('Roboto', '/a.woff2', readFileSync(roboto), metricsOf), 0.528);
});

test('the stylesheet gets font-size-adjust for the typeface of the page, after everything else', () => {
  const css = `${face('Test Sans')}:root{--mo-ref-typeface-plain:"Test Sans", ${sans};--mo-ref-typeface-brand:"Test Sans", ${sans}}`;
  assert.equal(withFontSizeAdjust(css, load, metricsOf), `${css}body{font-size-adjust:0.528}`);
});

test('a stylesheet with no self-hosted typeface is left as it is', () => {
  const css = `:root{--mo-ref-typeface-plain:ui-sans-serif, ${sans}}`;
  assert.equal(withFontSizeAdjust(css, load, metricsOf), css);
});

test('a self-hosted font the build cannot read stops the build, naming the font and the file', () => {
  const css = `${face('Test Sans', '/gone.woff2')}:root{--mo-ref-typeface-plain:"Test Sans", ${sans}}`;
  assert.throws(() => withFontSizeAdjust(css, () => undefined, metricsOf), /"Test Sans" \(\/gone\.woff2\)/);
  assert.throws(() => withFontSizeAdjust(css, () => Buffer.from('not a font'), metricsOf), /"Test Sans" \(\/gone\.woff2\)/);
});

test('a self-hosted font with no fallback token after it stops the build, naming the font and the file', () => {
  for (const stack of ['"Test Sans", sans-serif', '"Test Sans"', `"Test Sans", Arial, ${sans}`])
    assert.throws(
      () => withFontSizeAdjust(`${face('Test Sans')}:root{--mo-ref-typeface-plain:${stack}}`, load, metricsOf),
      /"Test Sans" \(\/a\.woff2\).*not followed by a fallback token/,
      stack,
    );
});

test('font files are read from the built folder only', () => {
  const read = fontLoader(new URL('../node_modules/', import.meta.url).pathname);
  assert.ok(read('/@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2'));
  assert.equal(read('/../package.json'), undefined);
  assert.equal(read('a.woff2'), undefined);
});
