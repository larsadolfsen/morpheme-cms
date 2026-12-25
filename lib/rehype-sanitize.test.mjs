import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeSanitize } from './rehype-sanitize.mjs';

const render = async (markdown) => (await (await createMarkdownProcessor({ rehypePlugins: [rehypeSanitize] })).render(markdown)).code;

test('a script, an event attribute, a frame and a style never reach the page', async () => {
  const html = await render(
    'Hi\n\n<script>alert(1)</script>\n\n<img src="x.webp" alt="" onerror="alert(2)">\n\n<iframe src="https://example.com"></iframe>\n\n<p style="position:fixed" onclick="x()">Text</p>',
  );
  assert.doesNotMatch(html, /script|onerror|onclick|iframe|style|alert/i);
  assert.match(html, /<img src="x\.webp" alt="">/);
  assert.match(html, /<p>Text<\/p>/);
});

test('an address that runs code is dropped, however it is written', async () => {
  const html = await render(
    '[a](javascript:alert(1)) <a href="JaVa&#9;ScRiPt:alert(1)">b</a> [c](data:text/html;base64,AAAA) <a href="  javascript:alert(1)">d</a> ![e](data:image/svg+xml;base64,AAAA)',
  );
  assert.doesNotMatch(html, /javascript|data:/i);
  assert.equal([...html.matchAll(/<a[ >]/g)].length, 4);
});

test('links, mail, phone and relative addresses stay', async () => {
  const html = await render('[a](https://example.com/x?y=1#z) [b](mailto:hi@example.com) [c](tel:+4512345678) [d](/about/) [e](#top)');
  assert.match(html, /<a href="https:\/\/example\.com\/x\?y=1#z" rel="noopener">/);
  assert.doesNotMatch(html, /<a href="\/about\/" rel/);
  for (const href of ['https://example.com/x?y=1#z', 'mailto:hi@example.com', 'tel:+4512345678', '/about/', '#top'])
    assert.ok(html.includes(`href="${href}"`), href);
});

test('what the editor writes survives: blocks, sections, colours, task lists, tables and code', async () => {
  const html = await render(
    [
      '<div data-block="list" data-props="{&quot;a&quot;:1}"></div>',
      '',
      '<div data-section="primary" data-picture="/a.webp" data-alt="A"></div>',
      '',
      '<p class="mo-typescale-body-large">Lead</p>',
      '',
      '<span class="mo-text-color-primary">Words</span>',
      '',
      '- [x] Done',
      '',
      '| Name | Price |\n| :--- | ---: |\n| A | 1 |',
      '',
      '```css\n.a { color: red }\n```',
    ].join('\n'),
  );
  assert.match(html, /<div data-block="list" data-props="\{&#x22;a&#x22;:1\}"><\/div>|<div data-block="list" data-props="[^"]*"><\/div>/);
  assert.match(html, /<div data-section="primary" data-picture="\/a\.webp" data-alt="A"><\/div>/);
  assert.match(html, /<p class="mo-typescale-body-large">Lead<\/p>/);
  assert.match(html, /<span class="mo-text-color-primary">Words<\/span>/);
  assert.match(html, /<input type="checkbox" checked disabled>/);
  assert.match(html, /<th align="left">Name<\/th>/);
  assert.match(html, /<pre class="astro-code[^"]*" style="[^"]*background-color:#[0-9a-f]{6}/i);
});

test('a style survives only as colour and type inside a code block', async () => {
  const html = await render(
    '```js\nconst a = 1\n```\n\n<pre style="position:fixed;color:red">x</pre>\n\n<span style="background:url(https://example.com/x)">y</span>',
  );
  assert.match(html, /<span style="color:#[0-9A-Fa-f]{6}">/);
  assert.match(html, /<pre style="color:red">x<\/pre>/);
  assert.doesNotMatch(html, /position|url\(/);
});

test('no file makes a Markdown processor without the sanitizer', () => {
  const unclean = ['lib', 'pages', 'site', 'src', 'theme']
    .flatMap((folder) => {
      const dir = fileURLToPath(new URL(`../${folder}/`, import.meta.url));
      return readdirSync(dir, { recursive: true, encoding: 'utf8' }).map((file) => join(dir, file));
    })
    .filter((file) => /\.(astro|mjs|tsx?)$/.test(file) && !file.endsWith('.test.mjs'))
    .filter((file) => {
      const source = readFileSync(file, 'utf8');
      return /createMarkdownProcessor\(/.test(source) && !source.includes('rehypeSanitize');
    });
  assert.deepEqual(unclean, []);
});
