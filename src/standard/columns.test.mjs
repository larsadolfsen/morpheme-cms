import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const blocks = ['list', 'expand', 'posts'];

test('List, Expandable list and Blog posts have the setting Columns, and their views carry it', () => {
  for (const name of blocks) {
    assert.match(read(`./${name}/index.tsx`), /columnsField\(/, `${name} has no Columns field`);
    const views = [`./${name}/view.ts`, `./${name}/load.ts`].map((f) => {
      try {
        return read(f);
      } catch {
        return '';
      }
    });
    assert.ok(
      views.some((v) => /columnsOf\(/.test(v)),
      `${name}'s view does not carry Columns`,
    );
  }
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

test('the theme draws the setting as data-columns="one" on the list, and the CSS keys on it', () => {
  const theme = '../../theme';
  for (const f of ['blocks/list/View.tsx', 'blocks/expand/View.tsx', 'blocks/posts/View.tsx'])
    assert.match(read(`${theme}/${f}`), /data-columns=\{/, `${f} does not draw data-columns`);
  const css = read(`${theme}/styles/blocks/text-section.css`);
  assert.match(css, /\[data-columns='one'\]/);
  assert.match(css, /:not\(\[data-columns='one'\]\)/);
});

test('Cards has the setting Items per row (columnSpan), the view carries it, and the grid is the columns the pane covers', () => {
  assert.match(read('./cards/index.tsx'), /columnSpanField\(\)/);
  for (const f of ['view.ts', 'load.ts']) assert.match(read(`./cards/${f}`), /\.\.\.columnSpanOf\(props\)/, `cards/${f}`);
  const span = read('./columnSpan.ts');
  assert.match(span, /options: \[\s*\{ label: '1', value: '4' \},\s*\{ label: '2', value: '2' \}/);
  const theme = '../../theme';
  const cards = read(`${theme}/blocks/cards/View.tsx`);
  assert.match(
    read(`${theme}/blocks/CardMedia.tsx`),
    /span min\(\$\{span\}, var\(--mo-comp-grid-columns, 4\)\)/,
    'never wider than the grid',
  );
  assert.match(cards, /columnSpanStyle\(columnSpan\)/);
  const css = read(`${theme}/styles/cards.css`);
  assert.match(
    css,
    /\.mo-block-cards > li \{\s*grid-column: span min\(4, var\(--mo-comp-grid-columns, 4\)\);/,
    'a card is 4 columns by default',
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
  assert.match(grid, /\.mo-page__side \{\s*--mo-comp-grid-columns: 4;/);
});
