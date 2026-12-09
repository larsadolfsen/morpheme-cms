import assert from 'node:assert/strict';
import { test } from 'node:test';
import { charactersOf, frameRules, LOADER, neededAtRules, stylesheetLinks, withCriticalCss } from './criticalCss.mjs';
import { canMatch, classesOf, dropAbsentSelectors, firstScreen, pruneCustomProperties } from './criticalExtract.mjs';

const page = '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/_astro/a.css"></head><body>x</body></html>';
const read = (href) => (href === '/_astro/a.css' ? 'body{margin:0}' : undefined);

test('finds the site stylesheets only', () => {
  const html =
    '<link rel="stylesheet" href="/_astro/a.css"><link rel="stylesheet" href="https://x.test/b.css"><link rel="icon" href="/f.ico">';
  assert.deepEqual(
    stylesheetLinks(html).map((l) => l.href),
    ['/_astro/a.css'],
  );
});

test('inlines the critical CSS, loads the sheet without blocking, keeps a noscript link', async () => {
  const out = await withCriticalCss(page, read, () => 'body{margin:0}');
  assert.match(
    out,
    /<style data-critical>body\{margin:0\}<\/style><link rel="stylesheet" href="\/_astro\/a\.css" media="print" data-mo-css>/,
  );
  assert.match(out, /<noscript><link rel="stylesheet" href="\/_astro\/a\.css"><\/noscript>/);
  assert.ok(out.includes(`<script>${LOADER}</script></head>`));
});

test('keeps the blocking link when nothing is made', async () => {
  assert.equal(await withCriticalCss(page, read, () => undefined), undefined);
  assert.equal(await withCriticalCss(page, read, () => '  '), undefined);
  assert.equal(
    await withCriticalCss(page, read, () => {
      throw new Error('no');
    }),
    undefined,
  );
  assert.equal(
    await withCriticalCss(
      page,
      () => undefined,
      () => 'a{}',
    ),
    undefined,
  );
  assert.equal(await withCriticalCss(page, read, () => 'a{}</style><script>x</script>'), undefined);
});

test('a page that was done is not done twice', async () => {
  const out = await withCriticalCss(page, read, () => 'a{}');
  assert.equal(await withCriticalCss(out, read, () => 'a{}'), undefined);
});

test('the integration leaves every page as it is when there is no extractor (beasties missing)', async () => {
  const { mkdtempSync, writeFileSync, readFileSync, mkdirSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const { criticalCss } = await import('./criticalCss.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'critical-'));
  mkdirSync(join(dir, '_astro'));
  writeFileSync(join(dir, '_astro/a.css'), 'body{margin:0}');
  writeFileSync(join(dir, 'index.html'), page);
  const messages = [];
  await criticalCss({ extractor: async () => undefined }).hooks['astro:build:done']({
    dir: pathToFileURL(`${dir}/`),
    logger: { info: (m) => messages.push(m) },
  });
  assert.equal(readFileSync(join(dir, 'index.html'), 'utf8'), page);
  assert.match(messages[0], /no extractor/);
});

const face = '@font-face{font-family:Roboto Variable;font-weight:100 900;src:url(/_astro/r.woff2)format("woff2-variations")}';

test('every @font-face is inline, also when the markup shows no rule that uses it', async () => {
  const sheet = `${face}${face.replace('Roboto', 'Other')}body{font-family:Roboto Variable}.far{color:red}`;
  const out = await withCriticalCss(
    page,
    () => sheet,
    () => 'body{margin:0}',
  );
  assert.equal(out.match(/<style data-critical>([\s\S]*?)<\/style>/)[1], `body{margin:0}${face}${face.replace('Roboto', 'Other')}`);
});

test('a font rule the critical CSS has is not added twice, and a keyframes it names is', () => {
  const kf = '@keyframes spin{from{opacity:0}to{opacity:1}}@keyframes unused{to{top:0}}';
  assert.equal(neededAtRules(`${face}${kf}`, `a{animation:spin 1s}${face}`), '@keyframes spin{from{opacity:0}to{opacity:1}}');
  assert.equal(neededAtRules(`${face}${kf}`, 'a{margin:0}'), face);
});

test("the image frame's rules are kept whole, with their states, their @media and their pulse, and no other rule of the sheet", () => {
  const sheet =
    '.mo-card{margin:0}.mo-image-frame{display:block}.mo-image-frame.mo-is-loading>img{opacity:0}.mo-image-frame.mo-is-loaded>img{opacity:1;@starting-style{opacity:0}}' +
    '.mo-card__media>.mo-image-frame{inline-size:100%}@media (prefers-reduced-motion:no-preference){.mo-skeleton.mo-is-loading,.mo-image-frame.mo-is-loading{animation:mo-skeleton-pulse 1s infinite}}' +
    '@keyframes mo-skeleton-pulse{to{opacity:1}}.mo-other{color:red}';
  const rules = frameRules(sheet, '.mo-card{margin:0}');
  assert.ok(rules.includes('.mo-image-frame.mo-is-loading>img{opacity:0}'));
  assert.ok(rules.includes('.mo-image-frame.mo-is-loaded>img{opacity:1;@starting-style{opacity:0}}'));
  assert.ok(
    rules.includes(
      '@media (prefers-reduced-motion:no-preference){.mo-skeleton.mo-is-loading,.mo-image-frame.mo-is-loading{animation:mo-skeleton-pulse 1s infinite}}',
    ),
  );
  assert.ok(!rules.includes('.mo-card{') && !rules.includes('.mo-other') && !rules.includes('.mo-card__media'));
  // What the critical CSS has already is not added twice, and the pulse's keyframes follow the rule that names it.
  assert.ok(!frameRules(sheet, '.mo-image-frame{display:block}').includes('.mo-image-frame{display:block}'));
  assert.ok(neededAtRules(sheet, rules).includes('@keyframes mo-skeleton-pulse'));
});

test("the image frame's rules in a layer are the frame's only, never the layer's other rules (the critical CSS was the whole layer)", () => {
  const sheet =
    '@layer components{.mo-card{margin:0}.mo-image-frame.mo-is-loading::before{animation:mo-skeleton-pulse 1s}.mo-other{color:red}}@layer utilities{.mo-type{x:y}}';
  assert.equal(frameRules(sheet, ''), '@layer components{.mo-image-frame.mo-is-loading::before{animation:mo-skeleton-pulse 1s}}');
  assert.equal(frameRules(sheet, '@layer components{.mo-image-frame.mo-is-loading::before{animation:mo-skeleton-pulse 1s}}'), '');
});

test('only the custom properties and @property rules the kept rules read stay, through var() chains', () => {
  const css =
    ':root{--a:1;--b:var(--a);--c:2;--d:var(--c)}@property --c{syntax:"*";inherits:true}@property --a{syntax:"<number>";inherits:true;initial-value:0}' +
    '.x{color:var(--b);background:url(data:image/png;base64,AAA)}@layer z{.q{--u:1}}@media (width>=40rem){.n{--v:1}}@layer l{.k{--k:var(--a)}}';
  assert.equal(
    pruneCustomProperties(css),
    ':root{--a:1;--b:var(--a)}@property --a{syntax:"<number>";inherits:true;initial-value:0}.x{color:var(--b);background:url(data:image/png;base64,AAA)}@layer z{}@layer l{}',
  );
  assert.equal(pruneCustomProperties('a{content:";}";--x:1;margin:0}'), 'a{content:";}";margin:0}');
});

test('a selector with :is() or :where() that names a class or tag the page does not have is dropped, the rest of its list stays', () => {
  const names = classesOf('<html><body class="mo-body"><main class="mo-main"><p class="mo-prose">x</p></main></body></html>');
  assert.ok(canMatch('.mo-prose p', names) && canMatch(':where(.mo-main) p', names) && canMatch('.mo-main:hover', names));
  assert.ok(!canMatch(':is(:where(.mo-text-section).mo-is-primary,:where(.mo-text-section).mo-has-image)>*', names));
  assert.ok(!canMatch('.mo-prose table', names) && !canMatch('.mo-prose :is(blockquote,table)', names));
  assert.ok(canMatch('.mo-prose :is(blockquote,p)', names));
  assert.equal(
    dropAbsentSelectors(
      ':root,:is(.mo-text-section)>*{--a:1}.mo-prose :is(table,pre){x:y}@media (width>=40rem){.mo-none{x:y}.mo-main{x:y}}',
      names,
    ),
    ':root{--a:1}@media (width>=40rem){.mo-main{x:y}}',
  );
});

test('the first screen leaves out closed dialogs, templates, what a collapsed control owns, later sections and the footer of a long page', () => {
  const section = (n) => `<section class="s${n}">${'x'.repeat(1000)}</section>`;
  const html =
    '<html><head><title>t</title></head><body><header><button aria-expanded="false" aria-controls="m1">Menu</button><div id="m1" class="submenu">links</div></header>' +
    `<main><article><header class="h">x</header><div class="body">${[1, 2, 3, 4].map(section).join('')}</div></article></main><footer class="foot">f</footer>` +
    '<dialog class="closed">d</dialog><dialog open class="open">o</dialog><template><p class="t">t</p></template></body></html>';
  const out = firstScreen(html);
  for (const kept of ['class="s1"', 'class="s2"', 'class="h"', 'class="open"', 'Menu']) assert.ok(out.includes(kept), kept);
  for (const gone of ['class="s3"', 'class="s4"', 'class="foot"', 'class="closed"', 'class="t"', 'links'])
    assert.ok(!out.includes(gone), gone);
  // What a collapsed control owns keeps its own tag, so the rules that hide it stay; its content goes.
  assert.ok(out.includes('<div id="m1" class="submenu"></div>'));
  // Short parts are all in the first screen, however many they are: headings and a block under them keep their rules.
  const small = firstScreen(
    '<html><body><main><h2>a</h2><p>b</p><h2>c</h2><div class="block">d</div><p>e</p></main><footer class="foot">f</footer></body></html>',
  );
  assert.ok(small.includes('class="block"') && small.includes('<h2>c</h2>') && small.includes('class="foot"'));
  // A short page shows its footer on the first screen.
  const short = firstScreen('<html><body><main><section>a</section></main><footer class="foot">f</footer></body></html>');
  assert.ok(short.includes('class="foot"'));
});

test('only the @font-face of a script the page uses is inline', () => {
  const latin = '@font-face{font-family:R;src:url(/l.woff2);unicode-range:U+0-FF,U+131}';
  const cyrillic = '@font-face{font-family:R;src:url(/c.woff2);unicode-range:U+400-45F,U+4??}';
  const all = `${latin}${cyrillic}`;
  assert.equal(neededAtRules(all, '', charactersOf('<body><p>Hello &amp; &#x41;</p></body>')), latin);
  assert.equal(neededAtRules(all, '', charactersOf('<body><p>Привет</p></body>')), cyrillic);
  assert.equal(neededAtRules(all, ''), all);
});
