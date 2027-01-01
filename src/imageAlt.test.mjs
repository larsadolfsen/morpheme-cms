import test from 'node:test';
import assert from 'node:assert/strict';
import { altAt, altInUse, copiedAlt, libraryAltOf, resolveAlt, wholeImage } from './imageAlt.mjs';

test('an image in use is drawn with its own text, or with none when it has none or is decorative', () => {
  assert.deepEqual(resolveAlt({ alt: ' A dog ' }), { alt: 'A dog', decorative: false });
  assert.deepEqual(resolveAlt({ alt: '  ' }), { alt: '', decorative: false });
  assert.deepEqual(resolveAlt({}), { alt: '', decorative: false });
  assert.deepEqual(resolveAlt({ decorative: true, alt: 'A dog' }), { alt: '', decorative: true });
  assert.deepEqual([altAt('/a.webp', ' A dog '), altAt('/a.webp#decorative', 'A dog')], ['A dog', '']);
});

test('the text of an image’s record never fills in for a use without one', () => {
  const record = { contentUrl: '/images/uploads/a.webp', description: 'A beach', decorative: true };
  assert.deepEqual(wholeImage({ '@id': 'a' }, record), { '@id': 'a', contentUrl: record.contentUrl, description: '', decorative: false });
  assert.deepEqual(altInUse({ description: 'A dog' }), { alt: 'A dog', decorative: false });
});

test('choosing an image copies its standard text, or that it is decorative', () => {
  assert.deepEqual(copiedAlt({ alt: ' A beach ' }), { alt: 'A beach', decorative: false });
  assert.deepEqual(copiedAlt({ decorative: true, alt: 'A beach' }), { alt: '', decorative: true });
  assert.deepEqual(copiedAlt(undefined), { alt: '', decorative: false });
});

test('libraryAltOf finds the record of an address without its format, crop and mark', () => {
  const records = [
    { record: { src: '/images/uploads/a.webp', alt: 'A beach' } },
    { record: { src: '/images/uploads/b.webp', decorative: true } },
    { record: { src: '/images/uploads/c.webp' } },
  ];
  assert.deepEqual(libraryAltOf(records, '/images/uploads/a.webp#format=16:9&crop=0,0,50,50'), { alt: 'A beach' });
  assert.deepEqual(libraryAltOf(records, '/images/uploads/b.webp'), { decorative: true });
  assert.equal(libraryAltOf(records, '/images/uploads/c.webp'), undefined);
  assert.equal(libraryAltOf(records, '/images/uploads/missing.webp'), undefined);
  assert.equal(libraryAltOf(records, undefined), undefined);
});
