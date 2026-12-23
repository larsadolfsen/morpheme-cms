import assert from 'node:assert/strict';
import test from 'node:test';
import { chosenFrom, disabledKeywords, fragmentOf, keywordList, keywordsOf, matching, toggled } from './filter.mjs';

const entries = [{ keywords: ['sea', 'food'] }, { keywords: ['sea'] }, { keywords: ['people'] }, { keywords: [] }];

test('the keywords of the entries, each once, in the order they come', () => {
  assert.deepEqual(keywordsOf(entries), ['sea', 'food', 'people']);
});

test('no keyword chosen shows all; several show only entries with all of them', () => {
  assert.equal(matching(entries, []).length, 4);
  assert.equal(matching(entries, ['sea']).length, 2);
  assert.equal(matching(entries, ['sea', 'food']).length, 1);
  assert.deepEqual(matching(entries, ['sea', 'people']), []);
});

test('a keyword that would leave nothing is disabled, a chosen one never is', () => {
  assert.deepEqual(disabledKeywords(entries, []), []);
  assert.deepEqual(disabledKeywords(entries, ['sea']), ['people']);
  assert.deepEqual(disabledKeywords(entries, ['people']), ['sea', 'food']);
});

test('a keyword is added to the chosen ones, or taken off when chosen', () => {
  assert.deepEqual(toggled([], 'sea'), ['sea']);
  assert.deepEqual(toggled(['sea', 'food'], 'sea'), ['food']);
});

test('the fragment round-trips the known keywords, including one with a comma or a space', () => {
  const known = ['sea', 'sea, sky', 'new york'];
  assert.equal(fragmentOf([]), '');
  const fragment = fragmentOf(['sea, sky', 'new york']);
  assert.deepEqual(chosenFrom(`#${fragment}`, known), ['sea, sky', 'new york']);
  assert.deepEqual(chosenFrom('#keywords=nope,sea', known), ['sea']);
});

test('keywords read from a list or a comma separated text', () => {
  assert.deepEqual(keywordList(['a, b', ' c ', '', 2]), ['a, b', 'c']);
  assert.deepEqual(keywordList('editor, space,'), ['editor', 'space']);
  assert.deepEqual(keywordList(undefined), []);
});
