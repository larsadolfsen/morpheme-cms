// The method behind the font fallback (lib/fontFallback.mjs), tested on built sites with a theme of their own: one sans-serif font, one with
// other letter spacing and one serif font, each at weights 400, 500 and 700. With the web font held back the page is drawn in the fallback
// font; when it arrives the small letters must be as tall (±1 px) at 390 and at 1280, and the page's layout shift at arrival is reported
// against the same page built without `font-size-adjust` (the base). Two builds must stop: a font the build cannot read, and a font with no fallback
// token after it. Run by `check:demo`; `node scripts/font-method.mjs` prints the numbers.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { addFontFallbacks } from '../lib/criticalCss.mjs';
import { serveBuilt } from './built-site.mjs';
import { measureSwap } from './font-swap.mjs';

const MODULES = fileURLToPath(new URL('../node_modules/', import.meta.url));
const ROBOTO = '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2';
const lora = (weight) => `@fontsource/lora/files/lora-latin-${weight}-normal.woff2`;
const SCREENS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];
const WEIGHTS = [400, 500, 700];
const TEXT = Array.from(
  { length: 12 },
  (_, i) =>
    `<p>Paragraph ${i + 1}. The quick brown fox jumps over the lazy dog, and then a few more words are written so that the text runs over several lines on a phone and on a computer, in whatever font the theme chose.</p>`,
).join('');

/** The test themes: a family, the fallback token after it, the faces (weight and file) and the letter spacing of the page. */
export const TEST_THEMES = [
  { name: 'Test Sans', token: 'sans-serif', spacing: '0', faces: [{ weight: '100 900', file: ROBOTO }] },
  { name: 'Test Tracked', token: 'sans-serif', spacing: '0.06em', faces: [{ weight: '100 900', file: ROBOTO }] },
  {
    name: 'Test Serif',
    token: 'serif',
    spacing: '0.02em',
    faces: WEIGHTS.map((weight) => ({ weight: String(weight), file: lora(weight) })),
  },
];

/** The stylesheet of a test theme: its font, the typeface tokens of tokens/base/ref.css (`stack` is what follows the font) and the probe. @param {typeof TEST_THEMES[0]} theme */
function sheet(theme, stack = `var(--mo-ref-typeface-fallback-${theme.token})`) {
  const faces = theme.faces
    .map(
      (f, i) =>
        `@font-face{font-family:"${theme.name}";font-weight:${f.weight};font-display:swap;src:url(/_astro/f${i}.woff2)format("woff2")}`,
    )
    .join('');
  return (
    `${faces}:root{--mo-ref-typeface-fallback-sans-serif:Arial,sans-serif;--mo-ref-typeface-fallback-serif:'Times New Roman',serif;` +
    `--mo-ref-typeface-plain:"${theme.name}", ${stack};--mo-ref-typeface-brand:"${theme.name}", ${stack}}` +
    `body{font-family:var(--mo-ref-typeface-plain);letter-spacing:${theme.spacing};margin:0;padding:0 16px}p{margin:0 0 16px}` +
    `.probe{font-size:20px;line-height:60px;height:60px;color:#000;background:#fff}@media(min-width:800px){.probe{font-size:40px;line-height:100px;height:100px}}`
  );
}

/** A built site with a test theme, through the build's own step (lib/criticalCss.mjs), in a folder `use` is given and that is deleted afterwards.
 * `adjust: false` leaves the step out: the base without `font-size-adjust`. @param {typeof TEST_THEMES[0]} theme @param {{ adjust?: boolean, css?: string }} [options] */
export async function withTheme(theme, use, { adjust = true, css = sheet(theme) } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'mo-font-'));
  try {
    mkdirSync(join(root, '_astro'));
    theme.faces.forEach((f, i) => copyFileSync(join(MODULES, f.file), join(root, '_astro', `f${i}.woff2`)));
    writeFileSync(join(root, '_astro', 't.css'), css);
    const probes = WEIGHTS.map((w) => `<div class="probe" style="font-weight:${w}">xxxxxxxx</div>`).join('');
    writeFileSync(
      join(root, 'index.html'),
      `<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/_astro/t.css"></head><body>${probes}${TEXT}</body></html>`,
    );
    if (adjust) await addFontFallbacks(root, ['index.html']);
    return await use(root, readFileSync(join(root, '_astro', 't.css'), 'utf8'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** The height of the dark ink in a PNG, in px. @param {import('playwright').Page} page @param {Buffer} png */
const inkHeight = (page, png) =>
  page.evaluate(async (b64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0);
    const { data, width, height } = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
    let top = height;
    let bottom = -1;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) if (data[(y * width + x) * 4] < 128) ((top = Math.min(top, y)), (bottom = Math.max(bottom, y)));
    return bottom < 0 ? 0 : bottom - top + 1;
  }, png.toString('base64'));

/** The height of the small letters (the ink of a line of `x`) of each probe in the fallback font and in the web font, at one screen.
 * @param {import('playwright').Browser} browser @param {string} site @param {{ width: number, height: number }} screen */
export async function xHeights(browser, site, screen) {
  const context = await browser.newContext({ viewport: screen });
  try {
    const page = await context.newPage();
    let release;
    const gate = new Promise((done) => (release = done));
    await page.route(/\.woff2?(\?|$)/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.goto(site + '/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    // a screenshot by the DevTools protocol does not wait for the held font, as Playwright's own does
    const cdp = await context.newCDPSession(page);
    const shot = async (probe) => {
      const box = await probe.boundingBox();
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...box, scale: 1 } });
      return Buffer.from(data, 'base64');
    };
    const probes = await page.locator('.probe').all();
    const fallback = [];
    for (const probe of probes) fallback.push(await inkHeight(page, await shot(probe)));
    release();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => ![...document.fonts].some((f) => f.status === 'loading'));
    await page.waitForTimeout(600);
    const web = [];
    for (const probe of probes) web.push(await inkHeight(page, await shot(probe)));
    return { fallback, web };
  } finally {
    await context.close();
  }
}

/** The median of the layout shift at the web font's arrival over `runs` runs. */
async function medianShift(browser, site, screen, runs) {
  const shifts = [];
  for (let i = 0; i < runs; i++) shifts.push((await measureSwap(browser, site, '/', screen)).shift);
  return shifts.sort((a, b) => a - b)[Math.floor(runs / 2)];
}

/** Runs the method on every test theme and the two builds that must stop. @param {{ runs?: number, log?: (line: string) => void }} [options]
 * @returns {Promise<string[]>} the problems */
export async function fontMethodProblems({ runs = 5, log = () => {} } = {}) {
  const problems = [];
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    for (const theme of TEST_THEMES)
      for (const screen of SCREENS) {
        const measure = (adjust) =>
          withTheme(
            theme,
            async (root) => {
              const { server, site } = await serveBuilt(root);
              try {
                return { heights: await xHeights(browser, site, screen), shift: await medianShift(browser, site, screen, runs) };
              } finally {
                server.close();
              }
            },
            { adjust },
          );
        const head = await measure(true);
        const base = await measure(false);
        const gaps = head.heights.fallback.map((h, i) => h - head.heights.web[i]);
        WEIGHTS.forEach((w, i) => {
          if (Math.abs(gaps[i]) > 1)
            problems.push(
              `${theme.name} at ${screen.width}, weight ${w}: the small letters are ${head.heights.fallback[i]} px in the fallback and ${head.heights.web[i]} px in the font.`,
            );
        });
        const baseGaps = base.heights.fallback.map((h, i) => h - base.heights.web[i]);
        log(
          `${theme.name} (${theme.spacing} spacing) at ${screen.width}: small letters fallback minus font ${gaps.join('/')} px (base ${baseGaps.join('/')}), CLS at arrival median of ${runs}: ${head.shift.toFixed(4)} (base ${base.shift.toFixed(4)})`,
        );
      }
  } finally {
    await browser.close();
  }
  // the two builds that stop
  const unreadable = await withTheme(TEST_THEMES[0], () => 'built', {
    css: sheet(TEST_THEMES[0]).replace('/_astro/f0.woff2', '/_astro/missing.woff2'),
  }).catch((e) => e.message);
  if (!/"Test Sans" \(\/_astro\/missing\.woff2\)/.test(unreadable))
    problems.push(`A self-hosted font the build cannot read does not stop it with the font and the file (got: ${unreadable}).`);
  const noToken = await withTheme(TEST_THEMES[0], () => 'built', { css: sheet(TEST_THEMES[0], 'sans-serif') }).catch((e) => e.message);
  if (!/"Test Sans" \(\/_astro\/f0\.woff2\).*not followed by a fallback token/.test(noToken))
    problems.push(
      `A self-hosted font with no fallback token after it does not stop the build with the font and the file (got: ${noToken}).`,
    );
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = await fontMethodProblems({ runs: Number(process.argv[2]) || 5, log: console.log });
  for (const p of problems) console.error(p);
  if (problems.length) process.exitCode = 1;
}
