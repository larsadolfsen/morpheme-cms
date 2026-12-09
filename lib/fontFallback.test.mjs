import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { countWords, fallbackFace, fontLoader, fontMetrics, nameFallbacks, withFontFallbacks } from './fontFallback.mjs';

const roboto = new URL('../node_modules/@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2', import.meta.url);
const wide = { unitsPerEm: 1000, ascent: 1000, descent: -250, lineGap: 100, width: (text) => text.length * 0.6 };
const arial = (text) => text.length * 0.5;
const text = countWords('Hello world, this is a page of text.');

test('a fallback face scales the system font to the web font and keeps its line box', () => {
  const face = fallbackFace('Test Sans', wide, '100 900', 'normal', text, arial);
  assert.match(face, /^@font-face\{font-family:"Test Sans Fallback";src:local\(Arial\)/);
  assert.match(face, /size-adjust:1[0-9]{2}(\.[0-9]+)?%/);
  // 1000 units, ascent 1000: the override is the ascent over the em, scaled back by size-adjust
  const adjust = Number(/size-adjust:([\d.]+)%/.exec(face)[1]) / 100;
  assert.ok(Math.abs(Number(/ascent-override:([\d.]+)%/.exec(face)[1]) / 100 - 1 / adjust) < 0.001);
  assert.match(face, /descent-override:[\d.]+%;line-gap-override:[\d.]+%;font-weight:100 900;font-style:normal\}$/);
});

test('the fallback is named right after its family, in every list that has it, and in no @font-face', () => {
  const css =
    '@font-face{font-family:"Test Sans";src:url(/a.woff2)}:root{--mo-ref-typeface-plain:"Test Sans",ui-sans-serif,sans-serif;--x:1}h1{font-family:\'Test Sans\' , serif}p{font-family:Other,serif}';
  const out = nameFallbacks(css, new Set(['Test Sans']));
  assert.ok(out.startsWith('@font-face{font-family:"Test Sans";src:url(/a.woff2)}'));
  assert.ok(out.includes('--mo-ref-typeface-plain:"Test Sans", "Test Sans Fallback",ui-sans-serif,sans-serif'));
  assert.ok(out.includes('font-family:\'Test Sans\' , "Test Sans Fallback", serif'));
  assert.ok(out.includes('p{font-family:Other,serif}'));
  assert.equal(nameFallbacks(out, new Set(['Test Sans'])), out, 'a second pass adds nothing');
});

test('a font file that cannot be read is skipped, the others get their face', async () => {
  const css =
    '@font-face{font-family:A;src:url(/a.woff2)format("woff2")}@font-face{font-family:B;src:url(/missing.woff2)}@font-face{font-family:C;src:url(/c.eot)}@font-face{font-family:D;src:url(/d.woff2)}:root{--f:A,B,C,D}';
  const load = (address) => (address === '/a.woff2' ? new Uint8Array([1]) : address === '/d.woff2' ? new Uint8Array([2]) : undefined);
  const metricsOf = async (bytes) => {
    if (bytes[0] === 2) throw new Error('not a font');
    return wide;
  };
  const fonts = { metricsOf, systemWidth: arial };
  const out = await withFontFallbacks(css, load, fonts, text);
  assert.ok(out.includes('font-family:"A Fallback"'));
  for (const skipped of ['B', 'C', 'D']) assert.ok(!out.includes(`"${skipped} Fallback"`), skipped);
  assert.ok(out.includes(':root{--f:A, "A Fallback",B,C,D}'));
  assert.equal(await withFontFallbacks('p{color:red}', load, fonts, text), 'p{color:red}');
});

test("a theme's own font gets its own face from its file, whatever the name", async () => {
  const fonts = await fontMetrics();
  assert.ok(fonts, 'fontkit and Arimo are installed');
  const css =
    '@font-face{font-family:"Test Theme Sans";font-weight:100 900;src:url(/_astro/t.woff2)format("woff2-variations")}:root{--mo-ref-typeface-brand:"Test Theme Sans",serif}';
  const out = await withFontFallbacks(css, () => readFileSync(roboto), fonts, text);
  const face = /@font-face\{font-family:"Test Theme Sans Fallback"[^}]*\}/.exec(out)?.[0];
  assert.ok(face, 'the face is made');
  assert.match(face, /size-adjust:9[5-9]\.\d+%|size-adjust:10[0-5]\.\d+%/);
  assert.match(face, /ascent-override:9[0-4]\.\d+%/); // Roboto: 1900 / 2048 over the adjust
  assert.ok(out.includes('--mo-ref-typeface-brand:"Test Theme Sans", "Test Theme Sans Fallback",serif'));
});

test('a relative or unsafe address is not read outside the site', () => {
  const load = fontLoader('/nonexistent-site-root');
  assert.equal(load('../etc/passwd'), undefined);
  assert.equal(load('relative.woff2'), undefined);
  assert.equal(load('/_astro/none.woff2'), undefined);
});
