import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { serveBuilt } from './built-site.mjs';

const DIST = resolve(process.cwd(), process.argv[2] ?? 'dist');
if (!existsSync(DIST)) {
  console.log('No built site: skipped.');
  process.exit(0);
}
const PAGE = '/blocks/promotions/';
const APP = { id: 'pn7vt', app: 'event-notes' };
const SHEET = 'ps6dk';
const NOTIFICATION = 'pn2bf';
const COPY = { id: 'pw8rt', text: '1 Harbor Street' };
const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function checkCopy(page, label, inside, copied) {
  const button = page.locator(`${inside} button[data-copy-text="${copied}"]`);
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
  if (text !== copied) problems.push(`${label}: the button copied "${text}", not ${copied}`);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await button.click();
  await says('Couldn’t copy the text');
}

async function openByButton(page, label, id) {
  await page.goto(`${site}${PAGE}`);
  await page.locator(`main button[commandfor="${id}"]`).click();
  const opened = await page
    .locator(`dialog#${id}[open]`)
    .waitFor({ timeout: 5000 })
    .then(
      () => true,
      () => false,
    );
  if (!opened) problems.push(`${label}: the promotion did not open from its button`);
  return opened;
}

async function checkNotification(page, label) {
  const shown = () => page.locator(`#${NOTIFICATION}`).isVisible();
  const onScreen = (wanted) =>
    page
      .waitForFunction(
        ([id, wanted]) => document.getElementById(id).getBoundingClientRect().bottom > 0 === wanted,
        [NOTIFICATION, wanted],
        { timeout: 5000 },
      )
      .catch(() => problems.push(`${label}: ${wanted ? 'not back after scrolling up' : 'still on the screen after scrolling down'}`));
  await page.goto(`${site}${PAGE}`);
  if (!(await page.locator(`.mo-header ~ #${NOTIFICATION} ~ main`).count())) problems.push(`${label}: not between the header and the text`);
  const colors = await page.locator(`#${NOTIFICATION} .mo-banner`).evaluate((banner) => {
    const probe = document.body.appendChild(document.createElement('i'));
    const role = (name) => ((probe.style.color = `var(--mo-sys-color-${name})`), getComputedStyle(probe).color);
    const wanted = { background: role('primary'), text: role('on-primary') };
    probe.remove();
    const parts = ['.mo-banner > svg', '.mo-banner__text', 'button[command="--close"]', '.mo-button:not([command="--close"])'];
    return {
      wanted,
      background: getComputedStyle(banner).backgroundColor,
      parts: parts.map((part) => [part, getComputedStyle(banner.parentElement.querySelector(part)).color]),
    };
  });
  if (colors.background !== colors.wanted.background)
    problems.push(`${label}: its background is ${colors.background}, not its containerColor`);
  for (const [part, color] of colors.parts)
    if (color !== colors.wanted.text) problems.push(`${label}: ${part} is ${color}, not the color that goes with its background`);
  const close = page.locator(`#${NOTIFICATION} button[command="--close"]`);
  const layer = (el) => {
    el.style.transition = 'none';
    const probe = el.appendChild(document.createElement('i'));
    probe.style.color = 'color-mix(in srgb, currentColor calc(var(--mo-sys-state-hover-state-layer-opacity) * 100%), transparent)';
    const wanted = getComputedStyle(probe).color;
    probe.remove();
    return { wanted, background: getComputedStyle(el).backgroundColor };
  };
  await close.hover();
  const hovered = await close.evaluate(layer);
  if (hovered.background !== hovered.wanted)
    problems.push(`${label}: the close button under the pointer is ${hovered.background}, not ${hovered.wanted}`);
  await page.mouse.move(100, 400);
  await page.mouse.wheel(0, 400);
  await onScreen(false);
  await page.mouse.wheel(0, -100);
  await onScreen(true);
  await close.click();
  if (await shown()) problems.push(`${label}: the close button did not close it`);
  await page.goto(`${site}${PAGE}`, { waitUntil: 'commit' });
  await page.locator('main').waitFor();
  if (await shown()) problems.push(`${label}: closed, but back on the next visit`);
}

async function checkScope(page, label, { id, app }) {
  const found = await page.evaluate(
    ([id, app]) => {
      const scope = document.querySelector(`dialog#${id} > [data-mo-app="${app}"]`);
      const weight = (el) => Number(getComputedStyle(el).fontWeight);
      return (
        scope && {
          colored:
            getComputedStyle(scope.querySelector('.event-note')).color !==
            getComputedStyle(scope.querySelector('.event-note').parentElement).color,
          own: [...scope.querySelectorAll('p')].map(weight),
          outside: [...document.querySelectorAll('main p')].map(weight),
        }
      );
    },
    [id, app],
  );
  if (!found) return problems.push(`${label}: the promotion is not inside data-mo-app="${app}"`);
  if (!found.colored) problems.push(`${label}: the app's color is not on its promotion`);
  if (!found.own.length || found.own.some((weight) => weight < 500))
    problems.push(`${label}: the app's p rule does not apply in its promotion (${found.own})`);
  if (!found.outside.length || found.outside.some((weight) => weight >= 500))
    problems.push(`${label}: the app's p rule reaches the page's text (${found.outside})`);
}

for (const [width, height] of [
  [375, 800],
  [1280, 900],
]) {
  const at = async (name, check) => {
    const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
    await check(page, `${width}px ${name}`);
    await page.close();
  };
  await at("an app's promotion", async (page, label) => {
    if (await openByButton(page, label, APP.id)) await checkScope(page, label, APP);
  });
  await at('a notification', checkNotification);
  await at('a bottom sheet', (page, label) => openByButton(page, label, SHEET));
  await at('a button in a promotion', async (page, label) => {
    if (await openByButton(page, label, COPY.id)) await checkCopy(page, label, `dialog#${COPY.id}`, COPY.text);
  });
  await at('a button on a page', async (page, label) => {
    await page.goto(`${site}/blocks/buttons/`);
    await checkCopy(page, label, 'main', 'WINTER10');
  });
}

await browser.close();
server.close();
if (problems.length) {
  console.error(`check-promotions failed (${problems.length}):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(
  "check-promotions: buttons open the promotions, an app's CSS stays in its promotion, a notification stays closed, and a copy button says what it did.",
);
