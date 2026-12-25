import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { casesOf } from './check-blocks.mjs';

const root = mkdtempSync(join(tmpdir(), 'blocks-'));
after(() => rmSync(root, { recursive: true, force: true }));
const tree = {
  'theme/blocks/video/View.tsx': 'export default () => <a data-video="x">Play</a>;',
  'theme/blocks/cards/View.tsx': "import Video from '../video/View';\nexport default () => <button onClick={open}><Video /></button>;",
  'theme/blocks/cards/script.ts': "const glob = './*/x';\ndocument.addEventListener('keydown', run);\n/* <form> */",
  'theme/layouts/Base.astro': "<script>document.querySelectorAll('a[data-video]');</script>",
  'theme/styles/ui/card.css': '.mo-card { color: red; }',
  'theme/styles/blocks/cards.css':
    '.mo-block-cards .mo-card__body { margin: 0; }\n.mo-block-cards .mo-card { border: 0; }\n.mo-block-cards .mo-card { margin: 0; --mo-comp-card-color: red; }\n.mo-block-cards :is(.mo-card) a { color: red; }',
  'theme/ui/Card.tsx':
    'export const Card = () => <div className="mo-card mo-block-cards" style={{ color: \'var(--mo-comp-card-color)\' }} />;',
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
    'docs-class': ['mo-card--filled'],
    'docs-token': ['--mo-comp-card-shape'],
    'docs-setting': ['docs/components/card/data.md: moreText'],
  });
});
