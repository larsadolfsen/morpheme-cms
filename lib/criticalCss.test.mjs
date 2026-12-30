import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { selectOne } from 'css-select';
import { parseDocument } from 'htmlparser2';
import { charactersOf, LOADER, neededAtRules, stylesheetLinks, withCriticalCss } from './criticalCss.mjs';
import {
  atFirstPaint,
  criticalRules,
  firstScreen,
  parseItems,
  pruneCustomProperties,
  absentFrom,
  scriptsOf,
  scriptStates,
  textOf,
} from './criticalExtract.mjs';
import { builtFile } from './criticalBuild.mjs';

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
  const island = page.replace('x</body>', '<astro-island client="only"></astro-island></body>');
  assert.equal(await withCriticalCss(island, read, () => 'body{margin:0}'), undefined);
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

test('the integration leaves every page as it is when there is no extractor (its libraries missing)', async () => {
  const { mkdtempSync, writeFileSync, readFileSync, mkdirSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const { criticalCss } = await import('./criticalBuild.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'critical-'));
  mkdirSync(join(dir, '_astro'));
  writeFileSync(join(dir, '_astro/a.css'), 'body{margin:0}');
  writeFileSync(join(dir, 'index.html'), page);
  const messages = [];
  await criticalCss({ extractor: async () => undefined }).hooks['astro:build:done']({
    dir: pathToFileURL(`${dir}/`),
    logger: { warn: (m) => messages.push(m) },
  });
  assert.equal(readFileSync(join(dir, 'index.html'), 'utf8'), page);
  assert.match(messages[0], /not installed/);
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
  assert.deepEqual([...states.classes].sort(), ['mo-is-loading', 'mo-js']);
  assert.deepEqual([...states.attributes].sort(), ['aria-current', 'data-drag-over', 'hidden']);
});

test('a state the markup already has is matched as it is, the ones only a script sets are not', () => {
  const html = '<body class="mo-body"><button class="mo-button mo-is-loading" aria-pressed="false">x</button><i data-open>y</i></body>';
  const states = {
    classes: new Set(['mo-js', 'mo-is-loading', 'mo-is-loaded']),
    attributes: new Set(['aria-pressed', 'aria-current', 'data-open']),
  };
  const out = absentFrom(states, html);
  assert.deepEqual([...out.classes], ['mo-js', 'mo-is-loaded']);
  assert.deepEqual([...out.attributes], ['aria-current']);
});

test('a script is found on the page with the files it imports, and read once', async () => {
  const files = new Map();
  const html = '<script>a.classList.add("x")</script><script type="module" src="/_astro/m.js"></script><script src="/u.js"></script>';
  const root = join(tmpdir(), `mo-scripts-${process.pid}`);
  mkdirSync(join(root, '_astro'), { recursive: true });
  writeFileSync(join(root, '_astro/m.js'), 'import"./n.js";b.classList.add("y")');
  writeFileSync(join(root, '_astro/n.js'), 'c.setAttribute("aria-current","true")');
  const failed = new Map();
  await assert.rejects(scriptsOf(html, () => Promise.reject(new Error('500')), failed));
  assert.equal(failed.size, 0);
  const text = await scriptsOf(html, (path) => builtFile(root, path), files);
  assert.ok(text.includes('"x"') && text.includes('"y"') && text.includes('aria-current'));
  assert.deepEqual([...files.keys()].sort(), ['/_astro/m.js', '/_astro/n.js', '/u.js']);
  rmSync(root, { recursive: true });
});

const nothingSet = { classes: new Set(), attributes: new Set(), near: new Map(), marked: new Map() };

test('what a script sets on an element matches anything, where the script can set it on what the selector names', () => {
  const states = {
    classes: new Set(['mo-js', 'mo-is-loading']),
    attributes: new Set(['aria-current', 'data-theme']),
    near: new Map([
      ['aria-current', "dots.forEach(d=>d.setAttribute('aria-current'))"],
      ['.mo-is-loading', "frame.classList.add('mo-is-loading') // .mo-image-frame"],
    ]),
    marked: new Map(),
  };
  const of = (selector) => atFirstPaint(selector, states);
  assert.equal(of('.mo-js [data-clamp]'), '* [data-clamp]');
  assert.equal(of(".dot[aria-current='true']>span"), '.dot>span');
  assert.equal(of('.mo-image-frame.mo-is-loading>img'), '.mo-image-frame>img');
  assert.equal(of('.mo-button.mo-is-loading'), '.mo-button.mo-is-loading');
  assert.equal(of(":root[data-theme='dark'] .x"), ':root .x');
  assert.equal(of(":root:not([data-theme='light'])"), ':root');
  assert.equal(of('html[lang=da]>body'), 'html[lang=da]>body');
});

test('a rule that needs a visitor cannot apply at the first paint, one that does not need it still can', () => {
  const of = (selector) => atFirstPaint(selector, nothingSet);
  assert.equal(of('.mo-link:hover'), null);
  assert.equal(of('.mo-list>li:has(>a:focus-visible)'), null);
  assert.equal(of('::view-transition-old(mo-hero)'), null);
  assert.equal(of('.mo-button:not(:hover)'), '.mo-button');
  assert.equal(of('.mo-row :is(a:hover,.mo-icon)::after'), '.mo-row :is(.mo-icon)');
  assert.equal(of('dialog:modal::backdrop'), 'dialog');
  assert.equal(of('.mo-a>*:not(.mo-b)'), '.mo-a>*:not(.mo-b)');
  assert.equal(of('.mo-a>:last-child'), '.mo-a>*');
  assert.equal(of('.mo-a:has(+ :is(.mo-b, .mo-c))'), '.mo-a:has(+.mo-b,+.mo-c)');
  assert.equal(of('.mo-a:has(~.mo-b:is(.mo-c))'), '.mo-a');
  assert.equal(of('.mo-a:has(+:is(.mo-b .mo-c))'), '.mo-a');
  assert.equal(of('.mo-chip:disabled'), '.mo-chip:disabled');
  assert.equal(atFirstPaint('.mo-chip:disabled', { ...nothingSet, ...scriptStates('chip.disabled=!0') }), '.mo-chip');
});

test('only the selectors that match the markup stay, each with its rule, also by attribute value', () => {
  const html = '<html><body><div class="mo-app-bar" data-kind="small"><a class="mo-link">x</a></div></body></html>';
  const sheet = parseItems(
    '@layer a,b;:root{--a:1}.mo-app-bar[data-kind=small]{x:y}.mo-app-bar[data-kind=large],.mo-link{x:z}' +
      ':is(.mo-app-bar[data-color=primary],.mo-card){x:y}.mo-link:hover{x:y}@media (width>=40rem){.mo-none{x:y}}@font-face{font-family:R}',
  );
  assert.equal(
    criticalRules(sheet, html, nothingSet, { parseDocument, selectOne }),
    '@layer a,b;:root{--a:1}.mo-app-bar[data-kind=small]{x:y}.mo-link{x:z}',
  );
});

test('an end tag with more after the name closes a script, and markup that removals put together leaves no tag', async () => {
  const files = new Map();
  const html = '<script>el.classList.add("one")</script\t\n bar><p>x</p><script>el.classList.add("two")</script >';
  assert.deepEqual([...scriptStates(await scriptsOf(html, () => undefined, files)).classes].sort(), ['one', 'two']);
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

test('the first screen leaves out closed dialogs, templates, later sections and the footer of a long page, and keeps what a collapsed control owns', () => {
  const section = (n) => `<section class="s${n}">${'x'.repeat(1000)}</section>`;
  const html =
    '<html><head><title>t</title></head><body><header><button aria-expanded="false" aria-controls="m1">Menu</button><div id="m1" class="submenu">links</div></header>' +
    `<main><article><header class="h">x</header><div class="body">${[1, 2, 3, 4].map(section).join('')}</div></article></main><footer class="foot">f</footer>` +
    '<dialog class="closed">d</dialog><dialog open class="open">o</dialog><template><p class="t">t</p></template></body></html>';
  const out = firstScreen(html);
  for (const kept of ['class="s1"', 'class="s2"', 'class="h"', 'class="open"', 'Menu']) assert.ok(out.includes(kept), kept);
  for (const gone of ['class="s3"', 'class="s4"', 'class="foot"', 'class="closed"', 'class="t"']) assert.ok(!out.includes(gone), gone);
  assert.ok(out.includes('<div id="m1" class="submenu">links</div>'));
  const closed = firstScreen('<body><nav popover id="m2">links</nav><p hidden>later</p><main>a</main></body>');
  assert.equal(closed, '<body><div popover></div><div hidden></div><main>a</main></body>');
  const late = firstScreen(`<main>${section(1)}${section(2)}${section(3)}<section><button hidden>b</button></section></main>`);
  assert.ok(late.endsWith('<div hidden></div></main>'), late.slice(-60));
  const small = firstScreen(
    '<html><body><main><h2>a</h2><p>b</p><h2>c</h2><div class="block">d</div><p>e</p></main><footer class="foot">f</footer></body></html>',
  );
  assert.ok(small.includes('class="block"') && small.includes('<h2>c</h2>') && small.includes('class="foot"'));
  const short = firstScreen('<html><body><main><section>a</section></main><footer class="foot">f</footer></body></html>');
  assert.ok(short.includes('class="foot"'));
  const logos = '<div><link rel="preload" href="/l.svg"><img src="/l.svg" width="32" height="32"></div>'.repeat(3);
  assert.ok(firstScreen(`<html><body><main>${logos}</main><footer class="foot">f</footer></body></html>`).includes('class="foot"'));
});

test('only the @font-face of a script the page uses is inline', () => {
  const latin = '@font-face{font-family:R;src:url(/l.woff2);unicode-range:U+0-FF,U+131}';
  const cyrillic = '@font-face{font-family:R;src:url(/c.woff2);unicode-range:U+400-45F,U+4??}';
  const all = `${latin}${cyrillic}`;
  assert.equal(neededAtRules(all, '', charactersOf('<body><p>Hello &amp; &#x41;</p></body>')), latin);
  assert.equal(neededAtRules(all, '', charactersOf('<body><p>Привет</p></body>')), cyrillic);
  assert.equal(neededAtRules(all, ''), all);
});
