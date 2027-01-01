import test from 'node:test';
import assert from 'node:assert/strict';
import { changedFields } from './changedFields.mjs';

const card = [
  { name: 'title', type: 'string' },
  { name: 'image', type: 'image' },
  { name: 'alt', type: 'string', libraryText: 'image', only: { field: 'media', is: ['image'] } },
];
const post = [
  { name: 'image', type: 'image' },
  { name: 'imageDecorative', type: 'boolean' },
  { name: 'imageAlt', type: 'string', libraryText: 'image', only: { field: 'imageDecorative', is: ['', 'false'] } },
];
const library = (src) => ({ '/beach.webp': { alt: 'A beach' }, '/line.webp': { decorative: true } })[src];

test('choosing an image copies its standard alt text in place of the one before', () => {
  const before = { title: 'A', image: '/dog.webp', alt: 'A dog' };
  assert.deepEqual(changedFields(card, before, 'image', '/beach.webp', library), { title: 'A', image: '/beach.webp', alt: 'A beach' });
  assert.deepEqual(changedFields(card, before, 'image', '/new.webp', library), { title: 'A', image: '/new.webp', alt: '' });
  assert.deepEqual(changedFields(card, before, 'image', '', library), { title: 'A', image: '', alt: '' });
});

test('choosing a decorative image copies that, in the form’s switch or on the image’s address', () => {
  assert.deepEqual(changedFields(post, { imageAlt: 'A dog' }, 'image', '/line.webp', library), {
    image: '/line.webp',
    imageAlt: '',
    imageDecorative: true,
  });
  assert.deepEqual(changedFields(post, { imageDecorative: true }, 'image', '/beach.webp', library), {
    image: '/beach.webp',
    imageAlt: 'A beach',
    imageDecorative: false,
  });
  assert.deepEqual(changedFields(card, {}, 'image', '/line.webp', library), { image: '/line.webp#decorative', alt: '' });
});

test('an alt text typed for a decorative image makes it an image with a text', () => {
  assert.deepEqual(changedFields(card, { image: '/line.webp#decorative' }, 'alt', 'A line', library), {
    image: '/line.webp',
    alt: 'A line',
  });
});

test('any other field changes alone', () => {
  const before = { title: 'A', image: '/dog.webp', alt: 'A dog' };
  assert.deepEqual(changedFields(card, before, 'title', 'B', library), { ...before, title: 'B' });
  assert.deepEqual(changedFields([{ name: 'image', type: 'image' }], {}, 'image', '/beach.webp', library), { image: '/beach.webp' });
});
