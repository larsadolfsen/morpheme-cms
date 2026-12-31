import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

const DIST = resolve(process.cwd(), process.argv[2] ?? 'dist');
if (!existsSync(DIST)) {
  console.log('No built site: skipped.');
  process.exit(0);
}
const KINDS = ['kind-dialog', 'kind-sheet'];
const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function checkCopy(page, label, inside) {
  const button = page.locator(`${inside} button[data-copy-text="WINTER10"]`);
  const says = async (text) => {
    const box = page.locator('.mo-snackbar', { hasText: text });
    const shown = await box.waitFor({ timeout: 3000 }).then(
      () => box.evaluate((el) => !!el.closest(':popover-open')),
      () => false,
    );
    if (!shown) problems.push(`${label}: no message on top that says "${text}"`);
  };
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await button.click();
  await says('Copied');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  if (text !== 'WINTER10') problems.push(`${label}: the button copied "${text}", not WINTER10`);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await button.click();
  await says('Couldn’t copy the text');
}

for (const [width, height] of [
  [375, 800],
  [1280, 900],
]) {
  for (const id of KINDS) {
    const label = `${width}px ${id}`;
    const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
    await page.goto(`${site}/`);
    await page.waitForTimeout(300);
    await page.evaluate((slug) => {
      const a = document.createElement('a');
      a.href = '#';
      a.id = 'open-kind';
      a.dataset.open = `promotion:${slug}`;
      a.textContent = 'Open';
      a.style.cssText = 'position:fixed;top:0;left:0;z-index:99999;padding:8px;background:#fff';
      document.body.append(a);
    }, id);
    await page.click('#open-kind');
    const opened = await page
      .waitForFunction((slug) => document.querySelector(`dialog[data-popup="${slug}"]`)?.open, id, { timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (!opened) {
      problems.push(`${label}: the promotion did not open from its button`);
      await page.close();
      continue;
    }
    await page.waitForTimeout(500);
    const r = await page.evaluate((slug) => {
      const dialog = document.querySelector(`dialog[data-popup="${slug}"]`);
      const scope = dialog.querySelector(`[data-mo-app="${slug}"]`);
      const box = scope?.querySelector('.kind-box');
      const note = scope?.querySelector('.kind-note');
      const underline = (el) => (el ? getComputedStyle(el).textDecorationLine : 'none');
      const outside = [...dialog.querySelectorAll('p')].filter((p) => !scope?.contains(p));
      const pagePs = [...document.querySelectorAll('main p, body > p')].filter((p) => !dialog.contains(p)).slice(0, 20);
      return {
        scoped: !!scope,
        sheet: dialog.dataset.surface === 'bottom-sheet',
        hasBox: !!box,
        fill: box ? getComputedStyle(box).backgroundColor : '',
        noteWeight: note ? Number(getComputedStyle(note).fontWeight) : 0,
        noteUnderline: underline(note),
        leaks: outside.map(underline).filter((u) => u !== 'none').length + pagePs.map(underline).filter((u) => u !== 'none').length,
        checked: outside.length + pagePs.length,
        visible: !!scope && scope.getBoundingClientRect().width > 0,
      };
    }, id);
    if (!r.scoped) problems.push(`${label}: the part is not inside data-mo-app="${id}"`);
    if (r.sheet !== (id === 'kind-sheet')) problems.push(`${label}: opened as the wrong surface (sheet: ${r.sheet})`);
    if (!r.hasBox) problems.push(`${label}: the app's box (.kind-box) is missing`);
    else if (r.fill === 'rgba(0, 0, 0, 0)')
      problems.push(`${label}: the app's scoped CSS is not applied to its box (background ${r.fill})`);
    if (r.noteWeight < 500) problems.push(`${label}: the app's scoped CSS is not applied to its note (font-weight ${r.noteWeight})`);
    if (r.noteUnderline === 'none')
      problems.push(`${label}: the app's own paragraph has no underline, so its p rule did not apply in its scope`);
    if (r.leaks) problems.push(`${label}: the app's p rule reaches ${r.leaks} paragraph(s) outside its scope (of ${r.checked})`);
    if (!r.visible) problems.push(`${label}: the part takes no space`);
    if (id === 'kind-dialog') await checkCopy(page, label, `dialog[data-popup="${id}"]`);
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  await page.goto(`${site}/blocks/buttons/`);
  await checkCopy(page, `${width}px a page`, 'main');
  await page.close();
}

await browser.close();
server.close();
if (problems.length) {
  console.error(`check:app-kinds failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log('check:app-kinds: both kinds sit in their app scope on a phone and a computer; their scoped CSS applies and does not leak.');
