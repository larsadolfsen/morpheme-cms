import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { markdownPipeline } from './markdownPipeline.mjs';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { rehypeAlign } from './text-align.mjs';

const rehype = [rehypeSanitize, rehypeEmphasize, rehypeChecklistNames, rehypeAlign];
const full = createMarkdownProcessor({ syntaxHighlight: false, rehypePlugins: rehype });
const fullHtml = async (markdown) => (await (await full).render(markdown)).code.trim();
const pipeline = markdownPipeline({ rehype });

test('hostile input comes out the same from the pipeline and from Astro processor, and nothing runs', async () => {
  const hostile = [
    'Hello <script>alert(1)</script> world',
    '<img src="x" onerror="alert(1)"> <a href="javascript:alert(1)">click</a> [md](javascript:alert(1))',
    '<iframe src="https://example.com"></iframe><style>body{display:none}</style> <b onclick="x()">bold</b>',
    '**bold** and a "quote" -- done\n\n- [x] one\n- [ ] two',
  ].join('\n\n');
  const html = await pipeline(hostile);
  assert.equal(html, await fullHtml(hostile));
  assert.doesNotMatch(html, /<script|onerror|onclick|javascript:|<iframe|<style/i);
});

test('headings get the same ids, tables and raw HTML come out the same', async () => {
  const text = [
    '# A title',
    '## Same words\n\n## Same words',
    '### With `code` and *emphasis* and {braces}',
    '#### <span>Raw</span> text',
    '| a | b |\n| - | - |\n| 1 | 2 |',
    '<div class="x"><p>kept</p></div>',
    '~~gone~~ and https://example.com',
  ].join('\n\n');
  const html = await pipeline(text);
  assert.match(html, /<h1 id="a-title">/);
  assert.equal(html, await fullHtml(text));
});
