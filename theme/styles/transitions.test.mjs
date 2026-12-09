// The site's page transitions (theme/styles/transitions.css, theme/ui/transitions.ts; docs/superpowers/plans/2026-12-01-page-transitions.md, rules 1 to 3):
// the view transition is on whatever the visitor's motion setting, with reduced motion the page only fades, out and then in, on the fast effects spring, a deeper page
// slides in and Back slides out, and every value is a declared token read with no fallback. Reads the files as text; no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  HERO_ID,
  HERO_KEY,
  HERO_NAME,
  REDUCED_MOTION_QUERY,
  TRANSITION_TYPES,
  transitionTypeScript,
  transitionsReduced,
} from '../ui/transitions.ts';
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
    'mo-transition-lateral-from-end',
    'mo-transition-lateral-from-start',
    'mo-transition-lateral-to-end',
    'mo-transition-lateral-to-start',
    'mo-transition-slide-in-from-end',
    'mo-transition-slide-in-from-start',
    'mo-transition-slide-out-to-end',
    'mo-transition-slide-out-to-start',
  ]);
  for (const [, name, body] of keyframes) {
    assert.equal(/transform/.test(body), /slide|lateral/.test(name), `${name} moves exactly when it is a slide`);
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
  assert.deepEqual(
    [...TRANSITION_TYPES],
    [
      'top-level',
      'forward',
      'backward',
      'container-transform',
      'container-transform-in-page',
      'lateral-next',
      'lateral-previous',
      'tab-next',
      'tab-previous',
    ],
  );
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
    /:root:not\(:active-view-transition-type\(forward, backward\)\)::view-transition-old\(root\)(,[^{]*)?\s*\{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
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
        `:root:active-view-transition-type\\(${type}\\)::view-transition-${side}\\(root\\)(,[^{]*)?\\s*\\{\\s*animation:\\s*${animation[0]} var\\(--mo-sys-motion-spring-slow-spatial\\) both,\\s*${animation[1]} var\\(--mo-sys-motion-spring-fast-effects\\) both;`,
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
  const peers = ':root:active-view-transition-type(lateral-next,lateral-previous)';
  const lateral = expressive.slice(expressive.indexOf(peers));
  assert.match(
    lateral,
    /::view-transition-old\(mo-lateral\),:root:active-view-transition-type\(lateral-next,lateral-previous\)::view-transition-new\(mo-lateral\)\{/,
  );
  assert.ok(
    lateral.includes(`--mo-sys-motion-spring-slow-spatial:${standard.duration}ms ${standard.easing};`),
    'the slide between peers moves on the standard scheme too',
  );
  for (const scheme of ['standard', 'calm']) assert.ok(!motionCss(scheme).includes('view-transition'), scheme);
  assert.deepEqual(SPRINGS.expressive.effects, SPRINGS.standard.effects, 'the fades move the same on every scheme');
});

// A page for the script: its cards' images (each `{ src, href, hidden, clipped }`, a card whose link goes to `href`, in a hidden list item or not, and, in a row that scrolls sideways (`scroller`, the
// Carousel's, 400 px wide with 1000 px of content), cut off by the row's edge or not), its first image (`hero`, an address) and the session's storage (`store`, shared by the pages of one visit), the
// visitor's motion setting (`motion`) and whether storage is there at all.
function pageOf({ cards = [], hero, store = new Map(), motion = false, storage = true, scroller = false } = {}) {
  const row = scroller && {
    overflowX: 'auto',
    scrollWidth: 1000,
    clientWidth: 400,
    getBoundingClientRect: () => ({ left: 0, right: 400 }),
    parentElement: null,
  };
  const images = cards.map(({ src, href, hidden = false, clipped = false }) => {
    const link = {
      href: new URL(href, 'https://site.test').href,
      getBoundingClientRect: () => (clipped ? { left: 300, right: 500 } : { left: 10, right: 200 }),
      parentElement: row || null,
    };
    const image = {
      style: { viewTransitionName: '' },
      getAttribute: (name) => (name === 'src' ? src : null),
      closest: (selector) => (selector === 'a' ? link : selector === '[hidden]' && hidden ? link : null),
    };
    link.closest = () => link;
    return Object.assign(image, { link });
  });
  const heroImage = hero && {
    style: { viewTransitionName: '' },
    getAttribute: (name) => (name === 'src' ? hero : null),
    closest: () => null,
  };
  return {
    images,
    heroImage,
    store,
    motion,
    env: {
      document: {
        querySelectorAll: (selector) => {
          assert.equal(selector, 'img[data-mo-hero]');
          return images;
        },
        getElementById: (id) => {
          assert.equal(id, HERO_ID);
          return heroImage ?? null;
        },
      },
      matchMedia: (query) => ({ matches: query === REDUCED_MOTION_QUERY && motion }),
      getComputedStyle: (element) => ({ overflowX: element.overflowX ?? 'visible' }),
      sessionStorage: storage
        ? {
            getItem: (key) => store.get(key) ?? null,
            setItem: (key, value) => store.set(key, value),
            removeItem: (key) => store.delete(key),
          }
        : {
            getItem: () => {
              throw new Error('no storage');
            },
            setItem: () => {
              throw new Error('no storage');
            },
            removeItem: () => {
              throw new Error('no storage');
            },
          },
    },
  };
}

// Runs the script the way a browser would: a page at `here` that arrived from `from`; `index` is the history entry's place, `kind` how the visitor got there
// (`push` for a link, `traverse` for Back and Forward). It gives the listeners for `pageswap`, `pagereveal` and `click` of the page.
function load({ hrefs = ['/services', '/about'], here = 'https://site.test/about/', page = pageOf() } = {}) {
  const listeners = {};
  const location = new URL(here);
  new Function(
    'location',
    'navigation',
    'addEventListener',
    'document',
    'matchMedia',
    'getComputedStyle',
    'sessionStorage',
    transitionTypeScript(hrefs),
  )(
    location,
    undefined,
    (name, fn) => {
      listeners[name] = fn;
    },
    page.env.document,
    page.env.matchMedia,
    page.env.getComputedStyle,
    page.env.sessionStorage,
  );
  return listeners;
}

function reveal({
  hrefs = ['/services', '/about'],
  here = 'https://site.test/about/',
  from = 'https://site.test/',
  viewTransition = true,
  activation = true,
  kind = 'push',
  fromIndex = 0,
  index = 1,
  page = pageOf(),
}) {
  const types = new Set();
  const location = new URL(here);
  const navigation = {
    activation: activation && { navigationType: kind, from: from && { url: from, index: fromIndex }, entry: { url: here, index } },
  };
  const listeners = {};
  new Function(
    'location',
    'navigation',
    'addEventListener',
    'document',
    'matchMedia',
    'getComputedStyle',
    'sessionStorage',
    transitionTypeScript(hrefs),
  )(
    location,
    navigation,
    (name, fn) => {
      listeners[name] = fn;
    },
    page.env.document,
    page.env.matchMedia,
    page.env.getComputedStyle,
    page.env.sessionStorage,
  );
  assert.deepEqual(Object.keys(listeners).sort(), ['click', 'pagereveal', 'pageswap']);
  listeners.pagereveal({ viewTransition: viewTransition && { types } });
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

// The container transform: a card's image moves into the page that shows the same image first, and back (the plan's row 3, M3's hero moment).
test("the hero moves as one group on the site's slow spatial spring, its two snapshots cross-fade on the fast effects spring, and it is only with no-preference", () => {
  const rules = motionRules();
  assert.match(
    rules,
    /::view-transition-group\(mo-hero\)\s*\{\s*overflow: clip;\s*animation: -ua-view-transition-group-anim-mo-hero var\(--mo-sys-motion-spring-slow-spatial\) both;/,
  );
  assert.match(
    rules,
    /::view-transition-old\(mo-hero\)\s*\{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    rules,
    /::view-transition-new\(mo-hero\)\s*\{\s*animation: mo-transition-fade-in var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    rules,
    /::view-transition-old\(mo-hero\),\s*::view-transition-new\(mo-hero\)\s*\{\s*inline-size: 100%;\s*block-size: 100%;\s*object-fit: cover;/,
    'the two snapshots, of different shapes, fill the group',
  );
  assert.ok(
    !/mo-hero/.test(reduced.split('@media (prefers-reduced-motion: no-preference)')[0]),
    'with reduced motion nothing is named, and nothing styled',
  );
  assert.ok(!/bounce|overshoot/i.test(rules), 'no bounce of our own');
  assert.ok(!/(mo-hero)[^{]*\{[^}]*(fast|default)-spatial/.test(rules), 'the hero moves on the slow spatial spring only');
  assert.equal(HERO_NAME, 'mo-hero');
});

test('a hero with no partner leaves with its page, as the page does, on every type', () => {
  const rules = motionRules();
  for (const type of ['forward', 'backward']) {
    assert.match(rules, new RegExp(`:root:active-view-transition-type\\(${type}\\)::view-transition-old\\(mo-hero\\):only-child`), type);
  }
  assert.match(rules, /:root:not\(:active-view-transition-type\(forward, backward\)\)::view-transition-old\(mo-hero\):only-child/);
});

test('the hero moves on no calculation of its own and the container transform is not forward or backward', () => {
  assert.ok(!/calc\(/.test(css));
  // The card-to-page move between two documents (`container-transform`) needs no rule of its own: the root fades as it does for a move with no direction. Only the in-page type has rules.
  assert.ok(!/active-view-transition-type\(container-transform\)/.test(css), 'the cross-document type has no rule of its own');
  const inPage = css.match(/[^{}]*active-view-transition-type\(container-transform-in-page\)[^{}]*\{/g) ?? [];
  assert.ok(inPage.every((selector) => /\.mo-lightbox__modal|view-transition-(old|new)\((root|mo-lightbox)\)/.test(selector)));
  // The page stays: its old picture is not drawn and its new one has no animation, so the root's opacity is 1 all the way; the dialog and its scrim fade as their own picture.
  assert.match(css, /container-transform-in-page\)::view-transition-old\(root\) \{\s*display: none;/);
  assert.match(css, /container-transform-in-page\)::view-transition-new\(root\) \{\s*animation: none;/);
  assert.match(css, /container-transform-in-page\) \.mo-lightbox__modal \{\s*view-transition-name: mo-lightbox;/);
  assert.match(css, /container-transform-in-page\)::view-transition-new\(mo-lightbox\) \{\s*animation: mo-transition-fade-in/);
  assert.match(css, /container-transform-in-page\)::view-transition-old\(mo-lightbox\) \{\s*animation: mo-transition-fade-out/);
  assert.ok(TRANSITION_TYPES.includes('container-transform'));
});

const grow = ({ src = '/images/a.webp', list = '/blog', page = '/blog/a' } = {}) => ({ src, list, page });

// One visit: the list page, a click on its card, then the page; then Back. The pages share the session's storage.
function visit({ cardSrc = '/images/a.webp', heroSrc = '/images/a.webp', motion = false, storage = true, extra = [] } = {}) {
  const store = new Map();
  const list = pageOf({
    store,
    motion,
    storage,
    cards: [{ src: '/images/z.webp', href: '/blog/z' }, { src: cardSrc, href: '/blog/a/' }, ...extra],
  });
  const page = pageOf({ store, motion, storage, hero: heroSrc, cards: [] });
  return { store, list, page };
}

function swap(listeners, page, { here, to }) {
  listeners.pageswap({ viewTransition: {}, activation: { entry: { url: `https://site.test${to}` } } });
  return page.images.concat(page.heroImage ?? []).filter((el) => el.style.viewTransitionName);
}

function arrive(page, { here, from, kind = 'push', fromIndex = 0, index = 1 }) {
  return reveal({ here: `https://site.test${here}`, from: `https://site.test${from}`, kind, fromIndex, index, page });
}

test("a card whose link goes to a page that shows its image first moves into it: the card is named when it is left, the page's image when it is reached, no direction", () => {
  const { store, list, page } = visit();
  const left = load({ here: 'https://site.test/blog/', page: list });
  const clicked = list.images[1];
  left.click({ target: { closest: () => clicked.link } });
  const named = swap(left, list, { here: '/blog', to: '/blog/a' });
  assert.deepEqual(named, [clicked], 'only the clicked card');
  assert.equal(clicked.style.viewTransitionName, HERO_NAME);
  assert.deepEqual(JSON.parse(store.get(HERO_KEY)), { src: '/images/a.webp', list: '/blog', page: '/blog/a', n: 1 });
  assert.deepEqual(arrive(page, { here: '/blog/a/', from: '/blog/' }), ['container-transform']);
  assert.equal(page.heroImage.style.viewTransitionName, HERO_NAME);
  assert.ok(store.has(HERO_KEY), 'kept for Back');
});

test("Back shrinks the image to its card: the page's image is named when it is left, the card of the note when the list is reached", () => {
  const { store, list, page } = visit();
  const left = load({ here: 'https://site.test/blog/', page: list });
  swap(left, list, { to: '/blog/a' });
  arrive(page, { here: '/blog/a/', from: '/blog/' });
  page.heroImage.style.viewTransitionName = '';
  const back = load({ here: 'https://site.test/blog/a/', page });
  const named = swap(back, page, { to: '/blog' });
  assert.deepEqual(named, [page.heroImage]);
  list.images.forEach((image) => (image.style.viewTransitionName = ''));
  const types = arrive(list, { here: '/blog/', from: '/blog/a/', kind: 'traverse', fromIndex: 2, index: 1 });
  assert.deepEqual(types, ['container-transform'], 'neither backward nor forward');
  assert.deepEqual(
    list.images.filter((image) => image.style.viewTransitionName),
    [list.images[1]],
    'the same card, by its place',
  );
});

test('with two cards to the same page the one clicked moves, else the first', () => {
  const { store, list } = visit({ extra: [{ src: '/images/a.webp', href: '/blog/a' }] });
  const left = load({ here: 'https://site.test/blog/', page: list });
  const second = list.images[2];
  left.click({ target: { closest: () => second.link } });
  assert.deepEqual(swap(left, list, { to: '/blog/a' }), [second]);
  assert.equal(JSON.parse(store.get(HERO_KEY)).n, 2);
  assert.deepEqual(
    swap(left, list, { to: '/blog/a' }),
    [second],
    'a second swap of the page leaves one name on one element, so the transition is never skipped',
  );
  const fresh = visit({ extra: [{ src: '/images/a.webp', href: '/blog/a' }] });
  const first = load({ here: 'https://site.test/blog/', page: fresh.list });
  assert.deepEqual(swap(first, fresh.list, { to: '/blog/a' }), [fresh.list.images[1]]);
});

test('where the page does not show the same image first the move stays forward, and Back backward', () => {
  const { store, list, page } = visit({ heroSrc: '/images/other.webp' });
  const left = load({ here: 'https://site.test/blog/', page: list });
  swap(left, list, { to: '/blog/a' });
  assert.deepEqual(arrive(page, { here: '/blog/a/', from: '/blog/' }), ['forward']);
  assert.equal(page.heroImage.style.viewTransitionName, '');
  assert.ok(!store.has(HERO_KEY), 'the note that does not fit is deleted');
  const noHero = visit();
  noHero.page.heroImage = undefined;
  noHero.page.env.document.getElementById = () => null;
  swap(load({ here: 'https://site.test/blog/', page: noHero.list }), noHero.list, { to: '/blog/a' });
  assert.deepEqual(arrive(noHero.page, { here: '/blog/a/', from: '/blog/' }), ['forward'], 'a page with no image');
});

test('a link of a page that is no card of the note is none of the move', () => {
  const { store, list, page } = visit();
  swap(load({ here: 'https://site.test/blog/', page: list }), list, { to: '/blog/a' });
  assert.deepEqual(arrive(page, { here: '/blog/b/', from: '/blog/' }), ['forward'], 'another page');
  assert.ok(!store.has(HERO_KEY));
  const other = visit();
  swap(load({ here: 'https://site.test/blog/', page: other.list }), other.list, { to: '/blog/a' });
  assert.deepEqual(arrive(other.page, { here: '/blog/a/', from: '/shop/' }), ['forward'], 'another list');
  const none = visit();
  assert.deepEqual(
    swap(load({ here: 'https://site.test/blog/', page: none.list }), none.list, { to: '/blog/c' }),
    [],
    'no card goes to it',
  );
  assert.ok(!none.store.has(HERO_KEY));
  const header = visit();
  swap(load({ here: 'https://site.test/blog/', page: header.list }), header.list, { to: '/blog/a' });
  assert.deepEqual(arrive(header.page, { here: '/about/', from: '/' }), ['top-level'], 'a move of the header is its own');
});

test('with reduced motion nothing is named and the move has no container transform', () => {
  const { store, list, page } = visit({ motion: true });
  const left = load({ here: 'https://site.test/blog/', page: list });
  assert.deepEqual(swap(left, list, { to: '/blog/a' }), []);
  assert.ok(!store.has(HERO_KEY));
  store.set(HERO_KEY, JSON.stringify(grow()));
  assert.deepEqual(arrive(page, { here: '/blog/a/', from: '/blog/' }), ['forward']);
  assert.equal(page.heroImage.style.viewTransitionName, '');
});

test('where the storage is not there, or no view transition runs, nothing is named', () => {
  const none = visit({ storage: false });
  assert.deepEqual(
    swap(load({ here: 'https://site.test/blog/', page: none.list }), none.list, { to: '/blog/a' }),
    [none.list.images[1]],
    'the card is named',
  );
  assert.deepEqual(
    arrive(none.page, { here: '/blog/a/', from: '/blog/' }),
    ['forward'],
    'but the page cannot be told, so it moves forward',
  );
  const quiet = visit();
  quiet.list &&
    load({ here: 'https://site.test/blog/', page: quiet.list }).pageswap({
      viewTransition: null,
      activation: { entry: { url: 'https://site.test/blog/a' } },
    });
  assert.equal(quiet.list.images[1].style.viewTransitionName, '');
  load({ here: 'https://site.test/blog/', page: quiet.list }).pageswap({
    viewTransition: {},
    activation: { entry: { url: 'https://elsewhere.test/blog/a' } },
  });
  assert.equal(quiet.list.images[1].style.viewTransitionName, '', 'another site');
});

test('a name left on a page that comes back from the cache is taken off before the next move names one', () => {
  const { list } = visit();
  const listeners = load({ here: 'https://site.test/blog/', page: list });
  swap(listeners, list, { to: '/blog/a' });
  assert.equal(list.images[1].style.viewTransitionName, HERO_NAME);
  swap(listeners, list, { to: '/shop' });
  assert.deepEqual(
    list.images.filter((image) => image.style.viewTransitionName),
    [],
    'cleared by the next swap',
  );
});

test("the match is written down where it is made: the card has data-mo-hero, the page's first image the id mo-hero, and the page waits for it", () => {
  const cards = read('../blocks/cards/LinkCards.tsx');
  assert.match(cards, /data-mo-hero=\{card\.href \? '' : undefined\}/, 'only the image of a card that is a link');
  assert.equal(cards.match(/data-mo-hero/g).length, 2, 'once in the code, once in its comment');
  assert.equal(HERO_ID, 'mo-hero');
  const images = read('../../site/images.mjs');
  assert.match(
    images,
    new RegExp(`node\\.properties\\.id = '${HERO_ID}';\\s*first = false;`),
    'the first image of the text, the one that loads at once',
  );
  const base = read('../layouts/Base.astro');
  assert.match(base, /\{hero && <link rel="expect" href=\{`#\$\{HERO_ID\}`\} blocking="render" \/>\}/);
  assert.match(read('../layouts/PageLayout.astro'), /hero=\{Boolean\(image\)\}/);
});

test('a card in a hidden item (the posts block that picks a few at random) is none of the move, in either direction', () => {
  // Leaving: the hidden card to the same page is not named; the shown one is.
  const store = new Map();
  const list = pageOf({
    store,
    cards: [
      { src: '/images/a.webp', href: '/blog/a', hidden: true },
      { src: '/images/a.webp', href: '/blog/a' },
    ],
  });
  const left = load({ here: 'https://site.test/blog/', page: list });
  assert.deepEqual(swap(left, list, { to: '/blog/a' }), [list.images[1]], 'only the shown card, though the hidden one is first');
  // Back: the list is drawn again with another pick, so the card of the note is hidden: no container transform, the move is backward.
  const page = pageOf({ store, hero: '/images/a.webp' });
  arrive(page, { here: '/blog/a/', from: '/blog/' });
  const again = pageOf({
    store,
    cards: [
      { src: '/images/a.webp', href: '/blog/a', hidden: true },
      { src: '/images/a.webp', href: '/blog/a', hidden: true },
    ],
  });
  assert.deepEqual(arrive(again, { here: '/blog/', from: '/blog/a/', kind: 'traverse', fromIndex: 2, index: 1 }), ['backward']);
  assert.deepEqual(
    again.images.filter((image) => image.style.viewTransitionName),
    [],
    'nothing named',
  );
  assert.ok(!store.has(HERO_KEY), 'the note is deleted');
});

test("a post card is a source too: the image of a posts-block card (list or newest large) has data-mo-hero, and the post's first image the id mo-hero and the wait", () => {
  const img = read('../components/Img.tsx');
  assert.match(img, /data-mo-hero=\{hero \? '' : undefined\}/, 'the shared image draws the attribute on request');
  assert.match(read('../components/PostList.tsx'), /hero=\{Boolean\(post\.href\)\}/, 'the posts of a list');
  assert.match(read('../components/BlogPosts.tsx'), /hero=\{Boolean\(featured\.href\)\}/, 'the newest post, large');
  assert.equal(
    (read('../components/PostCard.tsx').match(/hero/g) ?? []).length,
    0,
    'the related post card under a post is not a source (the block is)',
  );
  assert.match(read('../components/Img.astro'), /\bid=\{id\}/);
  const layout = read('../layouts/PostLayout.astro');
  assert.match(layout, /<Img\s+id=\{HERO_ID\}/, "the featured image is the page's first image");
  assert.match(
    layout,
    /const hero = Boolean\(image \|\| firstImage\(post\.body\)\);/,
    'or the text shows it first (rehypeResponsiveImages names that one)',
  );
  assert.match(layout, /hero=\{hero\}/, 'and the page waits for it');
});

test("a slide the row has cut off or scrolled away is none of the move, in either direction: the Carousel's cards", () => {
  // Leaving: the first card to the page is cut off by the row's edge, so the second, whole in view, is named.
  const store = new Map();
  const list = pageOf({
    store,
    scroller: true,
    cards: [
      { src: '/images/a.webp', href: '/blog/a', clipped: true },
      { src: '/images/a.webp', href: '/blog/a' },
    ],
  });
  const left = load({ here: 'https://site.test/blog/', page: list });
  assert.deepEqual(swap(left, list, { to: '/blog/a' }), [list.images[1]], 'only the card whole in view');
  // Back: the row is scrolled so the card of the note is cut off again: no container transform, the move is backward.
  const page = pageOf({ store, hero: '/images/a.webp' });
  arrive(page, { here: '/blog/a/', from: '/blog/' });
  const again = pageOf({
    store,
    scroller: true,
    cards: [
      { src: '/images/a.webp', href: '/blog/a', clipped: true },
      { src: '/images/a.webp', href: '/blog/a', clipped: true },
    ],
  });
  assert.deepEqual(arrive(again, { here: '/blog/', from: '/blog/a/', kind: 'traverse', fromIndex: 2, index: 1 }), ['backward']);
  assert.deepEqual(
    again.images.filter((image) => image.style.viewTransitionName),
    [],
    'nothing named',
  );
  assert.ok(!store.has(HERO_KEY), 'the note is deleted');
});

test('a card clicked that the row has cut off moves nothing, whatever other card goes to the same page', () => {
  const store = new Map();
  const list = pageOf({
    store,
    scroller: true,
    cards: [
      { src: '/images/a.webp', href: '/blog/a', clipped: true },
      { src: '/images/a.webp', href: '/blog/a' },
    ],
  });
  const left = load({ here: 'https://site.test/blog/', page: list });
  left.click({ target: { closest: () => list.images[0].link } });
  assert.deepEqual(swap(left, list, { to: '/blog/a' }), [], 'nothing named');
  assert.ok(!store.has(HERO_KEY), 'no note');
  // A row that does not scroll sideways cuts nothing off, so its cards are as before.
  const wide = pageOf({ scroller: false, cards: [{ src: '/images/a.webp', href: '/blog/a', clipped: true }] });
  const still = load({ here: 'https://site.test/blog/', page: wide });
  assert.deepEqual(swap(still, wide, { to: '/blog/a' }), [wide.images[0]]);
});

test('a carousel item that links to a page is a source too: the image of a card or a plain item has data-mo-hero', () => {
  const view = read('../blocks/carousel/View.tsx');
  assert.match(view, /data-mo-hero=\{item\.href \? '' : undefined\}/, 'only the image of an item that is a link');
  assert.equal(view.match(/data-mo-hero=/g).length, 1, 'once, in the shared Picture that the card and the plain item both draw');
});

test('a note left by a finished move and Back does not name the image of a later move that names nothing: a cut-off or hidden card clicked goes forward, and Back backward', () => {
  const store = new Map();
  const row = (clipped) =>
    pageOf({
      store,
      scroller: true,
      cards: [
        { src: '/images/a.webp', href: '/blog/a', clipped },
        { src: '/images/a.webp', href: '/blog/a', clipped },
      ],
    });
  // A move to the page and Back are finished: the note is kept.
  const first = row(false);
  const left = load({ here: 'https://site.test/blog/', page: first });
  swap(left, first, { to: '/blog/a' });
  const page = pageOf({ store, hero: '/images/a.webp' });
  arrive(page, { here: '/blog/a/', from: '/blog/' });
  page.heroImage.style.viewTransitionName = '';
  const back = load({ here: 'https://site.test/blog/a/', page });
  swap(back, page, { to: '/blog' });
  assert.deepEqual(arrive(row(false), { here: '/blog/', from: '/blog/a/', kind: 'traverse', fromIndex: 2, index: 1 }), [
    'container-transform',
  ]);
  assert.ok(store.has(HERO_KEY), 'the note is kept after Back');
  // The same tab: the card clicked is cut off, so nothing is named and the note must not stay to name the page's image.
  const again = row(true);
  const leaving = load({ here: 'https://site.test/blog/', page: again });
  leaving.click({ target: { closest: () => again.images[0].link } });
  assert.deepEqual(swap(leaving, again, { to: '/blog/a' }), [], 'nothing named');
  assert.ok(!store.has(HERO_KEY), 'the old note is deleted');
  const target = pageOf({ store, hero: '/images/a.webp' });
  assert.deepEqual(arrive(target, { here: '/blog/a/', from: '/blog/' }), ['forward']);
  assert.equal(target.heroImage.style.viewTransitionName, '', 'the page image is not named');
  // Back from it is backward, with no card named.
  const out = load({ here: 'https://site.test/blog/a/', page: target });
  assert.deepEqual(swap(out, target, { to: '/blog' }), [], 'nothing named when leaving');
  const list = row(true);
  assert.deepEqual(arrive(list, { here: '/blog/', from: '/blog/a/', kind: 'traverse', fromIndex: 2, index: 1 }), ['backward']);
});

// The Carousel's Show all page (theme/ui/pageView.ts) slides as Forward and backward through the one mechanism of the site's transitions, a view transition of the document.
test('transitionDocument runs the change as a view transition of the type, and at once where the browser has none', async () => {
  const { transitionDocument } = await import('../ui/transitions.ts');
  const had = globalThis.document;
  try {
    const calls = [];
    globalThis.document = { startViewTransition: (options) => calls.push(options) };
    let ran = 0;
    transitionDocument('forward', () => ran++);
    transitionDocument('backward', () => ran++);
    transitionDocument('top-level', () => ran++);
    assert.deepEqual(
      calls.map((c) => c.types),
      [['forward'], ['backward'], ['top-level']],
    );
    assert.equal(ran, 0, 'the change is the browser’s to call, after it took the old state');
    calls[0].update();
    assert.equal(ran, 1);
    globalThis.document = {};
    transitionDocument('forward', () => ran++);
    assert.equal(ran, 2, 'no view transitions: the page changes at once');
    delete globalThis.document;
    transitionDocument('backward', () => ran++);
    assert.equal(ran, 3, 'no document: the change still runs');
  } finally {
    if (had) globalThis.document = had;
    else delete globalThis.document;
  }
});

test('the Show all page opens as forward and closes as backward, the history entry made at once and the page changed inside the transition', async () => {
  class Element {
    constructor(name, parent = null) {
      this.name = name;
      this.parentElement = parent;
      this.children = [];
      this.attrs = new Map();
      this.inert = false;
      this.scrollTop = 5;
      this.tabIndex = 0;
      parent?.children.push(this);
    }
    setAttribute(key, value) {
      this.attrs.set(key, value);
    }
    removeAttribute(key) {
      this.attrs.delete(key);
    }
    hasAttribute(key) {
      return this.attrs.has(key);
    }
    focus() {
      globalThis.document.activeElement = this;
    }
  }
  const saved = {
    document: globalThis.document,
    history: globalThis.history,
    window: globalThis.window,
    HTMLElement: globalThis.HTMLElement,
  };
  try {
    const body = new Element('body');
    const header = new Element('header', body);
    const root = new Element('block', body);
    const footer = new Element('footer', body);
    const opener = new Element('button', root);
    const title = new Element('headline', root);
    const queued = [];
    const listeners = {};
    const pushed = [];
    globalThis.HTMLElement = Element;
    globalThis.window = { addEventListener: (type, fn) => (listeners[type] = fn) };
    globalThis.history = {
      state: null,
      pushState: (state) => pushed.push(state),
      replaceState() {},
      back: () => ((globalThis.history.state = null), listeners.popstate()),
    };
    globalThis.document = { body, activeElement: null, startViewTransition: (options) => queued.push(options) };
    const { openPageView, closePageView, openView } = await import(`../ui/pageView.ts?show-all-slide`);

    openPageView(root, opener, title);
    assert.deepEqual(pushed, [{ moView: 'all' }], 'one entry at once, the address unchanged');
    assert.equal(openView(), root);
    assert.deepEqual(
      queued.map((q) => q.types),
      [['forward']],
      'it opens as forward',
    );
    assert.ok(!root.hasAttribute('data-view') && !header.inert, 'the page is changed inside the transition, not before');
    queued[0].update();
    assert.ok(
      root.hasAttribute('data-view') && header.inert && footer.inert && !root.inert,
      'the rest of the page is inert under the view',
    );
    assert.equal(globalThis.document.activeElement, title, 'the focus goes to the title');
    assert.equal(root.scrollTop, 0);

    globalThis.history.state = { moView: 'all' };
    closePageView();
    assert.equal(openView(), null, 'closed at once, for the next open');
    assert.deepEqual(
      queued.map((q) => q.types),
      [['forward'], ['backward']],
      'it closes as backward',
    );
    assert.ok(root.hasAttribute('data-view'), 'the view stays until the transition has taken the old state');
    queued[1].update();
    assert.ok(!root.hasAttribute('data-view') && !header.inert && !footer.inert, 'put back');
    assert.equal(globalThis.document.activeElement, opener, 'the focus returns to what opened it');
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

test('the Show all page has no transition of its own: its slide and fade are the forward and backward rules, and reduced motion fades', () => {
  const view = read('../ui/pageView.ts');
  assert.match(view, /import \{ transitionDocument \} from '\.\/transitions\.ts';/);
  assert.ok(!/startViewTransition/.test(view.replace(/\/\/.*$/gm, '')), 'pageView.ts calls the one helper, never the browser’s API');
  assert.ok(
    !/animate\(|animation|transition/.test(read('./blocks/carousel.css').match(/\.mo-block-carousel\[data-view\] \{[^}]*\}/)?.[0] ?? ''),
    'the view’s CSS animates nothing',
  );
  assert.ok(!/\[data-view\]|show-all/.test(css), 'transitions.css has no rule of its own for it');
  assert.ok(
    !/(?:^|[^-])startViewTransition/.test(read('../blocks/carousel/script.ts')),
    'the carousel script opens it through pageView.ts',
  );
});

// The Lightbox (theme/ui/lightboxControl.ts) opens from the item tapped and closes into the item in view as a container transform inside one page: transitionHero names the two
// images `mo-hero` one after the other, through transitionDocument, the one mechanism.
test('transitionDocument takes the type container-transform, waits for a change that is async and hands back the transition', async () => {
  const { transitionDocument } = await import('../ui/transitions.ts');
  const had = globalThis.document;
  try {
    const made = { finished: Promise.resolve() };
    const calls = [];
    globalThis.document = {
      startViewTransition: (options) => (calls.push(options), made),
    };
    assert.equal(
      transitionDocument('container-transform', async () => {}),
      made,
    );
    assert.deepEqual(calls[0].types, ['container-transform']);
    assert.ok(calls[0].update() instanceof Promise, 'the browser waits for what the change returns');
    globalThis.document = {};
    assert.equal(
      transitionDocument('container-transform', () => {}),
      null,
      'no view transitions: no transition',
    );
  } finally {
    if (had) globalThis.document = had;
    else delete globalThis.document;
  }
});

function stage({ reduce = false, rows = [] } = {}) {
  const saved = Object.fromEntries(
    ['document', 'matchMedia', 'getComputedStyle', 'innerWidth', 'innerHeight'].map((k) => [k, globalThis[k]]),
  );
  const queued = [];
  const finish = { resolve: () => {}, reject: () => {} };
  const finished = new Promise((resolve, reject) => ((finish.resolve = resolve), (finish.reject = reject)));
  globalThis.document = {
    getAnimations: () => [],
    startViewTransition: (options) => (queued.push(options), { finished, ready: Promise.resolve() }),
  };
  globalThis.matchMedia = () => ({ matches: reduce });
  globalThis.innerWidth = 400;
  globalThis.innerHeight = 800;
  globalThis.getComputedStyle = (el) => ({ overflowX: el.scrolls ? 'auto' : 'visible' });
  const box = (left, top, width = 100, height = 100) => ({ left, top, right: left + width, bottom: top + height, width, height });
  const element = (rect, { parent = null, hidden = false, connected = true, scrolls = false, scrollWidth = 0, clientWidth = 0 } = {}) => ({
    style: { viewTransitionName: '' },
    isConnected: connected,
    parentElement: parent,
    scrolls,
    scrollWidth,
    clientWidth,
    closest: (selector) => (selector === '[hidden]' && hidden ? {} : null),
    getBoundingClientRect: () => rect,
  });
  return {
    queued,
    finish,
    box,
    element,
    restore() {
      for (const [k, v] of Object.entries(saved)) {
        if (v === undefined) delete globalThis[k];
        else globalThis[k] = v;
      }
    },
    rows,
  };
}

test('the Lightbox opens from the item: its image is named before the browser takes the old state, the dialog’s after the change, and the names go when the transition ends', async () => {
  const s = stage();
  try {
    const { transitionHero } = await import('../ui/transitions.ts');
    const item = s.element(s.box(10, 300));
    const image = s.element(s.box(0, 100, 400, 500));
    let changed = 0;
    transitionHero(
      item,
      () => image,
      () => changed++,
    );
    assert.equal(item.style.viewTransitionName, 'mo-hero', 'the old state has the item’s image named');
    assert.deepEqual(s.queued[0].types, ['container-transform-in-page']);
    assert.equal(changed, 0);
    await s.queued[0].update();
    assert.equal(changed, 1);
    assert.equal(item.style.viewTransitionName, '', 'one name on one element at a time');
    assert.equal(image.style.viewTransitionName, 'mo-hero', 'the new state has the dialog’s image named');
    s.finish.resolve();
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(image.style.viewTransitionName, '', 'taken off when it ended');
  } finally {
    s.restore();
  }
});

test('the Lightbox closes into the item: the dialog’s image is named first and the item’s after the change; a transition that fails leaves no name', async () => {
  const s = stage();
  try {
    const { transitionHero } = await import('../ui/transitions.ts');
    const image = s.element(s.box(0, 100, 400, 500));
    const item = s.element(s.box(10, 300));
    transitionHero(
      image,
      () => item,
      () => {},
    );
    assert.equal(image.style.viewTransitionName, 'mo-hero');
    await s.queued[0].update();
    assert.equal(image.style.viewTransitionName, '');
    assert.equal(item.style.viewTransitionName, 'mo-hero');
    s.finish.reject(new Error('skipped'));
    await new Promise((done) => setTimeout(done, 0));
    assert.equal(item.style.viewTransitionName, '', 'skipped: no name left behind');
  } finally {
    s.restore();
  }
});

test('an item that is off screen, cut off by its row, hidden, gone or not drawn is no hero: nothing is named and the move is the plain fade', async () => {
  const { transitionHero, heroShown } = await import('../ui/transitions.ts');
  const cases = {
    'below the window': (s) => s.element(s.box(10, 900)),
    'left of the window': (s) => s.element(s.box(-200, 100)),
    'in a hidden item': (s) => s.element(s.box(10, 100), { hidden: true }),
    'taken out of the page': (s) => s.element(s.box(10, 100), { connected: false }),
    'with no size': (s) => s.element(s.box(10, 100, 0, 0)),
    'cut off by its row': (s) => {
      const row = s.element(s.box(0, 0, 300, 800), { scrolls: true, scrollWidth: 900, clientWidth: 300 });
      return s.element(s.box(250, 100), { parent: row });
    },
  };
  for (const [name, make] of Object.entries(cases)) {
    const s = stage();
    try {
      const item = make(s);
      assert.equal(heroShown(item), false, name);
      const image = s.element(s.box(0, 100, 400, 500));
      transitionHero(
        item,
        () => image,
        () => {},
      );
      await s.queued[0].update();
      assert.equal(item.style.viewTransitionName, '', `${name}: the item is not named`);
      assert.equal(image.style.viewTransitionName, '', `${name}: the dialog’s image is not named either`);
      assert.deepEqual(s.queued[0].types, ['container-transform-in-page'], `${name}: it is still a view transition`);
    } finally {
      s.restore();
    }
  }
  const s = stage();
  try {
    assert.equal(heroShown(null), false);
    assert.equal(heroShown(undefined), false);
    const row = s.element(s.box(0, 0, 300, 800), { scrolls: true, scrollWidth: 900, clientWidth: 300 });
    assert.equal(heroShown(s.element(s.box(20, 100), { parent: row })), true, 'whole inside its row');
  } finally {
    s.restore();
  }
});

test('with reduced motion, or when the dialog’s image is not there, nothing is named and the fade is all there is', async () => {
  const { transitionHero } = await import('../ui/transitions.ts');
  for (const [name, options, target] of [
    ['reduced motion', { reduce: true }, true],
    ['no image in the dialog', {}, false],
  ]) {
    const s = stage(options);
    try {
      const item = s.element(s.box(10, 300));
      const image = target ? s.element(s.box(0, 100, 400, 500)) : null;
      transitionHero(
        item,
        () => image,
        () => {},
      );
      await s.queued[0].update();
      assert.equal(item.style.viewTransitionName, '', name);
      assert.equal(image?.style.viewTransitionName ?? '', '', name);
    } finally {
      s.restore();
    }
  }
});

test('in a browser without view transitions the change runs at once and nothing is named', async () => {
  const s = stage();
  try {
    const { transitionHero } = await import('../ui/transitions.ts');
    globalThis.document = {};
    const item = s.element(s.box(10, 300));
    let changed = 0;
    transitionHero(
      item,
      () => null,
      () => changed++,
    );
    assert.equal(changed, 1);
    assert.equal(item.style.viewTransitionName, '');
  } finally {
    s.restore();
  }
});

test('the Lightbox is the one helper’s: it names nothing and starts no transition itself, its images say what they open from, and the dialog’s own motion is off while it runs', () => {
  const strip = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const control = strip(read('../ui/lightboxControl.ts'));
  assert.match(control, /import \{ heroShown, transitionDocument, transitionHero \} from '@theme\/ui\/transitions';/);
  assert.ok(!/startViewTransition|viewTransitionName/.test(control), 'lightboxControl.ts calls transitionHero, never the browser’s API');
  assert.ok(
    /transitionHero\(\s*sources\[current\],/.test(control) &&
      /transitionHero\(\s*heroShown\(sources\[at\]\) \? heroOf\(at\) : null,/.test(control),
    'it opens from the image’s source and closes from the image in view',
  );
  assert.match(control, /\(\) => sources\[at\]/, 'it closes into the item of the image in view, which is not the tapped one after a swipe');
  assert.match(control, /dialog\(el, leave\)/, 'Escape, the close button and Back all go through leave');
  const dialog = strip(read('../ui/dialogControl.ts'));
  assert.match(dialog, /el\.addEventListener\('cancel'/, 'Escape is taken over by a dialog that has its own closing');
  assert.match(read('../blocks/imagegrid/script.ts'), /from: img,/, 'the Image grid’s card image is its source');
  const carousel = read('../blocks/carousel/script.ts');
  assert.match(carousel, /from: img,/, 'the Carousel’s image is its source');
  assert.match(carousel, /from: el\.querySelector<HTMLElement>\('\.mo-block-carousel__item-media'\) \?\? el,/, 'and its video’s media');
  const rules = css.match(/:root:active-view-transition-type\(container-transform-in-page\) \.mo-lightbox__modal,[^}]*\}/)?.[0] ?? '';
  assert.match(rules, /::backdrop[^{]*\{\s*transition: none;/, 'the dialog and its scrim do not fade by themselves while it runs');
  assert.match(
    css,
    /:root:active-view-transition-type\(container-transform-in-page\)\s+\.mo-lightbox__modal\[open\]\s+:is\([^)]*\.mo-lightbox__image\) \{\s*animation: none;/,
    'nor does the image scale in',
  );
});

// Lateral (M3, Transition patterns: "Lateral transitions use a sliding motion similar to a forward and backward pattern, but it does not use a fade or parallax effect. Instead
// elements are grouped and slide in unison"): the Lightbox's track slides between its images (batch 8 step 3).
const motionBlock = (from) => {
  const start = css.indexOf('@media (prefers-reduced-motion: no-preference)', from);
  return css.slice(start, css.indexOf('@keyframes', start));
};
const lateralStart = css.indexOf(':root:active-view-transition-type(lateral-next, lateral-previous)::view-transition-old(root)');

test('a lateral move names the track and the two buttons by its type, so the page itself does not move', () => {
  const types = ':root:active-view-transition-type\\(lateral-next, lateral-previous\\)';
  for (const [part, name] of [
    ['track', 'mo-lateral'],
    ['previous', 'mo-lateral-previous'],
    ['next', 'mo-lateral-next'],
  ]) {
    assert.match(css, new RegExp(`${types} \\.mo-lightbox__${part} \\{\\s*view-transition-name: ${name};`), part);
  }
  assert.match(css, new RegExp(`${types}::view-transition-old\\(root\\) \\{\\s*display: none;`), 'the old page is not drawn');
  assert.match(
    css,
    new RegExp(`${types}::view-transition-new\\(root\\) \\{\\s*animation: none;\\s*mix-blend-mode: normal;`),
    'the new page is there at once, not blended into the old one',
  );
  assert.doesNotMatch(
    css,
    /::view-transition\s*\{[^}]*pointer-events/,
    'no pointer-events rule: Chromium ignores a press during any view transition whatever it says',
  );
  assert.match(css, /::view-transition-group\(mo-lateral\) \{\s*overflow: clip;/, 'a picture never leaves the track');
});

test('a lateral move slides the track’s two pictures as one group on the slow spatial spring with no fade, the next one in from the inline end and the previous one from the inline start', () => {
  const rules = motionBlock(lateralStart);
  const rule = (type, side, name) =>
    assert.match(
      rules,
      new RegExp(
        `:root:active-view-transition-type\\(${type}\\)::view-transition-${side}\\(mo-lateral\\) \\{\\s*animation: ${name} var\\(--mo-sys-motion-spring-slow-spatial\\) both;\\s*\\}`,
      ),
      `${type} ${side}`,
    );
  rule('lateral-next', 'old', 'mo-transition-lateral-to-start');
  rule('lateral-next', 'new', 'mo-transition-lateral-from-end');
  rule('lateral-previous', 'old', 'mo-transition-lateral-to-end');
  rule('lateral-previous', 'new', 'mo-transition-lateral-from-start');
  assert.ok(!/opacity|fade/.test(rules), 'no fade of the track');
  assert.ok(!/spring-(fast|default)-spatial|bounce|overshoot/.test(rules), 'the slow spatial spring only, never a bounce');
});

test('the lateral slide is the track’s own width, from tokens, mirrored for right-to-left text, and nothing in the style sheet calculates', () => {
  const tokens = read('./tokens/base/sys.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(tokens, /--mo-comp-theme-lateral-slide-end:\s*calc\(100% \* var\(--mo-comp-theme-page-slide-direction\)\);/);
  assert.match(tokens, /--mo-comp-theme-lateral-slide-start:\s*calc\(100% \* var\(--mo-comp-theme-page-slide-direction\) \* -1\);/);
  for (const [name, token] of [
    ['mo-transition-lateral-to-start', 'start'],
    ['mo-transition-lateral-to-end', 'end'],
    ['mo-transition-lateral-from-end', 'end'],
    ['mo-transition-lateral-from-start', 'start'],
  ]) {
    assert.match(
      css,
      new RegExp(
        `@keyframes ${name}\\s*\\{\\s*(to|from)\\s*\\{\\s*transform: translateX\\(var\\(--mo-comp-theme-lateral-slide-${token}\\)\\);`,
      ),
      name,
    );
  }
  assert.ok(!/calc\(/.test(css));
  for (const file of ['../../scripts/m3-names.ours.mjs', '../../scripts/m3-tokens.ours.mjs']) {
    for (const token of ['end', 'start'])
      assert.ok(read(file).includes(`'--mo-comp-theme-lateral-slide-${token}'`), `${file} lists ${token}`);
  }
});

test('with reduced motion a lateral move fades the old picture out and then the new one in on the fast effects spring, and slides nothing', () => {
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)', lateralStart));
  const rules = block.slice(0, block.indexOf('@media (prefers-reduced-motion: no-preference)'));
  assert.match(
    rules,
    /::view-transition-old\(mo-lateral\) \{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    rules,
    /::view-transition-new\(mo-lateral\) \{\s*animation: mo-transition-fade-in var\(--mo-sys-motion-spring-fast-effects\) var\(--mo-sys-motion-spring-fast-effects-duration\) both;/,
  );
  assert.ok(!/slide|lateral-(to|from)/.test(rules), 'no slide');
  // The buttons only change their state: a quick fade of the same spring, in both modes, and no group animation of the browser's (a 250 ms of its own).
  assert.match(
    css,
    /::view-transition-old\(mo-lateral-previous\),\s*::view-transition-old\(mo-lateral-next\) \{\s*animation: mo-transition-fade-out var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    css,
    /::view-transition-new\(mo-lateral-previous\),\s*::view-transition-new\(mo-lateral-next\) \{\s*animation: mo-transition-fade-in var\(--mo-sys-motion-spring-fast-effects\) both;/,
  );
  assert.match(
    css,
    /::view-transition-group\(mo-lateral\),\s*::view-transition-group\(mo-lateral-previous\),\s*::view-transition-group\(mo-lateral-next\) \{\s*animation: none;/,
  );
});

test('transitionDocument takes the lateral types', async () => {
  const { transitionDocument } = await import('../ui/transitions.ts');
  const had = globalThis.document;
  try {
    const calls = [];
    globalThis.document = { startViewTransition: (options) => (calls.push(options), { finished: Promise.resolve() }) };
    transitionDocument('lateral-next', () => {});
    transitionDocument('lateral-previous', () => {});
    assert.deepEqual(
      calls.map((c) => c.types),
      [['lateral-next'], ['lateral-previous']],
    );
  } finally {
    if (had) globalThis.document = had;
    else delete globalThis.document;
  }
});

test('the Lightbox’s Previous, Next, arrow keys, Home and End are one lateral move to the image, a swipe stays the browser’s scroll, and nothing scrolls smoothly any more', () => {
  const control = read('../ui/lightboxControl.ts')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
  assert.ok(!/smooth/.test(control), 'no native smooth scrolling is left');
  assert.match(control, /transitionDocument\(towards === 'next' \? 'lateral-next' : 'lateral-previous', \(\) => go\(at\)\);/);
  assert.match(
    control,
    /function move\(delta: number\) \{\s*slide\(target \+ delta\);/,
    'Previous and Next count from where the track is going, so two quick presses count two',
  );
  assert.match(control, /e\.key === 'Home'\) slide\(0\)/);
  assert.match(control, /e\.key === 'End'\) slide\(total - 1\)/);
  assert.match(control, /previous\?\.addEventListener\('click', \(\) => move\(-1\)\)/);
  assert.match(control, /next\?\.addEventListener\('click', \(\) => move\(1\)\)/);
  assert.match(control, /behavior: 'auto'/, 'inside the transition the track is put at the image at once');
  assert.match(control, /if \(at === target\) return;/, 'a move to the image it is at starts no transition');
  assert.match(control, /track\.addEventListener\('scroll'/, 'a swipe moves the count as it did');
  assert.ok(
    !/transitionDocument[^;]*scroll/.test(control.slice(control.indexOf("track.addEventListener('scroll'"))),
    'a swipe starts no transition',
  );
});

test('the content of tabs slides as one named group on the default spatial spring with no fade, and only fades with reduced motion', () => {
  const start = css.indexOf("[role='tabpanel']");
  assert.ok(start > 0, 'the panel is named');
  const rules = css.slice(start);
  assert.match(rules, /view-transition-name: mo-lateral-tabs;/);
  for (const [type, side, name] of [
    ['tab-next', 'old', 'mo-transition-lateral-to-start'],
    ['tab-next', 'new', 'mo-transition-lateral-from-end'],
    ['tab-previous', 'old', 'mo-transition-lateral-to-end'],
    ['tab-previous', 'new', 'mo-transition-lateral-from-start'],
  ])
    assert.match(
      rules,
      new RegExp(
        `:root:active-view-transition-type\\(${type}\\)::view-transition-${side}\\(mo-lateral-tabs\\) \\{\\s*animation: ${name} var\\(--mo-sys-motion-spring-default-spatial\\) both;\\s*\\}`,
      ),
      `${type} ${side}`,
    );
  const slides = rules.slice(rules.indexOf('@media (prefers-reduced-motion: no-preference)'));
  assert.ok(!/opacity|fade|bounce|overshoot/.test(slides), 'no fade and no bounce in the slide');
  const reducedRules = rules.slice(
    rules.indexOf('@media (prefers-reduced-motion: reduce)'),
    rules.indexOf('@media (prefers-reduced-motion: no-preference)'),
  );
  assert.ok(!/slide|lateral-(to|from)/.test(reducedRules), 'no slide with reduced motion');
  const expressive = motionCss('expressive');
  assert.ok(
    expressive.includes(':root:active-view-transition-type(tab-next,tab-previous)::view-transition-old(mo-lateral-tabs)'),
    'the standard scheme on an expressive site',
  );
});
