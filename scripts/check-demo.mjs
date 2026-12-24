import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { binOf } from './bin.mjs';
import { criticalBoxProblems } from './critical-boxes.mjs';
import { criticalInlineProblems } from './critical-inline.mjs';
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
  const run = (args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' });
  run([fileURLToPath(new URL('check-content.mjs', import.meta.url))]);
  run([fileURLToPath(new URL('editor-roundtrip.mjs', import.meta.url))]);
  run([binOf('astro'), 'build', '--outDir', join(dir, 'dist')]);
  const home = readFileSync(join(dir, 'dist', 'index.html'), 'utf8');
  const critical = /<style data-critical>([\s\S]*?)<\/style>/.exec(home)?.[1];
  if (!critical) throw new Error('The built home page has no critical CSS (<style data-critical>).');
  if (!critical.includes('@font-face')) throw new Error("The home page's critical CSS has no @font-face.");
  const notInline = criticalInlineProblems(join(dir, 'dist'));
  if (notInline.length) throw new Error(notInline.join('\n'));
  const moved = await criticalBoxProblems(join(dir, 'dist'));
  if (moved.length) throw new Error(moved.join('\n'));
  console.log('\nThe demo works with the CMS.');
} catch (error) {
  if (error?.message) console.error(error.message);
  console.error('\nThe demo does not work with the CMS (see above).');
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
