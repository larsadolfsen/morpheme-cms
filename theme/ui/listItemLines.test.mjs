import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const list = read('./List.tsx');
const library = read('../../src/editor/screens/lists/List.tsx') + read('../../src/editor/screens/lists/TreeRows.tsx');

test('ListItem counts a blank or non-breaking supporting text as no line', () => {
  assert.match(list, /const shown = \(v: ReactNode\) => .*v\.trim\(\) === ''/, 'shown() does not treat a blank text as none');
  assert.match(
    list,
    /const n: ListItemLines = lines \?\? \(shown\(subhead\) && shown\(supporting\)/,
    'the lines come from shown(), not `!== undefined`',
  );
  assert.doesNotMatch(list, /supporting !== undefined/, 'an empty supporting text reserves a second line again');
});

test('the pages list reserves no second line with a non-breaking space', () => {
  assert.doesNotMatch(library, /['"`]\\u00a0['"`]/, 'List.tsx fills a row with a non-breaking space to keep its height');
  assert.match(
    library,
    /if \(!address && !status && !line\) return undefined;/,
    'a row with nothing under its name gets no supporting text',
  );
});
