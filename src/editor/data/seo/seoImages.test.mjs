import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blockHtml } from '../../../../lib/blocks.mjs';
import { markerHtml } from '../../../../lib/section-marker.mjs';
import { altUseOk, images } from './seoImages.ts';

const without = (body) => images(body).filter((i) => !altUseOk(i)).length;

test('the rule: decorative or an own alt is fine; else missing', () => {
  assert.equal(altUseOk({ alt: '', decorative: false }), false);
  assert.equal(altUseOk({ alt: ' A dog ' }), true);
  assert.equal(altUseOk({ alt: '', decorative: true }), true);
});

test('text images still work', () => {
  assert.equal(without('![](/a.jpg)'), 1);
  assert.equal(without('![A dog](/a.jpg)'), 0);
  assert.equal(without('![](/a.jpg#decorative)'), 0);
  assert.equal(without('<img src="/a.jpg">'), 1);
  assert.equal(without('<img src="/a.jpg" alt="">'), 0);
});

test('a section image without a description is missing, with one it is fine', () => {
  assert.equal(without(`${markerHtml({ color: '', image: '/a.jpg' })}\n\n## Title`), 1);
  assert.equal(without(`${markerHtml({ color: '', image: '/a.jpg', alt: 'A field' })}\n\n## Title`), 0);
  assert.equal(without(`${markerHtml({ color: '', image: '/a.jpg#decorative' })}\n\n## Title`), 0);
  assert.equal(images(markerHtml({ color: 'primary' })).length, 0);
});

test('an image in the text of a block counts, also in a block in a block', () => {
  const inner = blockHtml('buttons', { text: '![](/b.jpg)' });
  assert.equal(without(blockHtml('hero', { text: '![](/a.jpg)' })), 1);
  assert.equal(without(blockHtml('hero', { text: '![A dog](/a.jpg)' })), 0);
  assert.equal(without(blockHtml('hero', { text: '![](/a.jpg#decorative)' })), 0);
  assert.equal(without(blockHtml('hero', { text: `x\n${inner}` })), 1);
});

test('the images of Cards and of Image and text count, each with its own description', () => {
  assert.equal(without(blockHtml('cards', { media: 'image', items: [{ title: 'A', image: '/a.jpg' }, { title: 'B' }] })), 1);
  assert.equal(without(blockHtml('cards', { media: 'icon', items: [{ title: 'A', image: '/a.jpg' }] })), 0);
  assert.equal(without(blockHtml('cards', { entryMode: 'dynamic', media: 'image', items: [{ title: 'A', image: '/a.jpg' }] })), 0);
  const entry = { title: 'A', image: '/a.jpg' };
  assert.equal(without(blockHtml('imageandtext', { items: [entry, { title: 'B' }] })), 1);
  assert.equal(without(blockHtml('imageandtext', { items: [{ ...entry, alt: 'A dog' }] })), 0);
  assert.equal(without(blockHtml('imageandtext', { items: [{ ...entry, image: '/a.jpg#decorative' }] })), 0);
  assert.equal(without(blockHtml('imageandtext', { items: [{ ...entry, media: 'video', video: 'https://youtu.be/dQw4w9WgXcQ' }] })), 0);
});

test('the images of Carousel and of both lists count, and a video’s own thumbnail, each only when it shows', () => {
  const entry = { title: 'A', image: '/a.jpg' };
  const clip = { title: 'A', video: 'https://youtu.be/dQw4w9WgXcQ', media: 'video' };
  assert.equal(without(blockHtml('carousel', { items: [entry, { ...entry, alt: 'A dog' }, { ...entry, media: 'icon' }] })), 1);
  assert.equal(without(blockHtml('carousel', { items: [clip, { ...clip, thumbnail: '/a.jpg' }] })), 1);
  for (const type of ['list', 'expand']) {
    assert.equal(without(blockHtml(type, { leading: 'avatar', items: [entry, { ...entry, image: '/a.jpg#decorative' }] })), 1, type);
    assert.equal(without(blockHtml(type, { items: [entry] })), 0, type);
  }
  assert.equal(without(blockHtml('video', { url: clip.video, thumbnail: '/a.jpg' })), 1);
  assert.equal(without(blockHtml('video', { url: clip.video })), 0);
});

test('the featured image counts, with its own description', () => {
  const missing = (front) => images('', front).filter((image) => !altUseOk(image)).length;
  assert.equal(missing({ image: '/a.jpg' }), 1);
  assert.equal(missing({ image: '/a.jpg', imageAlt: 'A dog' }), 0);
  assert.equal(missing({ image: '/a.jpg', imageDecorative: true }), 0);
  assert.equal(images('', { image: '' }).length, 0);
});

test('an image is counted once, also when its block sits among the text', () => {
  assert.equal(images(`![](/a.jpg)\n\n${blockHtml('hero', { text: '![](/b.jpg)' })}\n\n![x](/c.jpg)`).length, 3);
});
