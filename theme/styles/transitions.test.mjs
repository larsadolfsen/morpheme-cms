// The site's page transitions (theme/styles/transitions.css, theme/ui/transitions.ts; docs/superpowers/plans/2026-12-01-page-transitions.md, rules 1 to 3):
// the view transition is on whatever the visitor's motion setting, with reduced motion the page only fades, out and then in, on the fast effects spring, and every
// value is a declared token read with no fallback. Reads the files as text; no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REDUCED_MOTION_QUERY, TRANSITION_TYPES, transitionsReduced } from '../ui/transitions.ts';

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');
const css = read('./transitions.css').replace(/\/\*[\s\S]*?\*\//g, '');
const reduced = css.slice(css.indexOf(`@media (${REDUCED_MOTION_QUERY.slice(1, -1)})`));

test('the cross-document view transition is on for every visitor, not only with no-preference', () => {
  assert.match(css, /^\s*@view-transition\s*\{\s*navigation:\s*auto;\s*\}/m);
  assert.ok(css.indexOf('@view-transition') < css.indexOf('@media'), '@view-transition is outside every media query');
  assert.ok(
    !/no-preference/.test(read('./site-page.css').match(/@view-transition[\s\S]{0,40}/)?.[0] ?? ''),
    'site-page.css no longer holds it',
  );
  assert.ok(!/@view-transition/.test(read('./site-page.css').replace(/\/\*[\s\S]*?\*\//g, '')));
});

test('with reduced motion the old page fades out and then the new one fades in, on the fast effects spring', () => {
  assert.match(
    reduced,
    /::view-transition-old\(root\)\s*\{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    reduced,
    /::view-transition-new\(root\)\s*\{\s*animation: mo-transition-fade-in var\(--mo-sys-motion-spring-fast-effects\) var\(--mo-sys-motion-spring-fast-effects-duration\) both;/,
  );
});

test('only opacity changes: no slide, no scale', () => {
  const keyframes = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)];
  assert.deepEqual(keyframes.map((m) => m[1]).sort(), ['mo-transition-fade-in', 'mo-transition-fade-out']);
  for (const [, , body] of keyframes) assert.ok(!/transform|translate|scale/.test(body));
  assert.ok(!/transform|translate|scale/.test(reduced));
});

test('every value is a spring variable, with no fallback, no duration and no curve of its own', () => {
  assert.ok(!/var\([^)]*,/.test(css), 'a var() with a fallback');
  assert.ok(!/cubic-bezier|\d(ms|s)\b/.test(css), 'a duration or a curve written here');
  for (const name of ['--mo-sys-motion-spring-fast-effects', '--mo-sys-motion-spring-fast-effects-duration']) {
    assert.ok(read('./tokens/blocks/sys.css').includes(`${name}:`), `${name} is declared in its token file`);
  }
});

test('the two directions are named, and reduced motion is the visitor setting', () => {
  assert.deepEqual([...TRANSITION_TYPES], ['forward', 'backward']);
  assert.equal(REDUCED_MOTION_QUERY, '(prefers-reduced-motion: reduce)');
  assert.equal(transitionsReduced(), true, 'without a browser it is reduced');
  const had = globalThis.matchMedia;
  try {
    globalThis.matchMedia = (query) => ({ matches: query === REDUCED_MOTION_QUERY });
    assert.equal(transitionsReduced(), true);
    globalThis.matchMedia = () => ({ matches: false });
    assert.equal(transitionsReduced(), false);
  } finally {
    if (had) globalThis.matchMedia = had;
    else delete globalThis.matchMedia;
  }
});
