import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HEADERS, SITE } from '../lib/storage/pagePaths.mjs';
import { binOf } from './bin.mjs';
import { criticalProblems } from './critical-boxes.mjs';
import { demoSite } from './demo-site.mjs';
import {
  demoBlockPages,
  demoBlocksPage,
  demoBlocksProblems,
  editorBlocks,
  exampleProblems,
  pageProblems,
  styleProblems,
} from './demo-blocks.mjs';

const blockProblems = [
  ...demoBlocksProblems(demoBlocksPage(), editorBlocks()),
  ...styleProblems(demoBlocksPage()),
  ...exampleProblems(demoBlocksPage()),
  ...pageProblems(demoBlockPages()),
];
if (blockProblems.length) {
  console.error(blockProblems.join('\n'));
  console.error("\nThe demo's Blocks pages and the editor disagree (scripts/demo-blocks.mjs).");
  process.exit(1);
}

const dir = demoSite();
try {
  const config = join(dir, 'src/site/config.ts');
  const database = readFileSync(config, 'utf8');
  const files = database.replace("content: 'd1', fallback: 'github'", "content: 'github'");
  if (files === database) throw new Error("The demo's config no longer names content: 'd1', fallback: 'github'.");
  writeFileSync(config, files);
  const header = (id, componentType) => {
    const documents = [
      { '@type': 'WPHeader', '@id': id, name: id, text: `::block{#${id}-bar}` },
      { '@type': 'WebPageElement', '@id': `${id}-bar`, componentType },
    ];
    mkdirSync(join(dir, HEADERS), { recursive: true });
    writeFileSync(join(dir, `${HEADERS}${id}.json`), JSON.stringify({ '@graph': documents }));
  };
  header('chosen', 'LargeFlexibleAppBar');
  header('own', 'MediumFlexibleAppBar');
  writeFileSync(join(dir, SITE), JSON.stringify({ header: { '@id': 'chosen' } }));
  const about = join(dir, 'src/content/pages/about.md');
  writeFileSync(about, readFileSync(about, 'utf8').replace('---\n', '---\nheader: own\n'));
  writeFileSync(
    join(dir, 'src/content/blog/unfinished.md'),
    '---\nid: unfinished\ntitle: "2026-12-01"\ndate: "2026-12-01"\nstatus: "draft"\n---\n\n{x}\n<div data-block="unknown"></div>\n{y}\n\n<div class="flex mt-4">x</div>\n\n:::block{#unfinished-cards}\n{ "@type": "ItemList", "blockType": "cards" }\n:::\n',
  );
  const run = (args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' });
  run([fileURLToPath(new URL('check-content.mjs', import.meta.url))]);
  run([fileURLToPath(new URL('editor-roundtrip.mjs', import.meta.url))]);
  run([binOf('astro'), 'build', '--outDir', join(dir, 'dist')]);
  const home = readFileSync(join(dir, 'dist', 'index.html'), 'utf8');
  const critical = /<style data-critical>([\s\S]*?)<\/style>/.exec(home)?.[1];
  if (!critical) throw new Error('The built home page has no critical CSS (<style data-critical>).');
  if (!critical.includes('@font-face')) throw new Error("The home page's critical CSS has no @font-face.");
  if (!home.includes('mo-app-bar--large-flexible')) throw new Error("The home page doesn't show the site's chosen header.");
  if (!readFileSync(join(dir, 'dist', 'about', 'index.html'), 'utf8').includes('mo-app-bar--medium-flexible'))
    throw new Error("The About page doesn't show its own header.");
  if (existsSync(join(dir, 'dist', 'unfinished'))) throw new Error('A draft page file is on the built site.');
  const wrong = await criticalProblems(join(dir, 'dist'));
  if (wrong.length) throw new Error(wrong.join('\n'));
  console.log('\nThe demo works with the CMS.');
} catch (error) {
  if (error?.message) console.error(error.message);
  console.error('\nThe demo does not work with the CMS (see above).');
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
