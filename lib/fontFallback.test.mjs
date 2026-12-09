import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  countWords,
  fallbackFace,
  fontLoader,
  fontMetrics,
  kindOf,
  localFace,
  nameFallbacks,
  STAND_INS,
  withFontFallbacks,
} from './fontFallback.mjs';

const roboto = new URL('../node_modules/@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2', import.meta.url);
const wide = { unitsPerEm: 1000, ascent: 1000, descent: -250, lineGap: 100, width: (text) => text.length * 0.6 };
const arial = (text) => text.length * 0.5;
const text = countWords('Hello world, this is a page of text.');

test('a fallback face scales the system font to the web font and keeps its line box', () => {
  const face = fallbackFace('Test Sans', wide, '100 900', 'normal', text, arial, 'sans-serif');
  assert.match(face, /^@font-face\{font-family:"Test Sans Fallback";src:local\("Arial"\),local\("Liberation Sans"\);size-adjust/);
  assert.match(face, /size-adjust:1[0-9]{2}(\.[0-9]+)?%/);
  // 1000 units, ascent 1000: the override is the ascent over the em, scaled back by size-adjust
  const adjust = Number(/size-adjust:([\d.]+)%/.exec(face)[1]) / 100;
  assert.ok(Math.abs(Number(/ascent-override:([\d.]+)%/.exec(face)[1]) / 100 - 1 / adjust) < 0.001);
  assert.match(face, /descent-override:[\d.]+%;line-gap-override:[\d.]+%;font-weight:100 900;font-style:normal\}$/);
});

test('the fallback is named right after its family, in every list that has it, and in no @font-face', () => {
  const css =
    '@font-face{font-family:"Test Sans";src:url(/a.woff2)}:root{--mo-ref-typeface-plain:"Test Sans",ui-sans-serif,sans-serif;--x:1}h1{font-family:\'Test Sans\' , serif}p{font-family:Other,serif}';
  const families = new Map([['Test Sans', ['Test Sans Fallback']]]);
  const out = nameFallbacks(css, families);
  assert.ok(out.startsWith('@font-face{font-family:"Test Sans";src:url(/a.woff2)}'));
  assert.ok(out.includes('--mo-ref-typeface-plain:"Test Sans", "Test Sans Fallback",ui-sans-serif,sans-serif'));
  assert.ok(out.includes('font-family:\'Test Sans\' , "Test Sans Fallback", serif'));
  assert.ok(out.includes('p{font-family:Other,serif}'));
  assert.equal(nameFallbacks(out, families), out, 'a second pass adds nothing');
});

test('a font file that cannot be read is skipped, the others get their face', async () => {
  const css =
    '@font-face{font-family:A;src:url(/a.woff2)format("woff2")}@font-face{font-family:B;src:url(/missing.woff2)}@font-face{font-family:C;src:url(/c.eot)}@font-face{font-family:D;src:url(/d.woff2)}:root{--f:A,B,C,D,sans-serif}';
  const load = (address) => (address === '/a.woff2' ? new Uint8Array([1]) : address === '/d.woff2' ? new Uint8Array([2]) : undefined);
  const metricsOf = async (bytes) => {
    if (bytes[0] === 2) throw new Error('not a font');
    return wide;
  };
  const fonts = { metricsOf, systemWidths: { 'sans-serif': arial } };
  const out = await withFontFallbacks(css, load, fonts, text);
  assert.ok(out.includes('font-family:"A Fallback"'));
  for (const skipped of ['B', 'C', 'D']) assert.ok(!out.includes(`"${skipped} Fallback"`), skipped);
  assert.ok(out.includes(':root{--f:A, "A Fallback",B,C,D,sans-serif}'));
  assert.equal(await withFontFallbacks('p{color:red}', load, fonts, text), 'p{color:red}');
});

test("a theme's own font gets its own face from its file, whatever the name", async () => {
  const fonts = await fontMetrics();
  assert.ok(fonts, 'fontkit and the three stand-in twins are installed');
  const css =
    '@font-face{font-family:"Test Theme Sans";font-weight:100 900;src:url(/_astro/t.woff2)format("woff2-variations")}:root{--mo-ref-typeface-brand:"Test Theme Sans",sans-serif}';
  const out = await withFontFallbacks(css, () => readFileSync(roboto), fonts, text);
  const face = /@font-face\{font-family:"Test Theme Sans Fallback"[^}]*\}/.exec(out)?.[0];
  assert.ok(face, 'the face is made');
  assert.match(face, /size-adjust:9[5-9]\.\d+%|size-adjust:10[0-5]\.\d+%/);
  assert.match(face, /ascent-override:9[0-4]\.\d+%/); // Roboto: 1900 / 2048 over the adjust
  assert.ok(out.includes('--mo-ref-typeface-brand:"Test Theme Sans", "Test Theme Sans Local", "Test Theme Sans Fallback",sans-serif'));
  assert.match(out, /@font-face\{font-family:"Test Theme Sans Local";src:local\("Roboto( Regular)?"\)/);
});

test('a relative or unsafe address is not read outside the site', () => {
  const load = fontLoader('/nonexistent-site-root');
  assert.equal(load('../etc/passwd'), undefined);
  assert.equal(load('relative.woff2'), undefined);
  assert.equal(load('/_astro/none.woff2'), undefined);
});

test('the kind of a font is the generic family the theme names after it', () => {
  const stack = (list) => `@font-face{font-family:"F";src:url(/f.woff2)}:root{--mo-ref-typeface-plain:${list}}`;
  assert.equal(kindOf(stack('"F", Roboto, ui-sans-serif, system-ui, sans-serif'), 'F', '/f.woff2'), 'sans-serif');
  assert.equal(kindOf(stack('"F", system-ui'), 'F', '/f.woff2'), 'sans-serif');
  assert.equal(kindOf(stack('"F", Georgia, serif'), 'F', '/f.woff2'), 'serif');
  assert.equal(kindOf(`body{font-family:'F',ui-monospace,monospace}`, 'F', '/f.woff2'), 'monospace');
  assert.equal(kindOf(stack('Other, serif, "F", monospace'), 'F', '/f.woff2'), 'monospace', 'what comes before the font does not count');
});

test('a self-hosted font with no generic family after it fails, naming the family and the file; two kinds fail too', () => {
  const css = '@font-face{font-family:"No Kind";src:url(/_astro/nk.woff2)}:root{--mo-ref-typeface-plain:"No Kind",Roboto;--x:serif}';
  assert.throws(() => kindOf(css, 'No Kind', '/_astro/nk.woff2'), /"No Kind" \(\/_astro\/nk\.woff2\).*no generic family/);
  assert.throws(() => kindOf('a{font-family:"F",serif}b{font-family:"F",monospace}', 'F', '/f.woff2'), /different generic families/);
  assert.throws(() => kindOf('p{font-family:"F"}', 'F', '/f.woff2'), /no generic family/);
});

test('withFontFallbacks fails the build for a font of no kind, and does not for a face it cannot read', async () => {
  const fonts = { metricsOf: async () => wide, systemWidths: { 'sans-serif': arial } };
  const load = () => new Uint8Array([1]);
  await assert.rejects(
    withFontFallbacks('@font-face{font-family:"No Kind";src:url(/nk.woff2)}:root{--f:"No Kind"}', load, fonts, text),
    /"No Kind" \(\/nk\.woff2\)/,
  );
  const eot = '@font-face{font-family:"Old";src:url(/old.eot)}:root{--f:"Old"}';
  assert.equal(await withFontFallbacks(eot, load, fonts, text), eot);
});

test('each kind of font gets its own stand-in, measured with its own twin', async () => {
  const fonts = await fontMetrics();
  assert.deepEqual(Object.keys(fonts.systemWidths).sort(), Object.keys(STAND_INS).sort());
  const lora = readFileSync(new URL('../node_modules/@fontsource/lora/files/lora-latin-400-normal.woff2', import.meta.url));
  const face = (kind) => `@font-face{font-family:"Test";src:url(/t.woff2)}:root{--f:"Test",${kind}}`;
  const out = {};
  for (const kind of Object.keys(STAND_INS)) out[kind] = await withFontFallbacks(face(kind), () => lora, fonts, text);
  assert.match(out.serif, /font-family:"Test Fallback";src:local\("Times New Roman"\),local\("Liberation Serif"\);size-adjust/);
  assert.match(out.monospace, /src:local\("Courier New"\),local\("Liberation Mono"\);size-adjust/);
  assert.match(out['sans-serif'], /src:local\("Arial"\),local\("Liberation Sans"\);size-adjust/);
  const adjust = (css) => Number(/size-adjust:([\d.]+)%/.exec(css)[1]);
  // the three twins are three different fonts, so the same font is scaled three different ways
  assert.equal(new Set(Object.values(out).map(adjust)).size, 3);
});

test("the own-name face names the device's copy of the font, and comes first in the stack", () => {
  const face = localFace('Test', { fullName: 'Roboto', postscriptName: 'Roboto-Regular' }, '100 900', 'normal');
  assert.equal(
    face,
    '@font-face{font-family:"Test Local";src:local("Roboto"),local("Roboto-Regular");font-weight:100 900;font-style:normal}',
  );
  assert.equal(localFace('Test', {}, '', ''), undefined);
});
