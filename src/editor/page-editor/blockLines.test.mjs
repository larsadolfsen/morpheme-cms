import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockLines } from './blockLines.mjs';

const fields = [
  {
    name: 'design',
    label: 'Variant',
    options: [
      { value: '', label: 'Outlined' },
      { value: 'filled', label: 'Filled' },
    ],
  },
  { name: 'numbered', label: 'Numbers', toggle: ['On', 'Off'] },
  { name: 'items', label: 'Cards', summary: 'title', fields: [{ name: 'title', label: 'Title' }] },
];

test('two versions of a block show only the fields that differ, by the names a person sees', () => {
  const mine = { design: 'filled', numbered: true, items: [{ title: 'One' }, { title: 'Two' }] };
  const theirs = { numbered: false, items: [{ title: 'One' }, { title: 'Deux' }] };
  assert.deepEqual(blockLines(fields, mine, theirs), ['Variant: Filled', 'Numbers: On', 'Title: Two']);
  assert.deepEqual(blockLines(fields, theirs, mine), ['Variant: Outlined', 'Numbers: Off', 'Title: Deux']);
  const turned = { ...mine, items: [{ title: 'Two' }, { title: 'One' }] };
  assert.deepEqual(blockLines(fields, mine, turned), ['Cards: One, Two']);
  const rows = (time) => ({
    rows: [
      ['Day', 'Hours'],
      ['Monday', time],
    ],
  });
  assert.deepEqual(blockLines(fields, rows('9-17'), rows('10-12')), ['Monday · 9-17']);
});
