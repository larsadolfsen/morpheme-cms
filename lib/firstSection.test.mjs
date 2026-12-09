import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIRST_SECTION_END_ID, markFirstSectionEnd } from './firstSection.mjs';

const ID = `id="${FIRST_SECTION_END_ID}"`;

test('a page with a title: the first paragraph after the h1 ends the first section', () => {
  const { html, id } = markFirstSectionEnd(
    '<article><header class="mo-container"><h1>Title</h1></header><div class="mo-container"><div class="mo-prose"><p>Text</p><p>More</p></div></div></article>',
  );
  assert.equal(id, FIRST_SECTION_END_ID);
  assert.ok(html.includes(`<p ${ID}>Text</p>`));
  assert.equal(html.split(ID).length, 2);
});

test('a block right after the title is the first section end', () => {
  const { html } = markFirstSectionEnd('<h1>T</h1><div class="mo-is-not-prose mo-block-imagegrid"><ul></ul></div><p>x</p>');
  assert.ok(html.includes(`<div ${ID} class="mo-is-not-prose mo-block-imagegrid">`));
});

test('an image frame and an element with an id are handled', () => {
  assert.ok(markFirstSectionEnd('<h1>T</h1><p><span class="mo-image-frame"><img></span></p>').html.includes(`<p ${ID}>`));
  assert.ok(markFirstSectionEnd('<h1>T</h1><h2 id="a">A</h2><p>x</p>').html.includes(`<p ${ID}>`));
});

test('scripts, styles, svg and comments are not read as elements', () => {
  const { html } = markFirstSectionEnd('<h1>T</h1><svg><path d=""/></svg><script>"<p>"</script><!-- <p> --><p>x</p>');
  assert.ok(html.includes(`<p ${ID}>x</p>`));
});

test('without an h1 the first block is used; without any, nothing is changed', () => {
  assert.ok(markFirstSectionEnd('<section><p>x</p></section>').html.includes(`<p ${ID}>`));
  const none = markFirstSectionEnd('<div></div>');
  assert.equal(none.id, null);
  assert.equal(none.html, '<div></div>');
});
