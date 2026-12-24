import { readFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { builtFile } from '../lib/criticalBuild.mjs';
import { listOf, scriptsOf, scriptStates } from '../lib/criticalExtract.mjs';
import { serveBuilt } from './built-site.mjs';
import { criticalInlineProblems, htmlFiles } from './critical-inline.mjs';

const AT_ONCE = 4;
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

const STYLE_SELECTORS = () => {
  const found = [];
  const walk = (rules) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule) found.push(rule.selectorText);
      else if (rule.cssRules) walk(rule.cssRules);
    }
  };
  walk(document.querySelector('style[data-critical]').sheet.cssRules);
  return found;
};

const UNSHOWN = 'last-child|last-of-type|only-child|only-of-type|popover-open|modal|open|placeholder-shown|visited|target';

/** The selectors of the page's inline CSS that apply to nothing on it, asked of the browser about the page as it is sent (no script
 * ran). A selector that names a class or attribute a script sets passes, and pseudo-elements and the states markup cannot show are not asked.
 * @param {import('playwright').Page} page @param {{ classes: string[], attributes: string[] }} set what the page's scripts set */
async function unusedOn(page, { classes, attributes }) {
  const scripted = [...classes.map((c) => `\\.${c}(?![\\w-])`), ...attributes.map((a) => `\\[${a}[\\]=~|^$*]`)];
  const bySomeScript = scripted.length ? new RegExp(scripted.join('|')) : /(?!)/;
  const unasked = new RegExp(
    [
      `:not\\(:(${UNSHOWN})\\)`,
      '::[\\w-]+(\\((?:[^()]|\\([^()]*\\))*\\))?',
      `:(${UNSHOWN}|before|after|first-line|first-letter|host|-moz-[\\w-]+)(?![\\w-])`,
      ':(dir|active-view-transition-type|nth-last-child|nth-last-of-type)\\([^)]*\\)',
      ...(attributes.includes('checked') ? [':checked(?![\\w-])'] : []),
      ...(attributes.includes('disabled') ? [':(disabled|enabled)(?![\\w-])'] : []),
    ].join('|'),
    'g',
  );
  const asked = (await page.evaluate(STYLE_SELECTORS))
    .flatMap(listOf)
    .filter((selector) => !bySomeScript.test(selector) && !/^(:root|html)(\[data-|:not\()/.test(selector))
    .map((selector) => ({
      selector,
      query: selector.replace(unasked, (...found) => (/(^|[\s>+~(,])$/.test(selector.slice(0, found.at(-2))) ? '*' : '')),
    }));
  return page.evaluate((asked) => asked.filter(({ query }) => !document.querySelector(query)).map(({ selector }) => selector), asked);
}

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

/** @param {import('playwright').Browser} browser @param {string} address @param {{ classes: string[], attributes: string[] }} set */
async function unusedSelectors(browser, address, set) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(address, { waitUntil: 'load' });
    return await unusedOn(page, set);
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

/** What is wrong with the critical CSS of every page of a built site, in a browser: an element of the first viewport whose box or
 * look changes when the full sheet applies (CSS is missing), and a selector that applies to nothing on its page (CSS too much).
 * @param {string} dist a built site @returns {Promise<string[]>} one line per page and problem */
export async function criticalBoxProblems(dist) {
  const files = new Map();
  const pages = [];
  for (const file of htmlFiles(dist)) {
    const html = readFileSync(file, 'utf8');
    if (!html.includes('<style data-critical>')) continue;
    const scripts = await scriptsOf(html, (path) => builtFile(dist, path), files);
    const { classes, attributes } = scriptStates(scripts);
    const path = `/${relative(dist, file).split(sep).join('/')}`.replace(/index\.html$/, '');
    pages.push({ path, set: { classes: [...classes], attributes: [...attributes] } });
  }
  const { server, site } = await serveBuilt(dist);
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const problems = [];
  const jobs = pages.flatMap(({ path, set }) => [
    async () => {
      const unused = await unusedSelectors(browser, site + path, set);
      if (unused.length)
        problems.push(
          `${path}: ${unused.length} selectors of the critical CSS apply to nothing on the page, e.g. ${unused.slice(0, 4).join(' | ')}`,
        );
    },
    ...BOX_SCREENS.flatMap((screen) =>
      BOX_SCHEMES.map((scheme) => async () => {
        const first = await snapshot(browser, site, path, screen, scheme, false);
        const full = await snapshot(browser, site, path, screen, scheme, true);
        const moved = compareSnapshots(first, full);
        if (moved.length)
          problems.push(
            `${path} at ${screen.width} (${scheme}): ${moved.length} differences between the critical CSS alone and the full sheet, e.g. ${moved.slice(0, 4).join('; ')}`,
          );
      }),
    ),
  ]);
  try {
    let next = 0;
    const work = async () => {
      for (let job; (job = jobs[next++]);) await job();
    };
    await Promise.all(Array.from({ length: AT_ONCE }, work));
  } finally {
    await browser.close();
    server.close();
  }
  return problems.sort();
}

/** What is wrong with the critical CSS of a built site: the pages without it, else what the browser finds. @param {string} dist */
export async function criticalProblems(dist) {
  const notInline = criticalInlineProblems(dist);
  return notInline.length ? notInline : criticalBoxProblems(dist);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = resolve(process.argv[2] ?? 'dist');
  const problems = await criticalProblems(dist);
  if (problems.length) throw new Error(problems.join('\n'));
  console.log(`The critical CSS of the pages in ${dist} holds.`);
}
