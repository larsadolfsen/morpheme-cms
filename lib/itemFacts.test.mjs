import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factsOf } from './itemFacts.mjs';

test('A type shows what it adds to the base: a price, a time and a place, a date and an author', () => {
  assert.deepEqual(factsOf('Product', { price: 19, priceCurrency: 'EUR', unitText: 'per month' }, 'en'), ['€19 per month']);
  assert.deepEqual(factsOf('Event', { startDate: '2026-12-18T18:00:00+01:00', location: 'Town hall' }, 'en'), [
    'Dec 18, 2026, 6:00 PM',
    'Town hall',
  ]);
  assert.deepEqual(factsOf('BlogPosting', { datePublished: '2026-12-01', author: 'Sam' }, 'en'), ['Dec 1, 2026', 'Sam']);
});

test('A Thing, an unknown type and a field that is not there add nothing', () => {
  assert.deepEqual(factsOf(undefined, { price: 1, priceCurrency: 'EUR' }), []);
  assert.deepEqual(factsOf('Course', { name: 'x' }), []);
  assert.deepEqual(factsOf('Product', {}), []);
});
