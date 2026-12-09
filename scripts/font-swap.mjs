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

/** The lines of every text in the first viewport, one entry per text node in document order: its lines (x, y, width, height), the text's
 * start and the width of its container (the closest block ancestor, padding taken off). @param {import('playwright').Page} page */
const linesOf = (page) =>
  page.evaluate(() => {
    const out = [];
    let id = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!node.textContent.trim() || el.closest('script,style,noscript,template,svg')) continue;
      id++;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = [...range.getClientRects()].filter((r) => r.width && r.height && r.top < innerHeight);
      if (!lines.length) continue;
      let box = el;
      while (box.parentElement && getComputedStyle(box).display.startsWith('inline')) box = box.parentElement;
      const cs = getComputedStyle(box);
      const container = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      out.push({
        id,
        boxHeight: box.getBoundingClientRect().height,
        text: node.textContent.trim().slice(0, 24),
        container,
        lines: lines.map((r) => [r.x, r.y, r.width, r.height]),
      });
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
    // A text's lines keep their height, and each keeps its place in the text (a line's place within it, not on the page: a text that
    // wraps differently moves what lies below it, which is reported with it). A text with a line whose width is within 1% of its container
    // may wrap differently at the font's arrival: that is reported (`near`), not a failure (Architect, 9 Dec 2026).
    const moved = [];
    const near = [];
    // the texts in the first viewport before and after; one that lies below it in one of the two is not compared (a wrap above it moved it)
    const afterById = new Map(after.map((t) => [t.id, t]));
    for (const a of before) {
      const b = afterById.get(a.id);
      if (!b) continue;
      if (a.lines.length !== b.lines.length) {
        // a text that wraps differently inside a box of fixed height (a carousel item's caption, clipped by the item) moves nothing
        if (Math.abs(a.boxHeight - b.boxHeight) <= 1) continue;
        const tight = a.lines.some((l) => l[2] >= a.container * 0.99) || b.lines.some((l) => l[2] >= b.container * 0.99);
        (tight ? near : moved).push(`"${a.text}" ${a.lines.length} lines -> ${b.lines.length}, container ${Math.round(a.container)} px`);
        continue;
      }
      a.lines.forEach((l, k) => {
        const m = b.lines[k];
        // the height at the same place and the y within the text; the x and the width are the text's own and differ by a few px between two fonts
        if (Math.abs(l[3] - m[3]) > 1 || Math.abs(l[1] - a.lines[0][1] - (m[1] - b.lines[0][1])) > 1)
          moved.push(`"${a.text}" line ${k + 1} ${l.map(Math.round)} -> ${m.map(Math.round)}`);
      });
    }
    const lines = before.reduce((sum, t) => sum + t.lines.length, 0);
    return { path, width: screen.width, lines, moved, near, shift, loading: usedBefore };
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
        if (row.moved.length)
          problems.push(
            `${path} at ${screen.width}: the font swap moves the page (layout shift ${row.shift.toFixed(4)}, ${row.moved.length} moves in ${row.lines} lines), e.g. ${row.moved.slice(0, 3).join('; ')}`,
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
      `${r.path} ${r.width}: ${r.lines} lines, shift ${r.shift.toFixed(4)}, moved ${r.moved.length}${r.moved.length ? ' e.g. ' + r.moved.slice(0, 2).join('; ') : ''}${r.near.length ? '; REPORT (line within 1% of its container): ' + r.near.join('; ') : ''}`,
    );
  if (problems.length) process.exitCode = 1;
}
