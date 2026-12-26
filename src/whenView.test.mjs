import assert from 'node:assert/strict';
import { test } from 'node:test';
import { whenParts } from './whenView.mjs';

const words = { today: 'today', yesterday: 'yesterday' };
const now = new Date(Date.UTC(2026, 10, 13, 9, 0));
const at = (y, m, d) => new Date(Date.UTC(y, m, d, 23, 42));
const parts = (date) => whenParts(date, 'en-US', words, 'UTC', now);

test('short form today is only the time', () => {
  assert.equal(parts(at(2026, 10, 13)).short, '11:42 PM');
});

test('short form yesterday is only the date, never "yesterday at"', () => {
  assert.equal(parts(at(2026, 10, 12)).short, 'Nov 12');
  assert.equal(parts(at(2026, 10, 12)).shown, 'yesterday');
});

test('short form another year keeps the year, and no short form has a day word or a time of day with it', () => {
  assert.equal(parts(at(2025, 11, 30)).short, 'Dec 30, 2025');
  for (const d of [at(2026, 10, 12), at(2026, 9, 1), at(2025, 0, 5)]) {
    const { short } = parts(d);
    assert.doesNotMatch(short, /yesterday|today| at |\d:\d\d/);
    assert.ok(short.length <= 14, short);
  }
});

test('the Danish locale gives a 24 hour time today', () => {
  assert.equal(whenParts(at(2026, 10, 13), 'da-DK', words, 'UTC', now).short, '23.42');
});

test('the day and the time are in the given time zone', () => {
  const { shown, time } = whenParts(at(2026, 10, 12), 'da-DK', words, 'Asia/Tokyo', now);
  assert.deepEqual([shown, time], ['today', '8.42']);
});
