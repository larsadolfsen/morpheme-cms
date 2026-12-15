import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

export const BOX_PAGES = [
  '/',
  '/contact/',
  '/blocks/carousel/',
  '/blocks/image-grid/',
  '/blocks/testimonials/',
  '/blocks/tables/',
  '/blocks/section-colours/',
];
export const BOX_SCREENS = [
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
];
export const STYLE_PROPERTIES = [
  'display',
  'position',
  'overflow-x',
  'overflow-y',
  'object-fit',
  'opacity',
  'visibility',
  'transform',
  'color',
  'background-color',
  'background-image',
  ...['top', 'right', 'bottom', 'left'].flatMap((side) => [`border-${side}-width`, `border-${side}-style`, `border-${side}-color`]),
  ...['top-left', 'top-right', 'bottom-right', 'bottom-left'].map((corner) => `border-${corner}-radius`),
  'font-family',
  'font-size',
  'font-weight',
  'mask-image',
];
export const BOX_SCHEMES = ['light', 'dark'];
export const SCRIPTED = /** @type {{ selector: string, property: string, reason: string }[]} */ ([]);

/** The elements of the page in document order with their box and computed style. `where` is the element's place in the document, the
 * same in both runs: the page's markup does not change. @param {import('playwright').Page} page @param {string[]} properties */
const elementsOf = (page, properties) =>
  page.evaluate((properties) => {
    const skip = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'HEAD', 'NOSCRIPT', 'TEMPLATE']);
    const out = [];
    let at = 0;
    for (const el of document.body.querySelectorAll('*')) {
      const where = at++;
      if (skip.has(el.tagName) || el.closest('template, svg, dialog:not([open])')) continue;
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      const shown = style.display !== 'none' && (box.width || box.height) && box.top < innerHeight;
      const name = `${el.tagName.toLowerCase()}.${(el.getAttribute('class') || '').trim().replace(/\s+/g, '.').slice(0, 60)}`;
      out.push({
        where,
        name,
        shown,
        x: box.x,
        y: box.y,
        w: box.width,
        h: box.height,
        cut: box.bottom > innerHeight,
        style: Object.fromEntries(properties.map((p) => [p, style.getPropertyValue(p)])),
      });
    }
    return out;
  }, properties);

/** @param {import('playwright').Browser} browser @param {string} site @param {string} path @param {{ width: number, height: number }} screen @param {'light'|'dark'} scheme @param {boolean} full */
async function snapshot(browser, site, path, screen, scheme, full) {
  const context = await browser.newContext({ viewport: screen, colorScheme: scheme });
  try {
    const page = await context.newPage();
    if (!full) await page.route(/\.css(\?|$)/, (route) => route.abort());
    await page.goto(site + path, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(600);
    return await elementsOf(page, STYLE_PROPERTIES);
  } finally {
    await context.close();
  }
}

/** What differs for the elements of the first viewport between the first paint (the critical CSS) and the full sheet.
 * @param {Awaited<ReturnType<typeof elementsOf>>} first @param {Awaited<ReturnType<typeof elementsOf>>} full @returns {string[]} one line per element */
export function compareSnapshots(first, full) {
  const later = new Map(full.map((el) => [el.where, el]));
  const r = (box) => `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.w)}x${Math.round(box.h)}`;
  return first.flatMap((a) => {
    const b = later.get(a.where);
    if (!b || !(a.shown || b.shown)) return [];
    const lines = [];
    const cut = a.cut || b.cut;
    if (a.shown && b.shown && ['x', 'y', 'w', ...(cut ? [] : ['h'])].some((f) => Math.abs(a[f] - b[f]) > 1))
      lines.push(`${a.name} box ${r(a)} -> ${r(b)}`);
    for (const property of STYLE_PROPERTIES) {
      if (a.style[property] === b.style[property]) continue;
      if (SCRIPTED.some((s) => s.property === property && a.name.includes(s.selector))) continue;
      lines.push(`${a.name} ${property} ${a.style[property]} -> ${b.style[property]}`);
    }
    return lines;
  });
}

/** The elements of the first viewport whose box or look changes when the full sheet applies.
 * @param {string} dist a built site @returns {Promise<string[]>} one line per page and width with the first elements that changed */
export async function criticalBoxProblems(dist) {
  const { server, site } = await serveBuilt(dist);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const problems = [];
  try {
    for (const path of BOX_PAGES)
      for (const screen of BOX_SCREENS)
        for (const scheme of BOX_SCHEMES) {
          const first = await snapshot(browser, site, path, screen, scheme, false);
          const full = await snapshot(browser, site, path, screen, scheme, true);
          const moved = compareSnapshots(first, full);
          if (moved.length)
            problems.push(
              `${path} at ${screen.width} (${scheme}): ${moved.length} differences between the critical CSS alone and the full sheet, e.g. ${moved.slice(0, 4).join('; ')}`,
            );
        }
  } finally {
    await browser.close();
    server.close();
  }
  return problems;
}
