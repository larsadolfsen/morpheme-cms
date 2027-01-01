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
const BUTTON = 'pf4bm';
const TO_TOP = { id: 'pf7tp', page: '/blocks/section-colours/' };
const MENU = { id: 'pm6ct', page: '/blocks/buttons/', opens: 'pw8rt' };
const POPUP = 'pw3kz';
const COPY = { id: 'pw8rt', text: '1 Harbor Street' };
const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

const CORNER = '[data-place="corner"]:not([hidden])';

const isAbove = (page, upper, lower) =>
  page.evaluate(
    ([upper, lower]) =>
      document.querySelector(upper).getBoundingClientRect().bottom <= document.querySelector(lower).getBoundingClientRect().top,
    [upper, lower],
  );

async function checkCopy(page, label, inside, copied) {
  const button = page.locator(`${inside} button[data-copy-text="${copied}"]`);
  const says = async (text) => {
    const box = page.locator('.mo-snackbar', { hasText: text });
    const shown = await box.waitFor({ timeout: 3000 }).then(
      () => box.evaluate((el) => !!el.closest(':popover-open')),
      () => false,
    );
    if (!shown) problems.push(`${label}: no message on top that says "${text}"`);
    const covers = (await page.locator(CORNER).count()) && !(await isAbove(page, '.mo-snackbar', CORNER));
    if (covers) problems.push(`${label}: the message covers the action button`);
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

async function checkActionButton(page, label) {
  const seen = (id, wanted, when) =>
    page
      .waitForFunction(
        ([id, wanted]) => {
          const { opacity, visibility, scale } = getComputedStyle(document.getElementById(id));
          return (opacity === '1' && visibility === 'visible' && scale !== '0') === wanted;
        },
        [id, wanted],
        { timeout: 5000 },
      )
      .catch(() => problems.push(`${label}: ${wanted ? 'not shown' : 'still shown'} ${when}`));
  const wheel = (by) => page.mouse.wheel(0, by);
  await page.goto(`${site}${PAGE}`);
  await page.mouse.move(100, 400);
  if (!(await page.locator(`main ~ .mo-action-bar ~ #${BUTTON} ~ .mo-footer`).count()))
    problems.push(`${label}: not between the text and the footer, after the action bar`);
  if (!(await isAbove(page, `#${BUTTON}`, '.mo-action-bar'))) problems.push(`${label}: it covers the action bar`);
  await wheel(400);
  await seen(BUTTON, false, 'after scrolling down');
  await page.locator('.mo-action-bar .mo-button').last().focus();
  await page.keyboard.press('Tab');
  await seen(BUTTON, true, 'with the keyboard focus on it');
  await page.evaluate(() => document.activeElement.blur());
  await seen(BUTTON, false, 'without the keyboard focus');
  await wheel(-100);
  await seen(BUTTON, true, 'after scrolling up');

  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await seen(BUTTON, true, 'at the end of the page');
  if (!(await isAbove(page, '.mo-footer__bottom', `#${BUTTON}`))) problems.push(`${label}: it covers the footer's last row`);

  await page.goto(`${site}${TO_TOP.page}`);
  await seen(TO_TOP.id, false, 'at the top of the page');
  await wheel(page.viewportSize().height + 400);
  await wheel(-100);
  await seen(TO_TOP.id, true, 'after one window');
  await page.locator(`#${TO_TOP.id} > a`).click();
  await page
    .waitForFunction(() => scrollY === 0 && document.activeElement === document.body, null, { timeout: 5000 })
    .catch(() => problems.push(`${label}: the page or its focus is not at the top`));
  await page.setViewportSize({ width: page.viewportSize().width, height: 12000 });
  await seen(TO_TOP.id, false, 'on a page with nothing to scroll');
}

async function checkMenu(page, label) {
  const fab = page.locator(`#${MENU.id} button[aria-expanded]`);
  await page.goto(`${site}${MENU.page}`);
  await page.waitForLoadState('networkidle');
  await fab.hover();
  await page
    .locator(`#${MENU.id} .mo-tooltip:popover-open`)
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: the button has no tooltip with its name`));
  await page.mouse.move(100, 400);
  await fab.click();
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(500);
  if ((await fab.evaluate((el) => getComputedStyle(el.closest('[data-place]')).opacity)) !== '1')
    problems.push(`${label}: an open menu goes away when the page scrolls down`);
  await page.locator(`#${MENU.id} [commandfor="${MENU.opens}"]`).click();
  await page
    .locator(`dialog#${MENU.opens}[open]`)
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: the pop-up did not open from the menu`));
  await page.keyboard.press('Escape');
  await page
    .waitForFunction((id) => document.activeElement.matches(`#${id} [aria-expanded="false"]`), MENU.id, { timeout: 5000 })
    .catch(() => problems.push(`${label}: the focus is not back on the button after the pop-up`));
  await fab.click();
  await page.waitForTimeout(500);
  const corners = await fab.evaluate(async (el) => {
    const seen = [];
    el.click();
    for (const end = performance.now() + 800; performance.now() < end; await new Promise(requestAnimationFrame))
      seen.push(parseFloat(getComputedStyle(el).borderTopLeftRadius));
    return { least: Math.min(...seen), closed: seen.at(-1) };
  });
  if (corners.least < corners.closed / 2) problems.push(`${label}: the button turns into a square while the menu closes`);
}

async function checkReopening(page, label) {
  const popup = page.locator(`dialog#${POPUP}`);
  const again = page.locator(`[data-reopens="${POPUP}"]`);
  const field = popup.locator('input[name="email"]');
  const inCorner = async (wanted, when) => {
    if (wanted) await again.waitFor({ timeout: 5000 }).catch(() => {});
    const shown = [await again.isVisible(), await page.locator(`#${BUTTON}`).isVisible()];
    if (shown[0] !== wanted || shown[1] === wanted)
      problems.push(`${label}: ${wanted ? 'the button that opens it again' : 'the action button'} is not alone in the corner ${when}`);
  };
  await page.route(`${site}${PAGE}`, async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({ response, body: html.replace(new RegExp(`<dialog[^>]* id="${POPUP}"[^>]*>`), '$&<input name="email">') });
  });
  if (!(await openByButton(page, label, POPUP))) return;
  await inCorner(false, 'before a visitor closes it');
  await field.fill('ada@example.com');
  await page.keyboard.press('Escape');
  await inCorner(true, 'after a visitor closes it');
  if (!(await isAbove(page, '[data-reopens]', '.mo-action-bar'))) problems.push(`${label}: the button covers the action bar`);

  await page.goto(`${site}${PAGE}`, { waitUntil: 'commit' });
  await page.locator('.mo-footer').waitFor({ state: 'attached' });
  await inCorner(true, 'on the next visit');
  await page.waitForLoadState('networkidle');
  await again.locator('button').click();
  await popup.and(page.locator('[open]')).waitFor({ timeout: 5000 });
  if ((await field.inputValue()) !== 'ada@example.com') problems.push(`${label}: what was typed is gone`);
  await popup.dispatchEvent('promotion:done');
  await page.keyboard.press('Escape');
  await inCorner(false, 'when the visitor is done');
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
  await at('an action button', checkActionButton);
  await at('an action button with a menu', checkMenu);
  await at('a button that opens a pop-up again', checkReopening);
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
  "check-promotions: buttons open the promotions, an app's CSS stays in its promotion, a notification stays closed, an action button makes room for the action bar, its menu stays while it is used, a closed pop-up opens again from the corner with what was typed, and a copy button says what it did.",
);
