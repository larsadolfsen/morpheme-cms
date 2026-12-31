import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

const DIST = resolve(process.cwd(), process.argv[2] ?? 'dist');

function findPage(dir, holds) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name === '_astro' || name === 'editor') continue;
      const found = findPage(path, holds);
      if (found) return found;
    } else if (name === 'index.html' && holds.test(readFileSync(path, 'utf8'))) return path;
  }
}
const addressOf = (holds) => {
  const file = existsSync(DIST) ? findPage(DIST, holds) : undefined;
  return file && `/${relative(DIST, file).replace(/index\.html$/, '')}`;
};
const address = addressOf(/<dialog[^>]*data-promotion="scroll"/);
const barAddress = addressOf(/<div id="[^"]+" class="mo-action-bar"/);
if (!address && !barAddress) {
  console.log('The site has no pop-up that opens on scroll and no action bar: skipped.');
  process.exit(0);
}

const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

const windows = [
  [375, 800],
  [1280, 900],
];
for (const [width, height] of address ? windows : []) {
  const label = `${width}px ${address}`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  await page.goto(`${site}${address}`);
  await page.waitForTimeout(500);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const opened = await page
    .waitForFunction(() => document.querySelector('dialog[data-promotion="scroll"]')?.open, null, { timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  if (!opened) problems.push(`${label}: the pop-up did not open on scroll`);
  else {
    await page.waitForTimeout(400);
    const state = await page.evaluate(() => {
      const dialog = document.querySelector('dialog[data-promotion="scroll"]');
      const active = document.activeElement;
      return {
        onClose: !!active?.matches?.('button[command="close"]') && dialog.contains(active),
        onDialog: active === dialog,
        where: active && active !== document.body ? active.outerHTML.slice(0, 80) : 'body',
      };
    });
    if (!state.onClose)
      problems.push(
        `${label}: the pop-up does not open with the focus on its Close button (${state.onDialog ? 'the dialog has it' : state.where} does)`,
      );
  }
  await page.close();
}
for (const [width, height] of barAddress ? windows : []) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  await page.goto(`${site}${barAddress}`);
  await page.waitForTimeout(500);
  const barTop = () =>
    page.evaluate(() => Math.round(document.querySelector('div.mo-action-bar').getBoundingClientRect().top - innerHeight));
  await page.mouse.move(width / 2, 200);
  for (const [move, by, seen] of [
    ['opens', 0, true],
    ['scrolls down', 400, false],
    ['scrolls up', -200, true],
  ]) {
    await page.mouse.wheel(0, by);
    await page.waitForTimeout(1000);
    if ((await barTop()) < 0 !== seen)
      problems.push(`${width}px ${barAddress}: the action bar is ${seen ? 'out of' : 'in'} sight when the page ${move}`);
  }
  await page.close();
}

await browser.close();
server.close();
if (problems.length) {
  console.error(`${problems.length} problem(s):\n${problems.join('\n')}`);
  process.exit(1);
}
console.log('The pop-up opens with the focus on its Close button, and the action bar leaves on scroll down and returns on scroll up.');
