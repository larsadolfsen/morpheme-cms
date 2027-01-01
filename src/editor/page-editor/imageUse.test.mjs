import assert from 'node:assert/strict';
import { test } from 'node:test';
import { altOf, withAlt } from './imageUse.mjs';

test('an image in use stores its alt text and decorative mark only where they differ from its media record', () => {
  const record = { description: 'A red bike' };
  const use = { '@id': 'bike1' };
  assert.deepEqual(altOf(use, record), { alt: 'A red bike', decorative: false });
  const own = withAlt(use, record, { alt: 'Our first bike' });
  assert.deepEqual(own, { '@id': 'bike1', description: 'Our first bike' });
  const marked = withAlt(own, record, { decorative: true });
  assert.deepEqual(marked, { '@id': 'bike1', description: 'Our first bike', decorative: true });
  assert.deepEqual(withAlt(marked, record, { alt: 'A red bike', decorative: false }), use);
  assert.deepEqual(withAlt(use, record, { alt: '' }), { '@id': 'bike1', description: '' });
  assert.deepEqual(withAlt({ contentUrl: '/media/new.webp' }, undefined, { alt: 'New' }), {
    contentUrl: '/media/new.webp',
    description: 'New',
  });
});
