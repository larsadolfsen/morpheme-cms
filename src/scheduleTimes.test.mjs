import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draftOf, timesFrom } from './scheduleTimes.mjs';

const page = { zone: 'Europe/Copenhagen', live: true, now: Date.parse('2026-12-30T12:00:00Z') };
const none = { publish: '', unpublish: '', redirect: '' };
const times = {
  publishTime: '2027-01-01T08:00:00.000Z',
  unpublishTime: '2027-02-01T08:00:00.000Z',
  redirect: 'src/content/pages/plans.md',
};

test('only what changed is saved, in the site’s time zone, and an empty field cancels its time', () => {
  const draft = { ...none, publish: '2027-01-01T09:00' };
  assert.deepEqual(timesFrom(draft, {}, page), { changed: { publishTime: '2027-01-01T08:00:00.000Z' } });
  const held = draftOf(times, page.zone);
  assert.equal(held.publish, '2027-01-01T09:00');
  assert.deepEqual(timesFrom(held, times, page), { changed: {} });
  assert.deepEqual(timesFrom({ ...held, unpublish: '2027-03-01T09:00' }, times, page), {
    changed: { unpublishTime: '2027-03-01T08:00:00.000Z' },
  });
  assert.deepEqual(timesFrom({ ...held, publish: '' }, times, page), { changed: { publishTime: null } });
  assert.deepEqual(timesFrom({ ...held, unpublish: '' }, times, page), { changed: { unpublishTime: null, redirect: null } });
});

test('a page that isn’t live loses both times when its publish time is cancelled', () => {
  const draft = { ...draftOf(times, page.zone), publish: '' };
  assert.deepEqual(timesFrom(draft, times, { ...page, live: false }), {
    changed: { publishTime: null, unpublishTime: null, redirect: null },
  });
});

test('a time in the hour that comes twice is kept as it was', () => {
  const held = { publishTime: '2027-10-31T00:45:00.000Z', unpublishTime: '2027-10-31T01:30:00.000Z' };
  assert.deepEqual(timesFrom(draftOf(held, page.zone), held, page), { changed: {} });
});

test('a time that can’t be used is named at its field', () => {
  const problem = (draft, held = {}, more = {}) => timesFrom({ ...none, ...draft }, held, { ...page, ...more }).problems;
  assert.deepEqual(problem({}), { publish: 'needsDate' });
  assert.deepEqual(problem({ publish: '2026-12-30T12:59' }), { publish: 'needsFuture' });
  assert.deepEqual(problem({ unpublish: '2026-12-30T12:59' }), { unpublish: 'needsFuture' });
  assert.deepEqual(problem({ publish: '2027-01-02T09:00', unpublish: '2027-01-01T09:00' }), { unpublish: 'needsAfter' });
  assert.deepEqual(problem({ unpublish: '2027-01-01T09:00' }, {}, { live: false }), { publish: 'needsPublish' });
  const changed = { ...draftOf(times, page.zone), publish: '', unpublish: '2027-03-01T09:00' };
  assert.deepEqual(problem(changed, times, { live: false }), { publish: 'needsPublish' });
  assert.deepEqual(problem({ publish: '2026-12-30T12:00', unpublish: '2026-12-30T12:59' }), {
    publish: 'needsFuture',
    unpublish: 'needsFuture',
  });
});
