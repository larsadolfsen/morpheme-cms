import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');

test('the row link is the plain text, with no {topic} or heading in it', () => {
  const view = read('./view.ts');
  assert.match(view, /link: r\.href \? siteT\.blocks\.expand\.readMore/);
  assert.doesNotMatch(view, /filledLink|\{topic\}/);
  for (const l of ['en-US']) {
    const m = read(`../../i18n/${l}/blocks.ts`).match(/readMore: '([^']*)'/);
    assert.ok(m && m[1] && !m[1].includes('{'), l);
  }
});

test("the row's `buttons` field has maxItems 1", () => {
  const src = readFileSync(new URL('../rows/listParts.ts', import.meta.url), 'utf8');
  assert.match(src, /name: 'buttons',[\s\S]*?maxItems: 1,[\s\S]*?summary: 'label'/);
});
