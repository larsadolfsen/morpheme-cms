import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
test('Blog posts have the setting Columns, and their view carries it', () => {
  assert.match(read('./posts/index.tsx'), /columnsField\(/);
  for (const f of ['view.ts', 'load.ts']) assert.match(read(`./posts/${f}`), /columnsOf\(/, `posts/${f}`);
});

test('the setting is on when a block has none, and its texts are in both languages', () => {
  const field = read('./columns.ts');
  assert.match(field, /default: true/);
  assert.match(field, /missing: true/);
  assert.match(field, /props\.columns === false \? \{ oneColumn: true \}/);
  for (const lang of ['en-US']) {
    const text = read(`../i18n/${lang}/blocks.ts`);
    assert.match(text, /columns: \{\s*label: '[^']+',\s*toggle: \[[^\]]*\][^\n]*\n\s*about: '[^']+',/, `${lang}: the texts of Columns`);
  }
});

test('the theme draws the setting as data-columns="one" on the posts, and the CSS keys on it', () => {
  const theme = '../../theme';
  assert.match(read(`${theme}/blocks/posts/View.tsx`), /data-columns=\{/);
  const css = read(`${theme}/styles/blocks/text-section.css`);
  assert.match(css, /\[data-columns='one'\]/);
  assert.match(css, /:not\(\[data-columns='one'\]\)/);
});

test('a component states its default width once, and the block that shows it borrows it and lets columnSpan win', () => {
  const theme = '../../theme';
  const components = [
    ['cards', 'Card', 'cardColumnSpan', '4', 'InlineCards'],
    ['list', 'List', 'listItemColumnSpan', "'full'", 'InlineList'],
    ['expand', 'List', 'expandableListItemColumnSpan', "'full'", 'InlineList'],
  ];
  for (const [block, component, name, width, inline] of components) {
    assert.ok(read(`${theme}/ui/${component}.tsx`).includes(`export const ${name} = ${width};`), `${component} states ${name}`);
    assert.ok(read(`./${block}/index.tsx`).includes(`columnSpanField(${name})`), `${block}: the setting starts at the default`);
    assert.ok(read(`${theme}/blocks/${block}/View.tsx`).includes(`columnSpan ?? ${name}`), `${block}: the site borrows the default`);
    assert.ok(read(`../${inline}.tsx`).includes(name), `${inline}: the editor borrows the default`);
  }
  assert.match(
    read(`${theme}/styles/cards.css`),
    /\.mo-block-cards > li \{\s*grid-column: span min\(4, var\(--mo-comp-grid-columns, 4\)\);/,
    "an app's own markup, a ul.mo-block-cards with a plain li (card/code.md), has the card's default width too",
  );
});

test('the setting Items per row (columnSpan) is on Cards, List and Expandable list, and the grid is the columns the pane covers', () => {
  for (const f of ['cards/view.ts', 'cards/load.ts', 'list/view.ts', 'expand/view.ts'])
    assert.match(read(`./${f}`), /\.\.\.columnSpanOf\(props\)/, f);
  const theme = '../../theme';
  assert.match(
    read(`${theme}/blocks/columnSpan.ts`),
    /span min\(\$\{span\}, var\(--mo-comp-grid-columns, 4\)\)/,
    'never wider than the grid',
  );
  for (const file of ['cards.css', 'base.css'])
    assert.doesNotMatch(
      read(`${theme}/styles/${file}`),
      /\.mo-block-cards \{\s*grid-template-columns: repeat\(\d/,
      `${file}: no fixed count by window width`,
    );
  const grid = read(`${theme}/styles/tokens/layout/comp/grid.css`);
  for (const [width, all, beside] of [
    ['37.5rem', 8, 4],
    ['75rem', 12, 8],
  ]) {
    const rule = grid.match(new RegExp(`@media \\(width >= ${width}\\) \\{([\\s\\S]*?)\\n  \\}\\n`))[1];
    assert.match(rule, new RegExp(`\\.mo-body \\{\\s*--mo-comp-grid-columns: ${all};`), `${width}: the window's columns`);
    assert.match(
      rule,
      new RegExp(`\\.mo-page__text\\.mo-has-side \\{\\s*--mo-comp-grid-columns: ${beside};`),
      `${width}: the text beside a column`,
    );
  }
  assert.match(grid, /\.mo-page__side,\s*\.mo-footer__about,\s*\.mo-footer__column \{\s*--mo-comp-grid-columns: 4;/);
  assert.match(
    read(`${theme}/styles/lists.css`),
    /\.mo-text-section:not\(\.mo-is-full, \.mo-section__panel\) :is\(\.mo-block-list--columns, \.mo-block-accordion--columns\) \{\s*--mo-comp-grid-columns: 4;/,
    'a list in a section with a colour or an image counts the columns the section covers (grids.md:27)',
  );
});
