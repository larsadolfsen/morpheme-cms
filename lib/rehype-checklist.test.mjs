import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeChecklist } from './rehype-checklist.mjs';

const html = async (markdown) => (await (await createMarkdownProcessor({ rehypePlugins: [rehypeChecklist] })).render(markdown)).code;

test('a tight item names its checkbox by its text', async () => {
  const out = await html('- [x] Write the *first* page\n- [ ] Publish it');
  assert.match(out, /aria-label="Write the first page"/);
  assert.match(out, /aria-label="Publish it"/);
});

test('a loose item (its text in a paragraph) names its checkbox too', async () => {
  const out = await html('- [x] One\n\n- [ ] Two');
  assert.match(out, /aria-label="One"/);
  assert.match(out, /aria-label="Two"/);
});

test('a nested list is named by its own items, not the parent', async () => {
  const out = await html('- [x] Parent\n  - [ ] Child');
  assert.match(out, /aria-label="Parent"/);
  assert.match(out, /aria-label="Child"/);
});

test('a plain list is left alone', async () => {
  assert.doesNotMatch(await html('- one\n- two'), /aria-label/);
});

test('an item is drawn with the checkbox, its check cleaned as any icon is', async () => {
  const check = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><script>alert(1)</script><path d="M1 2"/></svg>';
  const processor = await createMarkdownProcessor({ rehypePlugins: [[rehypeChecklist, { check }]] });
  for (const text of ['- [x] Done\n- [ ] To do', '- [x] Done\n\n- [ ] To do']) {
    const { code } = await processor.render(text);
    const boxes = [
      ...code.matchAll(
        /<li[^>]*>\s*<span class="mo-checkbox"><span class="mo-checkbox__box"><input([^>]*)>(<svg[^>]*class="mo-checkbox__icon"[^>]*><path d="M1 2"><\/path><\/svg>)<\/span><\/span>/g,
      ),
    ];
    assert.deepEqual(
      boxes.map((b) => /\bchecked\b/.test(b[1])),
      [true, false],
      code,
    );
    for (const [, input] of boxes) assert.match(input, /class="mo-checkbox__input"/);
    assert.doesNotMatch(code, /script/);
  }
});

test("without a check of the theme's, the check is Material Symbols'", async () => {
  assert.match(await html('- [x] Done'), /<svg[^>]*viewBox="0 -960 960 960"[^>]*class="mo-checkbox__icon"/);
});
