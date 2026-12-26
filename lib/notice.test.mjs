import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isOver, localTime, momentOf } from './notice.mjs';

test('a time is read and shown in the given time zone', () => {
  for (const [zone, local, moment] of [
    ['America/New_York', '2027-01-01T08:00', '2027-01-01T13:00:00.000Z'],
    ['America/New_York', '2027-07-01T08:00', '2027-07-01T12:00:00.000Z'],
    ['Europe/Oslo', '2027-03-28T03:00', '2027-03-28T01:00:00.000Z'],
    ['Asia/Kolkata', '2027-01-01T00:00', '2026-12-31T18:30:00.000Z'],
  ]) {
    assert.equal(momentOf(local, zone), moment);
    assert.equal(localTime(moment, zone), local);
  }
  assert.equal(momentOf('2027-03-14T02:30', 'America/New_York'), '2027-03-14T07:30:00.000Z');
  assert.equal(momentOf('2027-10-31T02:30', 'Europe/Oslo'), '2027-10-31T00:30:00.000Z');
  assert.equal(momentOf('2027-13-01T08:00', 'UTC'), null);
  assert.equal(momentOf('', 'UTC'), null);
});

test('a stored time without a zone never comes, wherever it is read', () => {
  assert.equal(isOver('2020-01-01T08:00:00Z'), true);
  assert.equal(isOver('2020-01-01T08:00'), false);
});
