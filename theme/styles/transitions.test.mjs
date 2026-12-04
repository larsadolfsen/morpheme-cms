// The site's page transitions (theme/styles/transitions.css, theme/ui/transitions.ts; docs/superpowers/plans/2026-12-01-page-transitions.md, rules 1 to 3):
// the view transition is on whatever the visitor's motion setting, with reduced motion the page only fades, out and then in, on the fast effects spring, a deeper page
// slides in and Back slides out, and every value is a declared token read with no fallback. Reads the files as text; no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REDUCED_MOTION_QUERY, TRANSITION_TYPES, transitionTypeScript, transitionsReduced } from '../ui/transitions.ts';
import { SPRINGS, motionCss, springCss } from '../../lib/motion.ts';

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

test('with reduced motion only opacity changes: no slide, no scale', () => {
  const keyframes = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?\})\s*\}/g)];
  const names = keyframes.map((m) => m[1]).sort();
  assert.deepEqual(names, [
    'mo-transition-fade-in',
    'mo-transition-fade-out',
    'mo-transition-slide-in-from-end',
    'mo-transition-slide-in-from-start',
    'mo-transition-slide-out-to-end',
    'mo-transition-slide-out-to-start',
  ]);
  for (const [, name, body] of keyframes) {
    assert.equal(/transform/.test(body), name.includes('slide'), `${name} moves exactly when it is a slide`);
    assert.ok(!/scale|opacity.*translate/.test(body), `${name} has no scale`);
  }
  assert.ok(!/transform|translate|scale|slide/.test(reduced.slice(0, reduced.indexOf('@media (prefers-reduced-motion: no-preference)'))));
  assert.ok(!/slide/.test(reduced.split('@media (prefers-reduced-motion: no-preference)')[0]), 'the reduced block holds no slide');
});

test('every value is a spring variable, with no fallback, no duration and no curve of its own', () => {
  assert.ok(!/var\([^)]*,/.test(css), 'a var() with a fallback');
  assert.ok(!/cubic-bezier|\d(ms|s)\b/.test(css), 'a duration or a curve written here');
  for (const name of ['--mo-sys-motion-spring-fast-effects', '--mo-sys-motion-spring-fast-effects-duration']) {
    assert.ok(read('./tokens/blocks/sys.css').includes(`${name}:`), `${name} is declared in its token file`);
  }
});

test('the types are named, and reduced motion is the visitor setting', () => {
  assert.deepEqual([...TRANSITION_TYPES], ['top-level', 'forward', 'backward']);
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

const motionRules = () =>
  css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'), css.indexOf('@keyframes mo-transition-fade-out'));

test('a move that is not forward or backward (the header, the same depth) fades the old page out on the fast effects spring and then the new one in on the default one', () => {
  const rules = motionRules();
  assert.match(
    rules,
    /:root:not\(:active-view-transition-type\(forward, backward\)\)::view-transition-old\(root\)\s*\{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    rules,
    /:root:not\(:active-view-transition-type\(forward, backward\)\)::view-transition-new\(root\)\s*\{\s*animation: mo-transition-fade-in var\(--mo-sys-motion-spring-default-effects\) var\(--mo-sys-motion-spring-fast-effects-duration\) both;/,
  );
  assert.ok(read('./tokens/blocks/sys.css').includes('--mo-sys-motion-spring-default-effects:'));
});

test('forward slides the new page in from the inline end and the old one out, backward the reverse, on the slow spatial spring with a quick fade', () => {
  const rules = motionRules();
  const rule = (type, side, animation) =>
    assert.match(
      rules,
      new RegExp(
        `:root:active-view-transition-type\\(${type}\\)::view-transition-${side}\\(root\\)\\s*\\{\\s*animation:\\s*${animation[0]} var\\(--mo-sys-motion-spring-slow-spatial\\) both,\\s*${animation[1]} var\\(--mo-sys-motion-spring-fast-effects\\) both;`,
      ),
      `${type} ${side}`,
    );
  rule('forward', 'old', ['mo-transition-slide-out-to-start', 'mo-transition-fade-out']);
  rule('forward', 'new', ['mo-transition-slide-in-from-end', 'mo-transition-fade-in']);
  rule('backward', 'old', ['mo-transition-slide-out-to-end', 'mo-transition-fade-out']);
  rule('backward', 'new', ['mo-transition-slide-in-from-start', 'mo-transition-fade-in']);
  assert.ok(!/bounce|overshoot/i.test(rules), 'no bounce');
  assert.ok(!/spring-(fast|default)-spatial/.test(rules), 'a page is a full screen: only the slow spatial spring slides');
});

test('the slide reads its distance and its direction from tokens, the calculation in the token file, and the direction is mirrored for right-to-left text', () => {
  const tokens = readFileSync(new URL('./tokens/base/sys.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(tokens, /--mo-comp-theme-page-slide-distance:\s*1\.875rem;/, '30 dp');
  assert.match(tokens, /--mo-comp-theme-page-slide-direction:\s*1;/);
  assert.match(tokens, /:root:dir\(rtl\)\s*\{\s*--mo-comp-theme-page-slide-direction:\s*-1;/);
  assert.match(
    tokens,
    /--mo-comp-theme-page-slide-end:\s*calc\(var\(--mo-comp-theme-page-slide-distance\) \* var\(--mo-comp-theme-page-slide-direction\)\);/,
  );
  assert.match(
    tokens,
    /--mo-comp-theme-page-slide-start:\s*calc\(var\(--mo-comp-theme-page-slide-distance\) \* var\(--mo-comp-theme-page-slide-direction\) \* -1\);/,
  );
  assert.ok(!/calc\(/.test(css), 'transitions.css calculates nothing');
  for (const [name, token] of [
    ['mo-transition-slide-out-to-start', 'start'],
    ['mo-transition-slide-out-to-end', 'end'],
    ['mo-transition-slide-in-from-end', 'end'],
    ['mo-transition-slide-in-from-start', 'start'],
  ]) {
    assert.match(
      css,
      new RegExp(
        `@keyframes ${name}\\s*\\{\\s*(to|from)\\s*\\{\\s*transform: translateX\\(var\\(--mo-comp-theme-page-slide-${token}\\)\\);`,
      ),
      name,
    );
  }
});

test('no cross-fade of the browser is left: its token and its rule are gone', () => {
  const page = read('./site-page.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/view-transition/.test(page));
  for (const file of ['./site-page.css', './transitions.css', './tokens/base/sys.css']) {
    assert.ok(!/page-fade/.test(read(file)), `${file} has no page-fade`);
  }
});

test('an expressive site slides its pages on the standard scheme springs; no other scheme and no fade needs it', () => {
  const standard = springCss(SPRINGS.standard.spatial.slow);
  const expressive = motionCss('expressive');
  const rule = expressive.slice(expressive.indexOf(':root:active-view-transition-type(forward,backward)'));
  assert.match(rule, /::view-transition-old\(root\),:root:active-view-transition-type\(forward,backward\)::view-transition-new\(root\)\{/);
  assert.ok(
    rule.includes(`--mo-sys-motion-spring-slow-spatial:${standard.duration}ms ${standard.easing};`),
    'slow spatial is the standard scheme',
  );
  assert.ok(rule.includes(`--mo-sys-motion-spring-slow-spatial-duration:${standard.duration}ms;`));
  assert.notEqual(springCss(SPRINGS.expressive.spatial.slow).easing, standard.easing, 'it is not the expressive one');
  for (const scheme of ['standard', 'calm']) assert.ok(!motionCss(scheme).includes('view-transition'), scheme);
  assert.deepEqual(SPRINGS.expressive.effects, SPRINGS.standard.effects, 'the fades move the same on every scheme');
});

// Runs the script the way a browser would: its listener for `pagereveal`, a page at `here` that arrived from `from`; `index` is the history entry's place, `kind`
// how the visitor got there (`push` for a link, `traverse` for Back and Forward).
function reveal({
  hrefs = ['/services', '/about'],
  here = 'https://site.test/about/',
  from = 'https://site.test/',
  viewTransition = true,
  activation = true,
  kind = 'push',
  fromIndex = 0,
  index = 1,
}) {
  let listener;
  const types = new Set();
  const location = new URL(here);
  const navigation = {
    activation: activation && { navigationType: kind, from: from && { url: from, index: fromIndex }, entry: { url: here, index } },
  };
  new Function('location', 'navigation', 'addEventListener', transitionTypeScript(hrefs))(location, navigation, (name, fn) => {
    assert.equal(name, 'pagereveal');
    listener = fn;
  });
  listener({ viewTransition: viewTransition && { types } });
  return [...types];
}

const site = (path) => `https://site.test${path}`;

test('a move between two destinations of the header gets the type top-level, whatever its depth', () => {
  const hrefs = ['/services', '/about/', '/blog', '/services/web', 'https://elsewhere.test/shop'];
  assert.deepEqual(reveal({ hrefs }), ['top-level'], 'the logo to a menu item (a trailing slash counts the same)');
  assert.deepEqual(reveal({ hrefs, here: site('/blog'), from: site('/services/') }), ['top-level']);
  assert.deepEqual(reveal({ hrefs, here: site('/'), from: site('/blog?x=1#top') }), ['top-level'], 'to the front page');
  assert.deepEqual(
    reveal({ hrefs, here: site('/services/web'), from: site('/services') }),
    ['top-level'],
    'two destinations, though the second is deeper',
  );
  assert.deepEqual(
    reveal({ hrefs, kind: 'traverse', here: site('/about'), from: site('/blog'), fromIndex: 3, index: 2 }),
    ['top-level'],
    'Back between two destinations',
  );
});

test('a link to a deeper path is forward: more segments', () => {
  assert.deepEqual(reveal({ here: site('/services/seo/'), from: site('/services/') }), ['forward']);
  assert.deepEqual(reveal({ here: site('/blog/a-post/'), from: site('/blog') }), ['forward'], 'blog to post');
  assert.deepEqual(reveal({ here: site('/blog/a-post/'), from: site('/') }), ['forward'], 'two levels at once');
  assert.deepEqual(reveal({ here: site('/shop/'), from: site('/') }), ['forward'], 'a page that is not in the menu');
  assert.deepEqual(reveal({ here: site('/a/b/c'), from: site('/a/b///') }), ['forward'], 'slashes and a trailing slash do not count');
  assert.deepEqual(
    reveal({ here: site('/services/seo?x=1#top'), from: site('/services') }),
    ['forward'],
    'a query and a hash do not count',
  );
});

test('a link to a shallower path is backward: fewer segments', () => {
  assert.deepEqual(reveal({ here: site('/services/'), from: site('/services/seo/') }), ['backward']);
  assert.deepEqual(reveal({ here: site('/blog/'), from: site('/blog/a-post/') }), ['backward'], 'post to blog');
  assert.deepEqual(reveal({ here: site('/shop/'), from: site('/shop/a/b/') }), ['backward']);
  assert.deepEqual(reveal({ here: site('/'), from: site('/shop/a/') }), ['backward'], 'home from a deep page');
});

test('browser Back is backward, whatever the paths; Forward and links follow the depth', () => {
  const back = { kind: 'traverse', fromIndex: 4, index: 3 };
  assert.deepEqual(reveal({ ...back, here: site('/services/seo/'), from: site('/shop/') }), ['backward'], 'to a deeper page');
  assert.deepEqual(reveal({ ...back, here: site('/shop/b/'), from: site('/shop/a/') }), ['backward'], 'to the same depth');
  assert.deepEqual(reveal({ ...back, here: site('/shop/'), from: site('/shop/a/') }), ['backward'], 'to a shallower page');
  const forward = { kind: 'traverse', fromIndex: 3, index: 4 };
  assert.deepEqual(reveal({ ...forward, here: site('/shop/a/'), from: site('/shop/') }), ['forward'], 'Forward to a deeper page');
  assert.deepEqual(reveal({ ...forward, here: site('/shop/'), from: site('/shop/a/') }), ['backward'], 'Forward to a shallower page');
  assert.deepEqual(reveal({ ...forward, here: site('/shop/b/'), from: site('/shop/a/') }), [], 'Forward to the same depth');
  assert.deepEqual(reveal({ kind: 'replace', here: site('/shop/a/'), from: site('/shop/') }), ['forward'], 'a replace follows the depth');
});

test('every other move has no type and fades: the same depth, the same page, another site, a first visit, no transition', () => {
  assert.deepEqual(reveal({ here: site('/blog/b/'), from: site('/blog/a/') }), [], 'the same depth');
  assert.deepEqual(reveal({ here: site('/shop/'), from: site('/other/') }), [], 'the same depth, not in the menu');
  assert.deepEqual(reveal({ here: site('/about/'), from: site('/about') }), [], 'a reload');
  assert.deepEqual(reveal({ here: site('/about/?x=1'), from: site('/about/') }), [], 'the same page');
  assert.deepEqual(
    reveal({ hrefs: ['https://site.test.evil/about'], here: site('/about'), from: site('/') }),
    ['forward'],
    'an address of another origin is no destination, so the depth decides',
  );
  assert.deepEqual(reveal({ from: 'https://elsewhere.test/a/b/' }), [], 'a page of another site');
  assert.deepEqual(reveal({ from: null }), [], 'no earlier page');
  assert.deepEqual(reveal({ activation: false }), [], 'no activation');
  assert.deepEqual(reveal({ viewTransition: false }), [], 'no view transition');
});

test('the script is data-safe in a page: no closing tag can come out of an address', () => {
  assert.ok(!/<\/script/i.test(transitionTypeScript(['/</script><script>alert(1)'])));
});
