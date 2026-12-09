// The CMS's demo site (demo/, demo-site.mjs) still works with the CMS: its content checked by the editor's rules
// (check-content.mjs), each file the same after a save in the editor (editor-roundtrip.mjs) and the site built, with the
// standard theme, in a folder of its own. Run it when the CMS, the
// standard theme or the demo has changed: npx morpheme check:demo.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fontMethodProblems } from './font-method.mjs';
import { binOf } from './bin.mjs';
import { criticalBoxProblems } from './critical-boxes.mjs';
import { criticalSizeProblems } from './critical-size.mjs';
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

/** No page of the built site asks for a font from another origin than the site's own (the fonts are self-hosted): no absolute address in a
 * `@font-face`, no imported stylesheet, no link to a font host. @param {string} dist */
function fontOriginProblems(dist) {
  const problems = [];
  const files = readdirSync(dist, { recursive: true, encoding: 'utf8' }).filter(
    (f) => /\.(css|html)$/.test(f) && f.split(/[\\/]/)[0] !== 'editor',
  );
  for (const file of files) {
    const text = readFileSync(join(dist, file), 'utf8');
    for (const face of text.match(/@font-face\s*\{[^{}]*\}/g) ?? [])
      if (/url\(\s*["']?(?:https?:)?\/\//i.test(face))
        problems.push(`${file}: a @font-face loads a font from another origin: ${face.slice(0, 120)}`);
    for (const m of text.matchAll(/@import\s+(?:url\()?\s*["']?(?:https?:)?\/\/[^"')\s;]+/gi))
      problems.push(`${file}: imports a stylesheet from another origin: ${m[0]}`);
    for (const [link] of text.matchAll(/<link\b[^>]*>/gi)) {
      const external = /href=["'](?:https?:)?\/\/(?!127\.0\.0\.1)/i.test(link);
      if (external && (/\bas=["']?font/i.test(link) || /fonts\.(?:googleapis|gstatic)\.com|typekit|fontawesome|bunny\.net/i.test(link)))
        problems.push(`${file}: links to a font from another origin: ${link.slice(0, 120)}`);
    }
  }
  return problems;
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
  // The theme's font sets `font-size-adjust` from its x-height, so the swap does not move the page (lib/fontFallback.mjs); Roboto's is 1082 / 2048.
  if (!critical.includes('body{font-size-adjust:0.528}'))
    throw new Error("The home page's critical CSS has no font-size-adjust for the theme's font.");
  const origins = fontOriginProblems(join(dir, 'dist'));
  if (origins.length) throw new Error(origins.join('\n'));
  // The method on test themes: a sans-serif and a serif font, letter spacing, weights 400, 500 and 700, at 390 and 1280; the two builds that stop.
  const method = await fontMethodProblems({ log: console.log });
  if (method.length) throw new Error(method.join('\n'));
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
