import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { parseBlock } from './blocks.mjs';
import { remarkLiveExamples } from './remark-live-example.mjs';

const render = (markdown) =>
  String(
    unified()
      .use(remarkParse)
      .use(remarkLiveExamples)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeSanitize)
      .use(rehypeStringify)
      .processSync(markdown),
  );

test('an html live fence becomes an HTML block with the same code, then the source', () => {
  const code = '<a class="mo-button mo-is-filled" href="/buy/">Buy</a>';
  const html = render('```html live\n' + code + '\n```\n');
  const [block, ...source] = html.trim().split('\n');
  assert.deepEqual(parseBlock(block), { type: 'html', props: { code } });
  assert.match(source.join('\n'), /^<pre><code class="language-html">/);
});

test('a fence without live is left alone', () => {
  assert.doesNotMatch(render('```html\n<a href="/">x</a>\n```\n'), /data-block/);
});
