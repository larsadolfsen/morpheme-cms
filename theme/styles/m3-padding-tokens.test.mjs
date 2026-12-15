import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const button = read('./tokens/material/comp/button.css');
const list = read('./tokens/material/comp/list.css');
const blocksList = read('./tokens/blocks/comp/list.css');
const listsTokens = read('./tokens/lists/comp/list.css');

test('the 40 px button and the text button have 16 dp side padding', () => {
  assert.match(button, /--mo-comp-button-small-container-height: 2\.5rem;/);
  assert.match(button, /--mo-comp-button-small-leading-space: 1rem;\s*--mo-comp-button-small-trailing-space: 1rem;/);
  assert.match(button, /--mo-comp-button-text-padding: 1rem;/);
});

test('a segmented List - Expand row has 16 dp with or without media', () => {
  assert.match(list, /\.mo-block-accordion__segmented \{[^}]*--mo-comp-list-expand-padding-inline: 1rem;/);
  assert.doesNotMatch(listsTokens, /:has\(\.mo-list__item-leading-avatar/);
});

test('Q&A rows keep the List - Expand padding at every width', () => {
  assert.doesNotMatch(blocksList, /--mo-comp-list-expand-padding-inline/);
});

test('a checklist row keeps the list item padding, not 0', () => {
  const check = blocksList.slice(blocksList.indexOf('.mo-block-checklist'));
  assert.doesNotMatch(check, /--mo-comp-list-list-item-leading-space/);
});

test('a plain List - Expand has no line between items in Material', () => {
  assert.match(read('./material/dividers.css'), /\.mo-list__expand > li \+ li/);
  for (const p of ['./lists.css', './ui/list.css']) {
    assert.match(read(p), /var\(--mo-comp-divider-color, var\(--mo-comp-block-line\)\)/);
  }
});
