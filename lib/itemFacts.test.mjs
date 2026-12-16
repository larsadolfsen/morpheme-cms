import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factsOf } from './itemFacts.mjs';

test('A type shows what it adds to the base: a price, a time and a place, a date and an author', () => {
  const offers = { price: 19, priceCurrency: 'EUR', priceSpecification: { unitText: 'per month' } };
  assert.deepEqual(factsOf('Product', { offers }, 'en'), ['€19 per month']);
  assert.deepEqual(factsOf('Event', { startDate: '2026-12-18T18:00:00+01:00', location: { name: 'Town hall' } }, 'en'), [
    'Dec 18, 2026, 6:00 PM',
    'Town hall',
  ]);
  assert.deepEqual(factsOf('BlogPosting', { datePublished: '2026-12-01', author: { name: 'Sam' } }, 'en'), ['Dec 1, 2026', 'Sam']);
});

test('A Thing, an unknown type and a field that is not there add nothing', () => {
  assert.deepEqual(factsOf(undefined, { offers: { price: 1 } }), []);
  assert.deepEqual(factsOf('Course', { name: 'x' }), []);
  assert.deepEqual(factsOf('Product', {}), []);
});
