import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeDivider } from './rehype-divider.mjs';

test('--- in a text is drawn as a Material 3 divider', async () => {
  const processor = await createMarkdownProcessor({ rehypePlugins: [rehypeDivider] });
  const { code } = await processor.render('One\n\n---\n\nTwo');
  assert.match(code, /<hr class="mo-divider">/);
});
