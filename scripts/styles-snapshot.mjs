import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { openEditor } from './built-site.mjs';
import { browser, problems, server, site } from './screens/support/context.mjs';
import { PROPERTIES, SKIP_TAGS, capture, settle, settled, stubOutside } from './compare-styles.mjs';

const OUT = process.env.STYLES_OUT || join(process.cwd(), '.morpheme/styles-snapshots', new Date().toISOString().replace(/[:.]/g, '-'));
mkdirSync(OUT, { recursive: true });
const ONLY = process.env.STYLES_ONLY?.split(',') ?? null;

const VIEWPORTS = [
  [375, 800],
  [1280, 900],
];
const SCHEMES = ['light', 'dark'];
const DENSITIES = [-1, 0];
const STARTS = [
  '',
  'settings',
  'developer/parts',
  'style/color',
  'global/header',
  'global/side-column',
  'licenses',
  'appearance/themes',
  'seo',
  'settings/appstore',
  'installed/connectors',
  'installed/plugins',
  'apps',
];
const file = (width, scheme, density, hash) => `${width}-${scheme}-d${density}--${hash.replace(/[^\w-]+/g, '_') || 'start'}.json.gz`;

async function discover() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`snapshot discovery: ${e.message}`));
  await openEditor(page, site);
  const seen = new Set(STARTS);
  let next = STARTS;
  for (let depth = 0; depth <= 2 && next.length; depth++) {
    const found = [];
    for (const hash of next) {
      await page.evaluate((h) => (location.hash = h), hash);
      await page.waitForTimeout(150);
      const links = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)));
      for (const link of links) if (!seen.has(link)) (found.push(link), seen.add(link));
    }
    next = found;
  }
  await page.close();
  return [...seen];
}

const screens = (await discover()).filter((h) => !ONLY || ONLY.includes(h));
let written = 0;
const freshPage = async (width, height) => {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', reducedMotion: 'reduce' });
  page.on('pageerror', (e) => problems.push(`${width}px snapshot: ${e.message}`));
  await stubOutside(page, site);
  await openEditor(page, site);
  await settle(page);
  return page;
};
async function snapshotScreen(page, width, hash) {
  await page.evaluate((h) => (location.hash = h), hash);
  await page.waitForTimeout(300);
  await page.evaluate(() => document.fonts.ready);
  await settled(page);
  for (const scheme of SCHEMES) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    for (const density of DENSITIES) {
      await page.evaluate((d) => (document.documentElement.dataset.density = String(d)), density);
      await settled(page);
      const elements = await page.evaluate(capture, { properties: PROPERTIES, skip: SKIP_TAGS });
      writeFileSync(
        join(OUT, file(width, scheme, density, hash)),
        gzipSync(JSON.stringify({ width, scheme, density, screen: hash, elements })),
      );
      written++;
    }
  }
}
for (const [width, height] of VIEWPORTS) {
  let page = await freshPage(width, height);
  for (const hash of screens) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        let timer;
        await Promise.race([
          snapshotScreen(page, width, hash),
          new Promise((_, reject) => (timer = setTimeout(() => reject(new Error('the screen did not finish in 60 s')), 60000))),
        ]).finally(() => clearTimeout(timer));
        break;
      } catch (error) {
        await page.close().catch(() => {});
        page = await freshPage(width, height);
        if (attempt === 2) problems.push(`${width}px #${hash}: ${error.message.split('\n')[0]}`);
      }
    }
  }
  await page.close();
}
await browser?.close();
server.close();
console.log(`${written} snapshots of ${screens.length} screens in ${OUT}`);
if (problems.length) {
  console.error(`${problems.length} errors:\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
