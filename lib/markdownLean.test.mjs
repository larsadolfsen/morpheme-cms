import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { rehypeAlign } from './text-align.mjs';
import { leanMarkdownHtml } from './markdownLean.mjs';

const full = createMarkdownProcessor({ rehypePlugins: [rehypeSanitize, rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });
const fullHtml = async (markdown) => (await (await full).render(markdown)).code.trim();

test('hostile input comes out the same from the lean pipeline and the full one', async () => {
  const hostile = [
    'Hello <script>alert(1)</script> world',
    '<img src="x" onerror="alert(1)"> <a href="javascript:alert(1)">click</a> [md](javascript:alert(1))',
    '<iframe src="https://example.com"></iframe><style>body{display:none}</style> <b onclick="x()">bold</b>',
    '**bold** and a "quote" -- done\n\n- [x] one\n- [ ] two',
  ].join('\n\n');
  const lean = await leanMarkdownHtml(hostile);
  assert.equal(lean, await fullHtml(hostile));
  assert.doesNotMatch(lean, /<script|onerror|onclick|javascript:|<iframe|<style/i);
});
