import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PAGES_TAG } from './cacheTags.mjs';
import { sqliteConnection } from './connection.mjs';
import { purges } from './purges.mjs';

const host = (...answers) => {
  const asked = [];
  const purge = async (tags) => {
    asked.push(tags);
    const answer = answers.shift() ?? { success: true };
    if (answer instanceof Error) throw answer;
    return answer;
  };
  return { asked, purge };
};

test('a purge the host refuses is kept and sent again in one request, and a purge that succeeds is not kept', async () => {
  const { asked, purge } = host({ success: false }, { success: true }, { success: false }, { success: false });
  const queue = purges(sqliteConnection(':memory:'), purge);
  await queue.clear(['a', 'b']);
  await queue.clear(['c']);
  await queue.clear(['d']);
  assert.equal(await queue.retry(), 0);
  assert.equal(await queue.retry(), 3);
  assert.deepEqual(asked, [['a', 'b'], ['c'], ['d'], ['a', 'b', 'd'], ['a', 'b', 'd']]);
  assert.equal(await queue.retry(), 0);
  assert.equal(asked.length, 5);
});

test('a purge that throws is kept like a refused one', async () => {
  const { asked, purge } = host(new Error('offline'));
  const queue = purges(sqliteConnection(':memory:'), purge);
  await queue.clear(['a']);
  assert.equal(await queue.retry(), 1);
  assert.deepEqual(asked, [['a'], ['a']]);
});

test('more kept tags than a request takes are sent as the one tag every page carries', async () => {
  const { asked, purge } = host({ success: false });
  const queue = purges(sqliteConnection(':memory:'), purge);
  await queue.clear(Array.from({ length: 101 }, (_, i) => `row${i}`));
  assert.equal(await queue.retry(), 101);
  assert.deepEqual(asked.at(-1), [PAGES_TAG]);
});
