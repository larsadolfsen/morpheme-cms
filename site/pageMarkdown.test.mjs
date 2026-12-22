import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const PACKAGE = '@morphemecms/cms/';
const pkg = new URL('../', import.meta.url);
registerHooks({
  resolve: (specifier, context, next) =>
    specifier.startsWith(PACKAGE) ? next(new URL(specifier.slice(PACKAGE.length), pkg).href, context) : next(specifier, context),
});

const site = mkdtempSync(join(tmpdir(), 'site-'));
mkdirSync(join(site, 'src/site'), { recursive: true });
writeFileSync(join(site, 'src/site/config.ts'), 'export const config = { booking: { thanks: [] } };');
mkdirSync(join(site, 'src/data'), { recursive: true });
mkdirSync(join(site, 'src/content/pages'), { recursive: true });
writeFileSync(join(site, 'src/data/internal-links.json'), '{"maxPerPage":3}');
writeFileSync(
  join(site, 'src/data/image-manifest.json'),
  JSON.stringify({ '/images/a.jpg': { width: 800, height: 600, variants: [{ src: '/images/a-400.webp', w: 400 }] } }),
);
writeFileSync(join(site, 'src/content/pages/about.md'), '---\ntitle: "About"\nkeyword: "our story"\n---\n\nHi\n');
symlinkSync(join(process.cwd(), 'node_modules'), join(site, 'node_modules'));
process.chdir(site);

const { createMarkdownProcessor } = await import('@astrojs/markdown-remark');
const { pageHtml } = await import('./pageMarkdown.mjs');
const { rehypePlugins, remarkPlugins } = await import('./markdownPlugins.mjs');

const build = createMarkdownProcessor({ syntaxHighlight: false, remarkPlugins, rehypePlugins: rehypePlugins() });
const atBuild = async (markdown, frontmatter) => (await (await build).render(markdown, { frontmatter })).code.trim();

test('a page text comes out the same from the Worker and from the build', async () => {
  const text = [
    '# Welcome',
    '- [x] done\n- [ ] to do',
    '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="A video"></iframe>',
    '![A picture](/images/a.jpg)',
    'Some "quoted" text -- read our story.',
    '| a | b |\n| - | - |\n| 1 | 2 |',
    '<script>alert(1)</script>',
  ].join('\n\n');
  const frontmatter = { path: '/welcome/' };
  const html = await pageHtml(text, { frontmatter });
  assert.equal(html, await atBuild(text, frontmatter));
  assert.match(html, /<a href="\/about\/"[^>]*>our story<\/a>/);
  assert.match(html, /<h1 id="welcome">/);
  assert.match(html, /srcset="\/images\/a-400.webp 400w/);
  assert.doesNotMatch(html, /<script/);
});
