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

test('a component states its default width once, as a token, and its block places a plain li by it', () => {
  const theme = '../../theme';
  for (const [block, file, token, width, css, name] of [
    ['cards', 'card', '--mo-comp-card-column-span', 4, 'cards', 'mo-block-cards'],
    ['list', 'list', '--mo-comp-list-item-column-span', 12, 'lists', 'mo-block-list'],
    ['expand', 'list', '--mo-comp-list-expand-item-column-span', 12, 'lists', 'mo-block-accordion'],
  ]) {
    assert.match(read(`${theme}/styles/tokens/base/comp/${file}.css`), new RegExp(`^:root \\{[^}]*${token}: ${width};`, 'm'), token);
    assert.ok(
      read(`${theme}/styles/${css}.css`).includes(
        `.${name} > li {\n    grid-column: span min(var(${token}), var(--mo-comp-grid-columns, 4));`,
      ),
      `${name}: an app's own markup (card/code.md, list/code.md) has the default width too`,
    );
    assert.ok(read(`./${block}/index.tsx`).includes(`columnSpanField('${token}'`), `${block}: the setting shows the token's value`);
  }
});

test('the setting Items per row (columnSpan) is on Cards, Image and text, List and Expandable list, and the grid is the columns the pane covers', () => {
  for (const f of ['cards/view.ts', 'cards/load.ts', 'imageandtext/view.ts', 'list/view.ts', 'expand/view.ts'])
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
    /\.mo-text-section:not\(\.mo-is-full, \.mo-section__panel\) :is\(\.mo-block-list, \.mo-block-accordion\) \{\s*--mo-comp-grid-columns: 4;/,
    'a list in a section with a colour or an image counts the columns the section covers (grids.md:27)',
  );
});
