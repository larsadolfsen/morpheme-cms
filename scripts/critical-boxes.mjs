// The first paint keeps its boxes: on a page, every element in the first viewport has the same box (within 1 px) with only the
// critical CSS (the full sheet's link blocked) as after the full sheet has applied. A rule the critical CSS lacks changes the size of
// a part of the first screen when the sheet lands, and the page shifts (lib/criticalExtract.mjs). The fonts are loaded in both, so a
// font swap is not counted. An element that is below the fold in part keeps its place and width, not its height.
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

/** The pages and widths measured: the home page, two block pages with scripts and images, and three of the heaviest pages. */
export const BOX_PAGES = ['/', '/blocks/carousel/', '/blocks/image-grid/', '/contact/', '/blocks/tables/', '/blocks/section-colours/'];
export const BOX_WIDTHS = [390, 1280];
const HEIGHT = 800;

/** The boxes of the first viewport, in document order. @param {import('playwright').Page} page */
const boxesOf = (page) =>
  page.evaluate(() => {
    const skip = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'HEAD', 'NOSCRIPT', 'TEMPLATE']);
    const seen = new Map();
    const out = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (skip.has(el.tagName) || el.closest('template, svg, [hidden], dialog:not([open])')) continue;
      const style = getComputedStyle(el);
      if (style.position === 'fixed' || style.visibility === 'hidden') continue;
      const box = el.getBoundingClientRect();
      if ((!box.width && !box.height) || box.top >= innerHeight) continue;
      const name = `${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '').trim().replace(/\s+/g, '.').slice(0, 50)}`;
      const nth = (seen.get(name) ?? 0) + 1;
      seen.set(name, nth);
      out.push({ id: `${name}#${nth}`, x: box.x, y: box.y, w: box.width, h: box.height, cut: box.bottom > innerHeight });
    }
    return out;
  });

/** @param {import('playwright').Browser} browser @param {string} site @param {string} path @param {number} width @param {boolean} full */
async function snapshot(browser, site, path, width, full) {
  const context = await browser.newContext({ viewport: { width, height: HEIGHT } });
  try {
    const page = await context.newPage();
    if (!full) await page.route(/\.css(\?|$)/, (route) => route.abort());
    await page.goto(site + path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    return await boxesOf(page);
  } finally {
    await context.close();
  }
}

/** The elements of the first viewport whose box moves by more than 1 px when the full sheet applies.
 * @param {string} dist a built site @returns {Promise<string[]>} one line per page and width with the first elements that moved */
export async function criticalBoxProblems(dist) {
  const { server, site } = await serveBuilt(dist);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const problems = [];
  try {
    for (const path of BOX_PAGES)
      for (const width of BOX_WIDTHS) {
        const first = await snapshot(browser, site, path, width, false);
        const full = new Map((await snapshot(browser, site, path, width, true)).map((box) => [box.id, box]));
        const moved = first.flatMap((a) => {
          const b = full.get(a.id);
          if (!b) return [`${a.id} is gone`];
          const fields = a.cut || b.cut ? ['x', 'y', 'w'] : ['x', 'y', 'w', 'h'];
          if (!fields.some((f) => Math.abs(a[f] - b[f]) > 1)) return [];
          const r = (box) => `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.w)}x${Math.round(box.h)}`;
          return [`${a.id} ${r(a)} -> ${r(b)}`];
        });
        if (moved.length)
          problems.push(
            `${path} at ${width}: ${moved.length} of ${first.length} elements change their box when the full sheet applies, e.g. ${moved.slice(0, 3).join('; ')}`,
          );
      }
  } finally {
    await browser.close();
    server.close();
  }
  return problems;
}
