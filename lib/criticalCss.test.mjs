import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { charactersOf, LOADER, neededAtRules, stylesheetLinks, withCriticalCss } from './criticalCss.mjs';
import {
  canMatch,
  classesOf,
  dropAbsentSelectors,
  firstScreen,
  pruneCustomProperties,
  absentFrom,
  relaxStates,
  scriptsOf,
  scriptStates,
  textOf,
} from './criticalExtract.mjs';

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

test('what a script sets on elements is read from its text, in any kind of quote and from a bundle', () => {
  const states = scriptStates(
    "document.documentElement.classList.add('mo-js');el.classList.toggle(`mo-is-loading`,x);el.className='mo-button mo-is-xsmall';d.setAttribute(`aria-current`,String(n));" +
      "el.toggleAttribute('hidden');el.dataset.dragOver=1;el.setAttribute('class','c d')",
  );
  // The classes of an element a script builds are not states of the page.
  assert.deepEqual([...states.classes].sort(), ['mo-is-loading', 'mo-js']);
  assert.deepEqual([...states.attributes].sort(), ['aria-current', 'data-drag-over', 'hidden']);
});

test('a state the markup already has is left to the extractor, the ones only a script sets are not', () => {
  const html = '<body class="mo-body"><button class="mo-button mo-is-loading" aria-pressed="false">x</button><i data-open>y</i></body>';
  const states = {
    classes: new Set(['mo-js', 'mo-is-loading', 'mo-is-loaded']),
    attributes: new Set(['aria-pressed', 'aria-current', 'data-open']),
  };
  const out = absentFrom(states, html, classesOf(html));
  assert.deepEqual([...out.classes], ['mo-js', 'mo-is-loaded']);
  assert.deepEqual([...out.attributes], ['aria-current']);
});

test('a script is found on the page with the files it imports, and read once', () => {
  const files = new Map();
  const html = '<script>a.classList.add("x")</script><script type="module" src="/_astro/m.js"></script><script src="/u.js"></script>';
  const root = join(tmpdir(), `mo-scripts-${process.pid}`);
  mkdirSync(join(root, '_astro'), { recursive: true });
  writeFileSync(join(root, '_astro/m.js'), 'import"./n.js";b.classList.add("y")');
  writeFileSync(join(root, '_astro/n.js'), 'c.setAttribute("aria-current","true")');
  const text = scriptsOf(html, root, files);
  assert.ok(text.includes('"x"') && text.includes('"y"') && text.includes('aria-current'));
  assert.deepEqual([...files.keys()].sort(), ['/_astro/m.js', '/_astro/n.js', '/u.js']);
  rmSync(root, { recursive: true });
});

test('a part a script sets is a pseudo-class in the selector, in every place it stands, and the hook gives it back', () => {
  const near = new Map([
    ['aria-current', "dots.forEach(d=>d.setAttribute('aria-current'))"],
    ['.mo-is-loading', "frame.classList.add('mo-is-loading') // .mo-image-frame"],
  ]);
  const states = {
    classes: new Set(['mo-js', 'mo-is-loading']),
    attributes: new Set(['aria-current']),
    near,
    marked: new Map([['dash', new Set(['data-dash'])]]),
  };
  const made = [];
  const hook = (original, lead) => {
    made.push(original);
    return lead ? `*:mo-lead-${made.length}` : `:mo-state-${made.length}`;
  };
  const css =
    ".mo-js [data-clamp]{a:b}.dot[aria-current='true']>span{c:d}.mo-image-frame.mo-is-loading>img{e:f}@media (width>=40rem){.x[aria-current]{g:h}}.plain{i:j}.mo-button.mo-is-loading{k:l}.mo-image-frame.mo-is-loading:hover{m:n}";
  const out = relaxStates(css, states, hook);
  assert.equal(
    out,
    '*:mo-lead-1 [data-clamp]{a:b}.dot:mo-state-2>span{c:d}.mo-image-frame:mo-state-3>img{e:f}@media (width>=40rem){.x[aria-current]{g:h}}.plain{i:j}.mo-button.mo-is-loading{k:l}.mo-image-frame.mo-is-loading:hover{m:n}',
  );
  // A rule that needs a hover is left as it is, and a state is kept for the elements the script names (the dot, the image frame) and not for the others: `.x` and `.mo-button` are not named near it.
  assert.deepEqual(made, ['.mo-js', "[aria-current='true']", '.mo-is-loading']);
  assert.equal(relaxStates(css, { classes: new Set(), attributes: new Set() }, hook), css);
});

test('the page element with a condition on it is a pseudo-class too, so the dark tokens and a theme switch stay, and `:root` alone does not change', () => {
  const made = [];
  const hook = (original, lead) => (made.push(original), lead ? `*:mo-lead-${made.length}` : `:mo-state-${made.length}`);
  const none = { classes: new Set(), attributes: new Set(), near: new Map(), marked: new Map() };
  const css =
    ":root{a:b}@media (prefers-color-scheme: dark){:root:not([data-theme='light']){c:d}}:root[data-theme='dark'] .x{e:f}html[lang=da]>body{g:h}.y:not(:root){i:j}";
  assert.equal(
    relaxStates(css, none, hook),
    ':root{a:b}@media (prefers-color-scheme: dark){*:mo-lead-1{c:d}}*:mo-lead-2 .x{e:f}*:mo-lead-3>body{g:h}.y:not(:root){i:j}',
  );
  assert.deepEqual(made, [":root:not([data-theme='light'])", ":root[data-theme='dark']", 'html[lang=da]']);
});

test('an end tag with more after the name closes a script, and markup that removals put together leaves no tag', () => {
  const files = new Map();
  const html = '<script>el.classList.add("one")</script\t\n bar><p>x</p><script>el.classList.add("two")</script >';
  assert.deepEqual([...scriptStates(scriptsOf(html, '/none', files)).classes].sort(), ['one', 'two']);
  assert.equal(textOf('a<scr<script>ipt>b<style>x</style\t\n z>c'), 'aipt>bc');
  assert.equal(textOf('<scr<script>alert(1)</script>ipt>x'), 'x');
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

test('the first screen leaves out closed dialogs, templates, later sections and the footer of a long page, and keeps what a collapsed control owns', () => {
  const section = (n) => `<section class="s${n}">${'x'.repeat(1000)}</section>`;
  const html =
    '<html><head><title>t</title></head><body><header><button aria-expanded="false" aria-controls="m1">Menu</button><div id="m1" class="submenu">links</div></header>' +
    `<main><article><header class="h">x</header><div class="body">${[1, 2, 3, 4].map(section).join('')}</div></article></main><footer class="foot">f</footer>` +
    '<dialog class="closed">d</dialog><dialog open class="open">o</dialog><template><p class="t">t</p></template></body></html>';
  const out = firstScreen(html);
  for (const kept of ['class="s1"', 'class="s2"', 'class="h"', 'class="open"', 'Menu']) assert.ok(out.includes(kept), kept);
  for (const gone of ['class="s3"', 'class="s4"', 'class="foot"', 'class="closed"', 'class="t"']) assert.ok(!out.includes(gone), gone);
  // What a collapsed control owns stays whole: the rules of its menu and its items are the ones the first screen opens.
  assert.ok(out.includes('<div id="m1" class="submenu">links</div>'));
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
