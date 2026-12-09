// The font swap does not move the page: with the web font held back, the first paint is drawn in the fallback face the build made
// (lib/fontFallback.mjs); when the font arrives no line of the first viewport moves by more than 1 px and the page reports no layout shift.
// The font file is delayed by a route, not blocked: it arrives after the page has painted, as on a slow link.
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

/** The pages measured: the home page, the carousel, the section colours (the largest first screen) and two text-heavy pages of the demo. */
export const SWAP_PAGES = ['/', '/blocks/carousel/', '/blocks/section-colours/', '/edit-your-website-from-your-phone/', '/blocks/lists/'];
export const SWAP_SCREENS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];

/** The line boxes of every text in the first viewport: one rectangle per line, in document order. @param {import('playwright').Page} page */
const linesOf = (page) =>
  page.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.textContent.trim() || el.closest('script,style,noscript,template,svg')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects())
        if (r.width && r.height && r.top < innerHeight) out.push([r.x, r.y, r.width, r.height, node.textContent.trim().slice(0, 24)]);
    }
    return out;
  });

/** @param {import('playwright').Browser} browser @param {string} site @param {string} path @param {{ width: number, height: number }} screen */
export async function measureSwap(browser, site, path, screen) {
  const context = await browser.newContext({ viewport: screen });
  try {
    const page = await context.newPage();
    let release;
    const gate = new Promise((done) => (release = done));
    await page.route(/\.woff2?(\?|$)/, async (route) => {
      await gate;
      await route.continue();
    });
    await page.addInitScript(() => {
      window.__shift = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__shift += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(site + path, { waitUntil: 'domcontentloaded' });
    // the full sheet has applied and the page has painted in the fallback face
    await page.waitForFunction(() => !document.querySelector('link[data-mo-css][media=print]'));
    await page.waitForTimeout(800);
    const before = await linesOf(page);
    const usedBefore = await page.evaluate(() => document.fonts.size && [...document.fonts].filter((f) => f.status === 'loading').length);
    const shiftBefore = await page.evaluate(() => window.__shift);
    release();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => ![...document.fonts].some((f) => f.status === 'loading'));
    await page.waitForTimeout(800);
    const after = await linesOf(page);
    const shift = (await page.evaluate(() => window.__shift)) - shiftBefore;
    const lines = [];
    if (before.length !== after.length) lines.push(`${before.length} lines before, ${after.length} after`);
    else
      before.forEach((a, i) => {
        const b = after[i];
        // a line's place and height; its width is the text's own and differs by a few px between two fonts (a different wrap is a different line count)
        if ([1, 3].some((k) => Math.abs(a[k] - b[k]) > 1))
          lines.push(`"${a[4]}" ${a.slice(0, 4).map(Math.round)} -> ${b.slice(0, 4).map(Math.round)}`);
      });
    return { path, width: screen.width, lines: before.length, moved: lines, shift, loading: usedBefore };
  } finally {
    await context.close();
  }
}

/** @param {string} dist a built site @returns {Promise<{ problems: string[], rows: object[] }>} */
export async function fontSwapProblems(dist) {
  const { server, site } = await serveBuilt(dist);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const problems = [];
  const rows = [];
  try {
    for (const path of SWAP_PAGES)
      for (const screen of SWAP_SCREENS) {
        const row = await measureSwap(browser, site, path, screen);
        rows.push(row);
        if (row.moved.length || row.shift > 0)
          problems.push(
            `${path} at ${screen.width}: the font swap moves the page (layout shift ${row.shift.toFixed(4)}, ${row.moved.length} of ${row.lines} lines), e.g. ${row.moved.slice(0, 3).join('; ')}`,
          );
      }
  } finally {
    await browser.close();
    server.close();
  }
  return { problems, rows };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { problems, rows } = await fontSwapProblems(process.argv[2]);
  for (const r of rows)
    console.log(
      `${r.path} ${r.width}: ${r.lines} lines, shift ${r.shift.toFixed(4)}, moved ${r.moved.length}${r.moved.length ? ' e.g. ' + r.moved.slice(0, 2).join('; ') : ''}`,
    );
  if (problems.length) process.exitCode = 1;
}
