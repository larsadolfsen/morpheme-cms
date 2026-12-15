import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blocksIn } from './blocks.mjs';
import { migrateMarkdown } from './migrate-content.mjs';

const cases = JSON.parse(readFileSync(new URL('./fixtures/hero-migration.json', import.meta.url), 'utf8'));
const hasHero = (text) => blocksIn(text, true).some((b) => b.type === 'hero');

for (const name of ['alone', 'top015', 'topBehind016', 'ownHeadingPicture', 'altPicture']) {
  test(`${name}: migrated by 0.18 alone, the text of 0.17 then 0.18, no hero left, and stable`, () => {
    const { input, expected } = cases[name];
    assert.ok(hasHero(input));
    const migrated = migrateMarkdown(input);
    assert.equal(migrated, expected);
    assert.ok(!hasHero(migrated));
    assert.equal(migrateMarkdown(migrated), migrated);
  });
}

test('the image behind the front page’s Banner does not stay on the H1 (0.18 has no page top image)', () => {
  const migrated = migrateMarkdown(cases.topBehind016.input);
  assert.ok(!migrated.includes('data-picture'));
});

test('data-picture and data-alt of a Banner under an H2 stay on its marker; a decorative image has no data-alt', () => {
  assert.match(migrateMarkdown(cases.altPicture.input), /data-picture="\/images\/a.jpg" data-alt="A \[field\]"/);
  const decorative = migrateMarkdown(cases.ownHeadingPicture.input);
  assert.match(decorative, /data-picture="\/images\/a.jpg" data-width="full"/);
  assert.doesNotMatch(decorative, /data-alt/);
});

for (const name of ['notAlone', 'noHeading', 'hidden']) {
  test(`${name}: left as 0.17 left it`, () => {
    const { input, expected } = cases[name];
    assert.equal(migrateMarkdown(input), expected);
    assert.ok(hasHero(expected));
  });
}

for (const [name, input, expected] of [
  ['empty under an H1', '# Page\n\n<div data-block="hero" data-props="{}"></div>\n\nText\n', '# Page\n\nText\n'],
  [
    'empty with a blank text',
    '# Page\n\nText\n\n<div data-block="hero" data-props="{&quot;text&quot;:&quot; &quot;}"></div>\n\n## Two\n',
    '# Page\n\nText\n\n## Two\n',
  ],
  ['empty and not alone', '## One\n\n<div data-block="hero" data-props="{&quot;hidden&quot;:true}"></div>\n\ntext\n', '## One\n\ntext\n'],
]) {
  test(`${name}: removed, the rest of the page kept`, () => {
    assert.ok(hasHero(input));
    const migrated = migrateMarkdown(input);
    assert.equal(migrated, expected);
    assert.ok(!hasHero(migrated));
    assert.equal(migrateMarkdown(migrated), migrated);
  });
}
