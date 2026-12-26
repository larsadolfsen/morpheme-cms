import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { casesOf, siteProblems } from './check-blocks.mjs';

const root = mkdtempSync(join(tmpdir(), 'blocks-'));
after(() => rmSync(root, { recursive: true, force: true }));
const tree = {
  'theme/blocks/video/View.tsx': 'export default () => <a data-video="x">Play</a>;',
  'theme/blocks/video/view.ts': '/* <svg> */\nexport const mark = \'<svg viewBox="0 0 1 1"></svg>\';',
  'src/editor/blocks/fields/Mark.tsx': 'export default () => <svg><path d="M0 0" /></svg>;',
  'theme/blocks/cards/View.tsx': "import Video from '../video/View';\nexport default () => <button onClick={open}><Video /></button>;",
  'theme/blocks/cards/script.ts': "const glob = './*/x';\ndocument.addEventListener('keydown', run);\n/* <form> */",
  'theme/layouts/Base.astro': "<script>document.querySelectorAll('a[data-video]');</script>",
  'theme/styles/ui/card.css': '.mo-card { color: red; }',
  'theme/styles/blocks/cards.css':
    '.mo-block-cards .mo-card__body { margin: 0; }\n.mo-block-cards .mo-card { border: 0; }\n.mo-block-cards .mo-card { margin: 0; --mo-comp-card-color: red; }\n.mo-block-cards :is(.mo-card) a { color: red; }',
  'theme/ui/Card.tsx':
    'export const Card = () => <div className="mo-card mo-block-cards" style={{ color: \'var(--mo-comp-card-color)\' }} />;',
  'src/Apps.tsx':
    'export default () => <><p className="mo-list mo-editor-apps__note" style={{ margin: 0 }} /><p className="mo-editor-apps__note mo-apps-row apps-row" style={look} /></>;\n/* mo-editor-old */',
  'src/editor-rest.css': '.mo-apps-row, .apps-row { margin: 0; }\n.mo-card { margin: 0; }',
  'src/ui.tsx': 'export const Notice = () => <p className="mo-editor-notice" />;',
  'src/editor/screens/home/Start.tsx': 'export default () => <Screen><Card className="mo-card" /></Screen>;',
  'src/editor/components/Note.tsx': 'export const Note = () => <p className="mo-editor-note" />;',
  'src/editor/blocks/preview/Preview.tsx': 'export const Preview = () => <p className="mo-editor-preview" />;',
  'src/editor/shell/Screen.tsx': 'export const Screen = () => <main className="mo-editor-screen" />;',
  'docs/components/card/code.md':
    '`mo-card` `mo-card--filled` `mo-block-team` `--mo-comp-card-color` `--mo-comp-card-shape` `--mo-comp-card-*`',
  'docs/components/card/data.md': '| `color` | Text |\n| `moreText` | Text |',
};
for (const [file, text] of Object.entries(tree)) {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), text);
}

test('each block test finds its case, and leaves alone what is allowed', () => {
  assert.deepEqual(casesOf(root), {
    script: [
      'theme/blocks/cards/View.tsx: listens for click',
      'theme/blocks/cards/script.ts: has a script',
      'theme/blocks/cards/script.ts: listens for keydown',
      "theme/layouts/Base.astro: runs a block's [data-video]",
    ],
    control: ['theme/blocks/cards/View.tsx: <button>'],
    'hands-off': [
      'theme/styles/blocks/cards.css: .mo-block-cards .mo-card',
      'theme/styles/blocks/cards.css: .mo-block-cards .mo-card__body',
      'theme/styles/blocks/cards.css: .mo-block-cards :is(.mo-card) a',
    ],
    direction: ['theme/blocks/cards/View.tsx: imports ../video/View', 'theme/ui/Card.tsx: names mo-block-cards'],
    svg: ['src/editor/blocks/fields/Mark.tsx: <svg>', 'theme/blocks/video/view.ts: <svg>'],
    screen: [
      'src/Apps.tsx: apps-row',
      'src/Apps.tsx: has a style of its own',
      'src/Apps.tsx: has a style of its own',
      'src/Apps.tsx: mo-apps-row',
      'src/Apps.tsx: mo-editor-apps__note',
    ],
    'docs-class': ['mo-card--filled'],
    'docs-token': ['--mo-comp-card-shape'],
    'docs-setting': ['docs/components/card/data.md: moreText'],
  });
});

test("a site's own check refuses a block with a script, a control, a rule inside a component or an import of another block", () => {
  const site = mkdtempSync(join(tmpdir(), 'blocks-site-'));
  after(() => rmSync(site, { recursive: true, force: true }));
  const app = (id, api, files) => {
    for (const [file, text] of Object.entries({ 'app.json': JSON.stringify({ api }), ...files })) {
      const path = join(site, 'src/apps', id, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
  };
  const good = {
    'styles.css':
      '.agenda { --mo-comp-list-list-item-supporting-text-color: var(--mo-sys-color-tertiary); }\n.agenda .mo-list { --mo-gap: 0; width: 100%; }\n.agenda:has(.mo-list__item) { color: var(--mo-sys-color-primary); }\n.mo-list__item-content .agenda__date strong { color: var(--mo-sys-color-primary); }\n.agenda .mo-list { width: 100%; & .agenda__date { color: var(--mo-sys-color-primary); } & + p { color: var(--mo-sys-color-primary); } }',
    'components/swatch/Swatch.tsx': 'export default () => <i onPointerDown={pick} />;',
    'blocks/agenda/View.tsx':
      "import List from '@theme/ui/List';\nimport { day } from '../format';\nimport Swatch from '../../components/swatch/Swatch';\nimport '../../styles.css';\nexport default () => <List><Swatch />{day}</List>;",
    'blocks/agenda/view.ts':
      "export const viewOf = (block) => block;\nexport const parts = import.meta.glob(['./parts/*.tsx', '../*.ts']);",
    'blocks/format.ts': 'export const day = 1;',
  };
  app('events', 9, good);
  assert.deepEqual(siteProblems(site), []);

  app('old', 7, { 'blocks/agenda/View.tsx': 'export default () => <button />;' });
  app('paths', 9, {
    'styles.css': '.stock .mo-list { width: 100%; > li + li { color: var(--mo-sys-color-primary); } }',
    'blocks/agenda/View.tsx':
      "import Agenda from '/src/apps/events/blocks/agenda/View';\nimport Cards from '@saturn/blocks/cards/View';\nexport const all = import.meta.glob(['!./View.tsx', '../*/View.tsx']);\nexport default () => <Agenda><Cards /></Agenda>;",
  });
  app('shop', 9, {
    'styles.css': '.stock .mo-list__item-content { color: var(--mo-sys-color-primary); }',
    'broken.css': '.stock {',
    'blocks/stock/View.tsx': 'export default () => <button />;',
    'blocks/stock/script.ts': 'export {};',
    'blocks/agenda/View.tsx':
      "import Other from '../../../events/blocks/agenda/View';\nimport { viewOf } from '@morphemecms/cms/src/standard/cards/view';\nimport Stock from '../stock/View';\nimport './view';\nexport default () => <Stock><Other />{viewOf}</Stock>;",
  });
  const found = siteProblems(site).map((line) => line.split('. ')[0]);
  assert.deepEqual(found.sort(), [
    'src/apps/old/blocks/agenda/View.tsx: <button>',
    'src/apps/paths/blocks/agenda/View.tsx: imports ../*/View.tsx',
    'src/apps/paths/blocks/agenda/View.tsx: imports /src/apps/events/blocks/agenda/View',
    'src/apps/paths/blocks/agenda/View.tsx: imports @saturn/blocks/cards/View',
    'src/apps/paths/styles.css: .stock .mo-list > li + li',
    'src/apps/shop/blocks/agenda/View.tsx: imports ../../../events/blocks/agenda/View',
    'src/apps/shop/blocks/agenda/View.tsx: imports ../stock/View',
    'src/apps/shop/blocks/agenda/View.tsx: imports @morphemecms/cms/src/standard/cards/view',
    'src/apps/shop/blocks/stock/View.tsx: <button>',
    'src/apps/shop/blocks/stock/script.ts: has a script',
    'src/apps/shop/broken.css:1: Unclosed block.',
    'src/apps/shop/styles.css: .stock .mo-list__item-content',
  ]);
});

test("a site's own check refuses an SVG in the code of an app's or a theme's block, and names the block", () => {
  const site = mkdtempSync(join(tmpdir(), 'blocks-svg-'));
  after(() => rmSync(site, { recursive: true, force: true }));
  const files = {
    'src/apps/events/app.json': '{"api":9}',
    'src/apps/events/blocks/agenda/View.tsx':
      "import { Svg } from '@morphemecms/cms/src/icon';\nimport List from '@theme/ui/List';\nexport default () => <List><Svg name=\"event\" /></List>;",
    'src/apps/shop/app.json': '{"api":9}',
    'src/apps/shop/blocks/stock/View.tsx': 'export default () => <svg viewBox="0 0 1 1" />;',
    'src/apps/shop/blocks/price/View.tsx': "import mark from '../../mark.svg?raw';\nexport default () => <i>{mark}</i>;",
    'src/apps/shop/blocks/sale/View.tsx': "export default () => <img src='data:image/svg+xml,%3Csvg/%3E' alt='' />;",
    'src/apps/shop/blocks/offer/View.tsx':
      "import { createElement } from 'react';\nexport default () => createElement('svg', { viewBox: '0 0 1 1' });",
    'src/apps/shop/blocks/ticket/mark.SVG': '<svg viewBox="0 0 1 1" />',
    'src/themes/coast/blocks/cards/script.ts': "document.createElementNS('http://www.w3.org/2000/svg', 'svg');",
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(site, file)), { recursive: true });
    writeFileSync(join(site, file), text);
  }
  const found = siteProblems(site);
  assert.deepEqual(found.map((line) => line.split('. ')[0]).sort(), [
    'src/apps/shop/blocks/offer/View.tsx: <svg>',
    'src/apps/shop/blocks/price/View.tsx: ../../mark.svg?raw',
    'src/apps/shop/blocks/sale/View.tsx: data:image/svg+xml',
    'src/apps/shop/blocks/stock/View.tsx: <svg>',
    'src/apps/shop/blocks/ticket/mark.SVG: an SVG file',
    'src/themes/coast/blocks/cards/script.ts: <svg>',
  ]);
  for (const line of found) assert.match(line, /use the icon component/);
});
