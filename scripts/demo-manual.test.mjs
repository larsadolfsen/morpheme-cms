import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { addManual, addressOf, pageOf, rewriteLinks, titleOf } from './demo-manual.mjs';

test('a file path becomes its address', () => {
  assert.equal(addressOf('index.md'), '/developer/');
  assert.equal(addressOf('get-started/index.md'), '/developer/get-started/');
  assert.equal(addressOf('styles/color.md'), '/developer/styles/color/');
});

test('the title is the first "# " heading, not one in a code block', () => {
  assert.equal(titleOf('intro\n```sh\n# comment\n```\n# Real title\n## Two\n'), 'Real title');
  assert.throws(() => titleOf('## Only two\n'));
});

test('relative links to manual files become addresses, anchors kept; the rest stays', () => {
  const files = new Set(['index.md', 'get-started/index.md', 'get-started/repository-map.md', 'styles/color.md']);
  const md = [
    '[a](../styles/color.md) [b](./repository-map.md) [c](index.md#start) [d](../index.md)',
    '[e](https://x.test/a.md) [f](../../src/store.ts) [g](missing.md) [h](/abs.md) [i](#here)',
    '`[j](color.md)`',
    '```md\n[k](../styles/color.md)\n```',
  ].join('\n');
  const out = rewriteLinks(md, 'get-started/index.md', files);
  assert.match(
    out,
    /\[a\]\(\/developer\/styles\/color\/\) \[b\]\(\/developer\/get-started\/repository-map\/\) \[c\]\(\/developer\/get-started\/#start\) \[d\]\(\/developer\/\)/,
  );
  assert.match(
    out,
    /\[e\]\(https:\/\/x\.test\/a\.md\) \[f\]\(\.\.\/\.\.\/src\/store\.ts\) \[g\]\(missing\.md\) \[h\]\(\/abs\.md\) \[i\]\(#here\)/,
  );
  assert.match(out, /`\[j\]\(color\.md\)`/);
  assert.match(out, /```md\n\[k\]\(\.\.\/styles\/color\.md\)\n```/);
});

test('a page is Published and hidden from search engines', () => {
  const page = pageOf('# Color\n\ntext\n', 'styles/color.md', new Set(['styles/color.md']));
  assert.match(page, /^---\nid: [a-z][a-z0-9]{4}\ntitle: "Color"\npath: "\/developer\/styles\/color\/"\nnoindex: true\n---\n\n# Color/);
  assert.doesNotMatch(page, /status:/);
});

test('without docs/manual nothing is written; with it pages and the menu entry are', () => {
  const site = mkdtempSync(join(tmpdir(), 'manual-'));
  mkdirSync(join(site, 'src/data/menus'), { recursive: true });
  const menuFile = join(site, 'src/data/menus/menu.json');
  writeFileSync(menuFile, '{"@graph":[{"hasPart":[]}]}');
  assert.equal(addManual(site, join(site, 'none')), 0);
  assert.equal(readFileSync(menuFile, 'utf8'), '{"@graph":[{"hasPart":[]}]}');
  const manual = join(site, 'manual');
  mkdirSync(join(manual, 'get-started'), { recursive: true });
  const code = '```sh\n# not a title\n[x](../index.md)\nnpm run build\n```';
  writeFileSync(join(manual, 'index.md'), '# Manual\n');
  writeFileSync(join(manual, 'get-started/index.md'), `# Start\n\n[home](../index.md#top)\n\n${code}\n`);
  assert.equal(addManual(site, manual), 2);
  const pages = join(site, 'src/content/pages');
  const home = readFileSync(join(pages, 'developer-index.md'), 'utf8');
  const start = readFileSync(join(pages, 'developer-get-started.md'), 'utf8');
  assert.match(home, /^---\nid: [a-z][a-z0-9]{4}\ntitle: "Manual"\npath: "\/developer\/"\nnoindex: true\n---/);
  assert.match(start, /^---\nid: [a-z][a-z0-9]{4}\ntitle: "Start"\npath: "\/developer\/get-started\/"\nnoindex: true\n---/);
  assert.match(start, /\[home\]\(\/developer\/#top\)/);
  assert.ok(start.includes(code), 'the code block stays unchanged');
  assert.equal(JSON.parse(readFileSync(menuFile, 'utf8'))['@graph'][0].hasPart[0].url, '/developer/');
});
