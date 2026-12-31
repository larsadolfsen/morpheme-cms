import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { openEditor, serveBuilt } from './built-site.mjs';

const DIST = resolve(process.cwd(), process.argv[2] ?? 'dist');
if (!existsSync(join(DIST, 'editor/index.html'))) {
  console.error(`There is no built site in ${DIST}. Run npm run build first.`);
  process.exit(1);
}
const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const near = (a, b) => Math.abs(a - b) <= 2;

for (const width of [390, 1280]) {
  const page = await (await browser.newContext({ viewport: { width, height: 500 }, locale: 'en-US' })).newPage();
  await openEditor(page, site);
  await page.goto(`${site}/editor/`);
  await page.waitForSelector('.mo-editor-start-cards', { timeout: 30_000 });
  await page.waitForTimeout(1500);
  const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (room < 200) {
    problems.push(`${width}px editor: the start screen is not tall enough to scroll in this check`);
    await page.close();
    continue;
  }
  const kept = Math.min(room, 400);
  await page.evaluate((y) => scrollTo(0, y), kept);
  await page.waitForTimeout(200);
  await page.evaluate(() => (location.hash = '#settings'));
  await page.waitForTimeout(1200);
  const there = await page.evaluate(() => scrollY);
  if (there !== 0) problems.push(`${width}px editor: a new screen opens at ${there}px, not at the top`);
  await page.route('**/api/cms', async (route) => {
    await new Promise((done) => setTimeout(done, 600));
    await route.fallback();
  });
  await page.goBack();
  await page.waitForTimeout(2000);
  const back = await page.evaluate(() => scrollY);
  if (!near(back, kept)) problems.push(`${width}px editor: back returns to ${back}px, not to ${kept}px`);
  await page.close();
}

{
  const page = await (await browser.newContext({ viewport: { width: 390, height: 500 }, locale: 'en-US' })).newPage();
  await page.goto(`${site}/`);
  await page.waitForTimeout(500);
  const room = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const kept = Math.min(room, 600);
  await page.evaluate((y) => scrollTo(0, y), kept);
  await page.waitForTimeout(200);
  const href = await page.evaluate(() => {
    const a = [...document.querySelectorAll('a[href^="/"]')].find(
      (x) =>
        !x.href.includes('/editor') &&
        new URL(x.href).pathname !== '/' &&
        x.getBoundingClientRect().top < innerHeight &&
        x.getBoundingClientRect().bottom > 0,
    );
    return a?.getAttribute('href') ?? null;
  });
  if (!href) problems.push('site: no link on screen to follow');
  else {
    await page.goto(`${site}${href}`);
    await page.waitForTimeout(500);
    await page.goBack();
    await page.waitForTimeout(1000);
    const back = await page.evaluate(() => scrollY);
    if (!near(back, kept)) problems.push(`site: back returns to ${back}px, not to ${kept}px`);
  }
  await page.close();
}

await browser.close();
server.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('Back returns to where the page was left.');
