// The CMS's demo site (demo/, demo-site.mjs) still works with the CMS: its content checked by the editor's rules
// (check-content.mjs), each file the same after a save in the editor (editor-roundtrip.mjs) and the site built, with the
// standard theme, in a folder of its own. Run it when the CMS, the
// standard theme or the demo has changed: npx morpheme check:demo.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';
import { measureSwap } from './font-swap.mjs';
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

const MODULES = fileURLToPath(new URL('../node_modules/', import.meta.url));
const TEXT = Array.from(
  { length: 12 },
  (_, i) =>
    `<p>Paragraph ${i + 1}. The quick brown fox jumps over the lazy dog, and then a few more words are written so that the text runs over several lines on a phone and on a computer, in whatever font the theme chose.</p>`,
).join('');

/** A built site with a theme of its own (CSS only, no blocks): the font file, the stylesheet and one page of text, run through the build's own
 * step (lib/criticalCss.mjs) in a folder that `use` is given and that is deleted afterwards. @param {string} fontFile in node_modules
 * @param {string} css the theme's stylesheet, `/_astro/other.woff2` being the font @param {(root: string, css: string) => Promise<any>} use */
async function withTheme(fontFile, css, use) {
  const root = mkdtempSync(join(tmpdir(), 'mo-font-'));
  try {
    mkdirSync(join(root, '_astro'));
    copyFileSync(join(MODULES, fontFile), join(root, '_astro', 'other.woff2'));
    writeFileSync(join(root, '_astro', 't.css'), css);
    writeFileSync(
      join(root, 'index.html'),
      `<html><head><meta charset="utf-8"><link rel="stylesheet" href="/_astro/t.css"></head><body>${TEXT}</body></html>`,
    );
    await addFontFallbacks(root, ['index.html']);
    return await use(root, readFileSync(join(root, '_astro', 't.css'), 'utf8'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** Built sites with a theme of their own and another font (CSS only): the build gives that font its own faces by its kind (sans-serif, serif) and
 * names them in the theme's family stack, with nothing written by the theme; a font of no kind fails the build; the serif theme's lines stay where
 * they are when its font arrives (lib/fontFallback.mjs). Returns the problems. */
async function themeFontProblems() {
  const problems = [];
  const sheet = (family, generic, weight) =>
    `@font-face{font-family:"${family}";font-weight:${weight};src:url(/_astro/other.woff2)format("woff2")}:root{--mo-ref-typeface-plain:"${family}",${generic}}body{font-family:var(--mo-ref-typeface-plain);margin:0}p{margin:0 0 16px}`;
  await withTheme(
    '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2',
    sheet('Other Sans', 'sans-serif', '100 900'),
    async (_, css) => {
      if (!(
        css.includes('@font-face{font-family:"Other Sans Fallback";src:local("Arial"),local("Liberation Sans")') &&
        /size-adjust:[\d.]+%;ascent-override/.test(css)
      ))
        problems.push("A theme's own sans-serif font gets no Arial fallback face in the build output.");
      if (!css.includes('"Other Sans", "Other Sans Local", "Other Sans Fallback",sans-serif'))
        problems.push("The theme's family stack does not name its own-name face and its fallback face, in that order.");
    },
  );
  await withTheme('@fontsource/lora/files/lora-latin-400-normal.woff2', sheet('Other Serif', 'serif', '400'), async (root, css) => {
    if (!(
      css.includes('@font-face{font-family:"Other Serif Fallback";src:local("Times New Roman"),local("Liberation Serif")') &&
      /size-adjust:[\d.]+%;ascent-override/.test(css)
    ))
      problems.push("A theme's own serif font gets no Times New Roman fallback face with its overrides in the build output.");
    if (!css.includes('"Other Serif", "Other Serif Local", "Other Serif Fallback",serif'))
      problems.push("The serif theme's family stack does not name its faces.");
    const { server, site } = await serveBuilt(root);
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    try {
      for (const screen of [
        { width: 390, height: 844 },
        { width: 1280, height: 800 },
      ]) {
        const row = await measureSwap(browser, site, '/', screen);
        if (row.moved.length)
          problems.push(`The serif theme's lines move when its font arrives at ${screen.width}: ${row.moved.slice(0, 3).join('; ')}`);
      }
    } finally {
      await browser.close();
      server.close();
    }
  });
  const none = await withTheme(
    '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2',
    sheet('No Kind', 'Roboto', '100 900'),
    () => 'built',
  ).catch((e) => e.message);
  if (!/"No Kind" \(\/_astro\/other\.woff2\).*no generic family/.test(none))
    problems.push(`A self-hosted font with no generic family does not fail the build with its message (got: ${none}).`);
  return problems;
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
  // The theme's font has its fallback face and the stack names it, so the swap does not move the page (lib/fontFallback.mjs).
  if (!/@font-face\{font-family:"Roboto Variable Fallback"[^}]*size-adjust/.test(critical))
    throw new Error("The home page's critical CSS has no fallback face.");
  // the font's own name on the device comes first, right after the real face, then the stand-in
  if (!critical.includes('"Roboto Variable", "Roboto Variable Local", "Roboto Variable Fallback"'))
    throw new Error("The theme's family stack does not name the own-name face first and then its fallback face.");
  if (!/@font-face\{font-family:"Roboto Variable Local";src:local\("Roboto[^)]*\)/.test(critical))
    throw new Error("The home page's critical CSS has no own-name face (local()) for the theme's font.");
  const origins = fontOriginProblems(join(dir, 'dist'));
  if (origins.length) throw new Error(origins.join('\n'));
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
