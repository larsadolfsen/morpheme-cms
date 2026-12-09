// The CMS's demo site (demo/, demo-site.mjs) still works with the CMS: its content checked by the editor's rules
// (check-content.mjs), each file the same after a save in the editor (editor-roundtrip.mjs) and the site built, with the
// standard theme, in a folder of its own. Run it when the CMS, the
// standard theme or the demo has changed: npx morpheme check:demo.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { binOf } from './bin.mjs';
import { criticalBoxProblems } from './critical-boxes.mjs';
import { criticalSizeProblems } from './critical-size.mjs';
import { addFontFallbacks } from '../lib/criticalCss.mjs';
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

/** A built site with a theme of its own and another font (CSS only, no blocks): the build gives that font its own fallback face and names it
 * in the theme's family stack, with nothing written by the theme (lib/fontFallback.mjs). Returns the problems. */
async function themeFontProblems() {
  const root = mkdtempSync(join(tmpdir(), 'mo-font-'));
  try {
    mkdirSync(join(root, '_astro'));
    copyFileSync(
      fileURLToPath(new URL('../node_modules/@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2', import.meta.url)),
      join(root, '_astro', 'other.woff2'),
    );
    writeFileSync(
      join(root, '_astro', 't.css'),
      '@font-face{font-family:"Other Sans";font-weight:100 900;src:url(/_astro/other.woff2)format("woff2-variations")}:root{--mo-ref-typeface-plain:"Other Sans",sans-serif}',
    );
    writeFileSync(join(root, 'index.html'), '<html><head><link rel="stylesheet" href="/_astro/t.css"></head><body>Text</body></html>');
    await addFontFallbacks(root, ['index.html']);
    const css = readFileSync(join(root, '_astro', 't.css'), 'utf8');
    return [
      ...(css.includes('@font-face{font-family:"Other Sans Fallback";src:local(Arial)') && /size-adjust:[\d.]+%;ascent-override/.test(css)
        ? []
        : ["A theme's own font gets no fallback face in the build output."]),
      ...(css.includes('"Other Sans", "Other Sans Fallback",sans-serif')
        ? []
        : ["The theme's family stack does not name the fallback face."]),
    ];
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const dir = demoSite();
try {
  const run = (args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' });
  run([fileURLToPath(new URL('check-content.mjs', import.meta.url))]);
  run([fileURLToPath(new URL('editor-roundtrip.mjs', import.meta.url))]);
  run([binOf('astro'), 'build', '--outDir', join(dir, 'dist')]);
  // The built home page carries its critical CSS (beasties is a dev dependency, so CI has it), with the theme's fonts: without
  // @font-face inline the first paint uses the fallback font and the page shifts when the real one arrives (lib/criticalCss.mjs).
  const home = readFileSync(join(dir, 'dist', 'index.html'), 'utf8');
  const critical = /<style data-critical>([\s\S]*?)<\/style>/.exec(home)?.[1];
  if (!critical) throw new Error('The built home page has no critical CSS (<style data-critical>).');
  if (!critical.includes('@font-face')) throw new Error("The home page's critical CSS has no @font-face.");
  // The theme's font has its fallback face and the stack names it, so the swap does not move the page (lib/fontFallback.mjs).
  if (!/@font-face\{font-family:"Roboto Variable Fallback"[^}]*size-adjust/.test(critical))
    throw new Error("The home page's critical CSS has no fallback face.");
  if (!critical.includes('"Roboto Variable", "Roboto Variable Fallback"'))
    throw new Error("The theme's family stack does not name its fallback face.");
  const themeFont = await themeFontProblems();
  if (themeFont.length) throw new Error(themeFont.join('\n'));
  // Every built page's critical CSS is only the first screen's, never the whole sheet (scripts/critical-size.mjs).
  const tooBig = criticalSizeProblems(join(dir, 'dist'));
  if (tooBig.length) throw new Error(tooBig.join('\n'));
  // Nothing in the first viewport changes its box when the full sheet applies (scripts/critical-boxes.mjs).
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
