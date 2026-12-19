import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const blocks = ['list', 'expand', 'posts', 'testimonials'];

test('List, Expandable list, Blog posts and Testimonials have the setting Columns, and their views carry it', () => {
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
  for (const f of ['blocks/list/Rows.tsx', 'blocks/expand/Accordion.tsx', 'blocks/testimonials/List.tsx', 'blocks/posts/View.tsx'])
    assert.match(read(`${theme}/${f}`), /data-columns=\{/, `${f} does not draw data-columns`);
  const css = read(`${theme}/styles/blocks/text-section.css`);
  assert.match(css, /\[data-columns='one'\]/);
  assert.match(css, /:not\(\[data-columns='one'\]\)/);
});

test('Cards has the setting Items per row (columnSpan), the view carries it, and the grid counts the pane’s columns', () => {
  assert.match(read('./cards/index.tsx'), /columnSpanField\(\)/);
  for (const f of ['view.ts', 'load.ts']) assert.match(read(`./cards/${f}`), /\.\.\.columnSpanOf\(props\)/, `cards/${f}`);
  const span = read('./columnSpan.ts');
  assert.match(span, /options: \[\s*\{ label: '1', value: '4' \},\s*\{ label: '2', value: '2' \},\s*\{ label: '4', value: '1' \},/);
  const theme = '../../theme';
  const cards = read(`${theme}/blocks/cards/LinkCards.tsx`);
  assert.match(cards, /span min\(\$\{span\}, var\(--mo-comp-grid-columns\)\)/, 'never wider than the grid');
  assert.match(cards, /style=\{columnSpanStyle\(columnSpan\)\}/);
  const css = read(`${theme}/styles/cards.css`);
  assert.match(
    css,
    /\.mo-block-cards > li \{\s*grid-column: span min\(4, var\(--mo-comp-grid-columns\)\);/,
    'a card is 4 columns by default',
  );
  const tokens = read(`${theme}/styles/tokens/blocks/comp/grid.css`);
  for (const [width, columns] of [
    ['37.5rem', 8],
    ['75rem', 12],
  ])
    assert.match(
      tokens,
      new RegExp(`@container pane \\(width >= ${width}\\) \\{\\s*\\.mo-block-cards \\{\\s*--mo-comp-grid-columns: ${columns};`),
    );
  assert.match(
    read(`${theme}/styles/site-page.css`),
    /\.mo-page__text,\s*\.mo-page__side,\s*\.mo-placed-block \{\s*container: pane \/ inline-size;/,
  );
});
