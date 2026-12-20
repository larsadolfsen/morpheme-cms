import { test } from 'node:test';
import assert from 'node:assert/strict';
import { factColumns, factsOf } from './itemFacts.mjs';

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

test('A Recipe shows its total time and its yield', () => {
  assert.deepEqual(factsOf('Recipe', { totalTime: 'PT1H30M', recipeYield: 4 }, 'en'), ['1 hr 30 min', '4']);
  assert.deepEqual(factsOf('Recipe', { totalTime: 'PT25M', recipeYield: '12 cookies' }, 'en'), ['25 min', '12 cookies']);
});

test('A Person shows the job title', () => {
  assert.deepEqual(factsOf('Person', { jobTitle: 'Founder' }), ['Founder']);
});

test('A JobPosting shows the place, the kind of employment and the date posted', () => {
  assert.deepEqual(factsOf('JobPosting', { jobLocation: 'Oslo', employmentType: 'FULL_TIME', datePosted: '2026-12-01' }, 'en'), [
    'Oslo',
    'Full time',
    'Dec 1, 2026',
  ]);
});

test('A LocalBusiness shows the address and the telephone number', () => {
  assert.deepEqual(factsOf('LocalBusiness', { address: 'Main Street 1, Oslo', telephone: '+4712345678' }), [
    'Main Street 1, Oslo',
    '+4712345678',
  ]);
});

test('A structured address and place show as one line, from the entry fields or from its itemData', () => {
  const address = { '@type': 'PostalAddress', streetAddress: 'Main Street 1', postalCode: '0150', addressLocality: 'Oslo' };
  assert.deepEqual(factsOf('LocalBusiness', { itemData: { address }, telephone: '+4712345678' }), [
    'Main Street 1, 0150 Oslo',
    '+4712345678',
  ]);
  assert.deepEqual(
    factsOf('JobPosting', { itemData: { jobLocation: { '@type': 'Place', address: { addressLocality: 'Bergen' } } } }, 'en'),
    ['Bergen'],
  );
});

test('An Article and a NewsArticle show what a BlogPosting shows', () => {
  const data = { datePublished: '2026-12-01', author: 'Sam' };
  assert.deepEqual(factsOf('Article', data, 'en'), ['Dec 1, 2026', 'Sam']);
  assert.deepEqual(factsOf('NewsArticle', data, 'en'), ['Dec 1, 2026', 'Sam']);
});

test('A table adds a column for each new field an entry has', () => {
  const typed = [
    { type: 'Recipe', flat: { totalTime: 'PT10M' } },
    { type: 'Person', flat: { jobTitle: 'Chef' } },
  ];
  assert.deepEqual(factColumns(typed, 'en'), [
    { field: 'totalTime', cells: ['10 min', ''] },
    { field: 'jobTitle', cells: ['', 'Chef'] },
  ]);
});
