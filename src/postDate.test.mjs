import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inUtc } from './postDate.mjs';

test('a date or time without a time zone is read in UTC, wherever the writer is', () => {
  const before = process.env.TZ;
  process.env.TZ = 'Europe/Copenhagen';
  const read = (date) => inUtc(date).toISOString();
  assert.equal(read('2026-12-01'), '2026-12-01T00:00:00.000Z');
  assert.equal(read('2026-12-1'), '2026-12-01T00:00:00.000Z');
  assert.equal(read('2026-12-01T00:30'), '2026-12-01T00:30:00.000Z');
  assert.equal(read('2026-12-01T00:30:00+02:00'), '2026-11-30T22:30:00.000Z');
  assert.equal(read('2026-12-01T00:30:00.000Z'), '2026-12-01T00:30:00.000Z');
  process.env.TZ = before ?? '';
});
