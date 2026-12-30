import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeChecklist } from './rehype-checklist.mjs';

const html = async (markdown, options) =>
  (await (await createMarkdownProcessor({ rehypePlugins: [[rehypeChecklist, options]] })).render(markdown)).code;

test('every item starts with the same check mark, cleaned as any icon is, typed as `- [ ]` or `- [x]`', async () => {
  const check = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script><path d="M1 2"/></svg>';
  for (const text of ['- [x] Done\n- [ ] To do', '- [x] Done\n\n- [ ] To do', '- [x] Done\n  - [ ] To do']) {
    const code = await html(text, { check });
    const marks = [...code.matchAll(/<li class="task-list-item">\s*(?:<p>)?(<svg.*?<\/svg>)/g)].map((m) => m[1]);
    assert.equal(marks.length, 2, code);
    assert.equal(marks[0], marks[1]);
    assert.match(marks[0], /<path d="M1 2">/);
    assert.doesNotMatch(code, /script|input/);
  }
});

test('a plain list is left alone', async () => {
  assert.doesNotMatch(await html('- one\n- two'), /svg/);
});

test("without a check of the theme's, the mark is Material Symbols' check", async () => {
  assert.match(await html('- [x] Done'), /<svg[^>]*viewBox="0 -960 960 960"/);
});
