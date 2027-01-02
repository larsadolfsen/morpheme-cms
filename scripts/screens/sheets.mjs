import { join } from 'node:path';
import { openEditor } from '../built-site.mjs';
import { BUILT_PAGE, browser, has, problems, shots, site } from './support/context.mjs';
import {
  animationsSettled,
  barTools,
  cancelOf,
  equalPanes,
  panesOf,
  menuOverPanes,
  pressInsert,
  pressTool,
  leaveBlock,
} from './support/shared.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';

async function checkSheetKeyboard(width = 375, height = 740, keyboard = 300, custom = false) {
  const name = custom ? 'Primary' : 'Source color';
  const label = `${width}px keyboard sheet${custom ? ' (Custom)' : ''}`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#style/color'));
  if (custom) await page.getByRole('button', { name: 'Custom', exact: true }).click();
  await page.getByRole('button', { name: `${name}: select a color` }).click();
  const sheet = page.locator(`dialog[open][aria-label="${name}"]`);
  await sheet.waitFor();
  const code = sheet.getByRole('textbox', { name: 'Color code' });
  await code.focus();
  await page.evaluate((h) => {
    const screen = visualViewport;
    for (const key of ['height']) Object.defineProperty(screen, key, { configurable: true, get: () => h });
    screen.dispatchEvent(new Event('resize'));
  }, height - keyboard);
  await page.waitForTimeout(400);
  await animationsSettled(page);
  const got = await page.evaluate((name) => {
    const dialog = document.querySelector(`dialog[open][aria-label="${name}"]`);
    const box = (el) => el.getBoundingClientRect();
    const buttons = [...dialog.querySelectorAll('button')].filter((b) => /^(Cancel|Use color)$/.test(b.textContent.trim()));
    const field = dialog.querySelector('input[aria-label="Color code"], input');
    return {
      visible: visualViewport.height,
      sheet: box(dialog.querySelector('.mo-sheet__container.mo-is-bottom')),
      buttons: buttons.map((b) => [b.textContent.trim(), box(b)]),
      field: box(field),
    };
  }, name);
  if (Math.abs(got.sheet.bottom - got.visible) > 1)
    problems.push(`${label}: the sheet ends at ${got.sheet.bottom}, not at the keyboard's top (${got.visible})`);
  const expected = 2;
  if (got.buttons.length !== expected) problems.push(`${label}: ${got.buttons.length} of the ${expected} buttons are in the sheet`);
  for (const [name, r] of got.buttons)
    if (r.top < 0 || r.bottom > got.visible + 1) problems.push(`${label}: "${name}" is outside the visible screen`);
  if (got.field.top < 0 || got.field.bottom > got.visible + 1)
    problems.push(`${label}: the color code field is outside the visible screen`);
  await page.close();
}

async function checkSheetPull(width = 375, height = 500) {
  const label = `${width}px pulled sheet`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/editor'));
  await page.getByRole('button', { name: 'Open a sheet', exact: true }).click();
  const sheet = page.locator('dialog.mo-editor-sheet[open][aria-label="A sheet"]');
  await sheet.waitFor();
  await animationsSettled(page);
  const touch = await page.context().newCDPSession(page);
  const handle = sheet.locator('[data-bottom-sheet-handle]');
  const pull = async (part, by) => {
    const box = await part.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const send = (type, at) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: at === undefined ? [] : [{ x, y: at }] });
    await send('touchStart', y);
    for (let i = 1; i <= 10; i++) {
      await send('touchMove', y + (by * i) / 10);
      await page.waitForTimeout(16);
    }
    await send('touchEnd');
    await page.waitForTimeout(100);
    await animationsSettled(page);
  };
  const size = () => sheet.evaluate((d) => d.offsetHeight);
  const expect = async (what, full) => {
    await page.waitForTimeout(600);
    const [now, expanded] = [await size(), await handle.getAttribute('aria-expanded')];
    if (full ? now <= start + 40 : Math.abs(now - start) > 1)
      problems.push(`${label}: ${what} leaves the sheet ${now}px high, from ${start}px`);
    if (expanded !== String(full)) problems.push(`${label}: after ${what} the handle's aria-expanded is ${expanded}, not ${full}`);
  };
  const start = await size();
  const content = sheet.locator('.mo-editor-sheet-list');
  await expect('opening', false);
  await pull(content, -120);
  await expect('pulling the content up', true);
  await pull(content, 130);
  await expect('pulling the content down', false);
  await handle.tap();
  await expect('a tap on the handle', true);
  await handle.press('Enter');
  await expect('Enter on the handle', false);
  await pull(handle, 220);
  await sheet
    .waitFor({ state: 'detached', timeout: 3000 })
    .catch(() => problems.push(`${label}: pulling further down does not close the sheet`));
  await page.setViewportSize({ width, height: 900 });
  await page.getByRole('button', { name: 'Open a sheet', exact: true }).click();
  await page.waitForTimeout(600);
  if ((await handle.getAttribute('aria-expanded')) !== 'true')
    problems.push(`${label}: a sheet that shows all of its content is not expanded`);
  await page.close();
}

async function checkCustomColors(width, height) {
  const label = `${width}px custom colors`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#style/color'));
  await page.getByRole('button', { name: 'Custom', exact: true }).click();
  await page.waitForTimeout(300);
  const tiles = () => page.locator('ul[aria-label="Colors"] > li').allInnerTexts();
  const hexes = async () => (await tiles()).map((t) => t.match(/#[0-9A-Fa-f]{6}/)?.[0].toLowerCase());
  const names = (await tiles()).map((t) => t.split('\n')[0].trim());
  if (names.join() !== 'Primary,Secondary,Tertiary') problems.push(`${label}: the tiles are "${names}", not Primary, Secondary, Tertiary`);
  if (await page.getByRole('button', { name: /^Lock / }).count()) problems.push(`${label}: Custom has a lock`);
  const dots = page.getByRole('slider', { name: /drag to change this color/ });
  if ((await dots.count()) !== 3) problems.push(`${label}: ${await dots.count()} dots on the wheel, not 3`);
  const dotNames = await dots.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  if (dotNames.join() !== 'Primary: drag to change this color,Secondary: drag to change this color,Tertiary: drag to change this color')
    problems.push(`${label}: the dots are named "${dotNames}"`);

  const pick = async (name, hex) => {
    await page.getByRole('button', { name: `${name}: select a color` }).click();
    const sheet = page.locator(`dialog[open][aria-label="${name}"]`);
    await sheet.waitFor();
    const buttons = await sheet.getByRole('button', { name: /^(Use and lock|Cancel|Use color)$/ }).allInnerTexts();
    if (buttons.length !== 2) problems.push(`${label}: the ${name} sheet has "${buttons}", not Cancel and Use color`);
    const code = sheet.getByRole('textbox', { name: 'Color code' });
    await code.fill(hex);
    await code.press('Tab');
    await sheet.getByRole('button', { name: 'Use color', exact: true }).click();
    await page.waitForTimeout(300);
  };
  await pick('Primary', '#F34E3D');
  await pick('Secondary', '#F5E8CC');
  await pick('Tertiary', '#55263D');
  if ((await hexes()).join() !== '#f34e3d,#f5e8cc,#55263d')
    problems.push(`${label}: the tiles show "${await hexes()}", not the colors picked`);

  if (await page.getByText(/has low contrast on the page/).count())
    problems.push(`${label}: a note about low contrast shows for M3's tones`);
  if (await page.getByText(/Fix this to improve accessibility/).count()) problems.push(`${label}: Custom still asks to fix Primary`);

  const before = await hexes();
  const dot = dots.nth(1);
  await dot.scrollIntoViewIfNeeded();
  const box = await dot.boundingBox();
  const wheel = page.getByRole('group', { name: 'Color wheel' });
  const wbox = await wheel.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(wbox.x + wbox.width * 0.8, wbox.y + wbox.height * 0.5, { steps: 5 });
  await page.mouse.up();
  const after = await hexes();
  if (after[0] !== before[0] || after[2] !== before[2])
    problems.push(`${label}: dragging Secondary changed another color (${before} to ${after})`);
  if (after[1] === before[1]) problems.push(`${label}: dragging Secondary did not change it`);
  await dots.nth(2).focus();
  await page.keyboard.press('ArrowRight');
  const keyed = await hexes();
  if (keyed[2] === after[2] || keyed[0] !== after[0] || keyed[1] !== after[1])
    problems.push(`${label}: an arrow key did not move only Tertiary (${after} to ${keyed})`);

  await page.getByRole('button', { name: 'Tonal spot', exact: true }).click();
  await page.waitForTimeout(300);
  if (await page.getByRole('button', { name: /^Lock / }).count()) problems.push(`${label}: a scheme has a lock`);
  await page.getByRole('button', { name: 'Custom', exact: true }).click();
  await page.waitForTimeout(300);
  if ((await hexes()).join() !== keyed.join()) problems.push(`${label}: back in Custom the colors are "${await hexes()}", not "${keyed}"`);
  await page.screenshot({ path: join(shots, `custom-colors-${width}.png`), fullPage: true });
  await page.close();
}

async function checkTopBarActions(width, height) {
  const label = `${width}px Save and Publish in the top bar`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  const actions = page.locator('.mo-editor-screen-bar-actions');
  await actions.getByRole('button', { name: /^Publish/ }).waitFor({ timeout: 10_000 });
  const got = await actions.evaluate((bar) => ({
    top: bar.getBoundingClientRect().top,
    buttons: [...bar.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? b.textContent.trim()),
    bottomBar: !!document.querySelector('.mo-editor-save-bar'),
  }));
  if (got.top > 80) problems.push(`${label}: the actions start ${got.top}px down, not in the top bar`);
  if (!got.buttons.some((b) => /^Save/.test(b)) || !got.buttons.includes('Publish'))
    problems.push(`${label}: the top bar has ${got.buttons.join('|')}, not Save and Publish`);
  if (got.bottomBar) problems.push(`${label}: a bottom save bar still shows`);
  await page.close();
}

async function checkPhoneSheet(width = 375, height = 740) {
  const label = `${width}px block sheet on a phone`;
  const path = 'src/content/pages/about.md';
  const lines = Array.from({ length: 16 }, (_, i) => `Line ${i + 1} of the page.`).join('\n\n');
  const text = `---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n\n${lines}\n\n![The Moon](/images/uploads/2026/10/moon.webp)\n\nMore text.\n`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  page.on('dialog', (d) => void d.accept().catch(() => {}));
  await openEditor(page, site, { [path]: text });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('.ProseMirror .mo-site-picture .mo-site-block-card', { timeout: 30_000 });
  const copies = () =>
    page.evaluate(() =>
      Object.keys(localStorage)
        .filter((k) => k.startsWith('editor-sheet-copy:'))
        .map((k) => JSON.parse(localStorage.getItem(k))),
    );
  const card = page.locator('.ProseMirror .mo-site-picture .mo-site-block-card').first();
  const sheet = page.locator('dialog[open].mo-editor-block-page');
  const back = () => sheet.getByRole('button', { name: /^Back to /, exact: false });
  const asked = () => page.locator('dialog[open]').filter({ hasText: 'Keep your changes?' });
  const place = () =>
    page.evaluate(() => ({
      scroll: Math.round(scrollY),
      top: Math.round(document.querySelector('.ProseMirror .mo-site-picture .mo-site-block-card')?.getBoundingClientRect().top ?? -1),
      step: history.state?.sheet,
      hash: location.hash,
      text: [...document.querySelectorAll('.ProseMirror p')].map((p) => p.textContent).join('|'),
    }));
  const openSheet = async () => {
    await card.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 40);
    await page.waitForTimeout(300);
    await card.tap();
    await page.waitForTimeout(300);
    if (!(await sheet.count())) await pressTool(page, 'Edit', 'tap');
    await sheet.waitFor({ timeout: 5000 });
    await page.waitForTimeout(400);
  };
  await page.locator('.ProseMirror p', { hasText: 'More text.' }).click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Changed.');
  await page.waitForTimeout(400);
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  let before = await place();
  if (before.scroll < 100) problems.push(`${label}: the page is not scrolled (${before.scroll}), so its scroll place cannot be checked`);
  await openSheet().catch(() => problems.push(`${label}: Edit on the image did not open a subpage`));
  if (!(await sheet.count())) return void (await page.close());
  before = await place();
  const look = await page.evaluate(() => {
    const d = document.querySelector('dialog[open].mo-editor-block-page');
    const r = d.getBoundingClientRect();
    const named = (re) =>
      [...document.querySelectorAll('button')].filter((b) => re.test((b.getAttribute('aria-label') || b.textContent || '').trim()));
    const reachable = (b) => {
      const box = b.getBoundingClientRect();
      if (!box.width || !box.height || !b.checkVisibility?.({ visibilityProperty: true })) return false;
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return !!hit && b.contains(hit) && !b.closest('[inert]');
    };
    const publish = named(/^Publish/).filter((b) => !d.contains(b));
    const bar = d.querySelector('.mo-sheet__standard.mo-is-bottom');
    const sheetLook = (bar, d) => {
      const ref = document.body.appendChild(document.createElement('div'));
      ref.className = 'mo-sheet__container mo-is-bottom';
      const refStyle = getComputedStyle(ref);
      const style = bar ? getComputedStyle(bar) : null;
      const save = [...(bar?.querySelectorAll('button') ?? [])].pop()?.getBoundingClientRect();
      const fields = [...d.querySelectorAll('.mo-editor-block-page-main input, .mo-editor-block-page-main textarea')].filter(
        (f) => f.getBoundingClientRect().height > 0,
      );
      const main = d.querySelector('.mo-editor-block-page-main');
      main.scrollTo(0, main.scrollHeight);
      const last = fields.at(-1)?.getBoundingClientRect();
      const out = {
        standardSheet:
          !!bar &&
          bar.classList.contains('mo-sheet__container') &&
          bar.classList.contains('mo-is-bottom') &&
          bar.classList.contains('mo-sheet__standard'),
        sheetSurface: style && style.backgroundColor === refStyle.backgroundColor,
        sheetRadius: style && style.borderTopLeftRadius === refStyle.borderTopLeftRadius && style.borderTopLeftRadius !== '0px',
        sheetFixed: style?.position === 'fixed',
        saveEnd: save ? Math.round(window.innerWidth - save.right) : null,
        sheetPad: bar ? Math.round(parseFloat(getComputedStyle(bar.querySelector('.mo-is-bottom .mo-sheet__content')).paddingRight)) : null,
        saveBelow: save && bar ? Math.round(bar.getBoundingClientRect().bottom - save.bottom) : null,
        saveAbove: save && bar ? Math.round(save.top - bar.getBoundingClientRect().top) : null,
        lastClear: last && bar ? last.bottom <= bar.getBoundingClientRect().top + 1 : null,
      };
      ref.remove();
      return out;
    };
    const top = d.querySelector('header');
    const save = [...(bar?.querySelectorAll('button') ?? [])].find((b) => b.textContent.trim() === 'Save');
    const names = (el) => [...(el?.querySelectorAll('button') ?? [])].map((b) => (b.getAttribute('aria-label') || b.textContent).trim());
    return {
      rect: [r.left, r.top, r.width, r.height].map(Math.round),
      modal: d.matches(':modal'),
      full: [...document.querySelectorAll('dialog[open] .mo-dialog.mo-is-basic')].some((b) => {
        const r = b.getBoundingClientRect();
        return r.width >= innerWidth - 1 && r.height >= innerHeight - 1;
      }),
      title: d.querySelector('h1')?.textContent.trim(),
      topButtons: names(top),
      backShown: named(/^Back to /).some((b) => d.contains(b) && reachable(b)),
      barButtons: names(bar),
      saveFilled: !!save && /filled/i.test(save.className + (save.dataset.kind ?? '')),
      saveAtBottom: !!save && Math.abs(save.getBoundingClientRect().bottom - window.innerHeight) < 40,
      ...sheetLook(bar, d),
      removes: named(/^Remove$/).filter((b) => d.contains(b)).length,
      publish: publish.length,
      publishReachable: publish.filter(reachable).length,
      saves: named(/^Save( draft)?$/).filter(reachable).length,
      focusOnPage: document.activeElement === d,
      focusVisible: [...document.querySelectorAll(':focus-visible')]
        .filter((e) => getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e).boxShadow !== 'none')
        .map((e) => e.tagName + ':' + (e.getAttribute('aria-label') ?? '')),
      step: history.state?.sheet,
    };
  });
  if (look.rect.join() !== `0,0,${width},${height}`) problems.push(`${label}: the subpage does not fill the screen (${look.rect})`);
  if (!look.modal) problems.push(`${label}: the subpage is not modal`);
  if (look.full) problems.push(`${label}: the block's sheet is a full-screen dialog, not a page`);
  if (look.title !== 'Image') problems.push(`${label}: the top bar's title is "${look.title}", not the block's name`);
  if (look.topButtons.join() !== 'Back to T')
    problems.push(`${label}: the top bar has ${look.topButtons.join(', ')}, not only the back arrow named "Back to T"`);
  if (look.barButtons.join() !== 'Save') problems.push(`${label}: the bottom bar has ${look.barButtons.join(', ')}, not only Save`);
  if (!look.backShown) problems.push(`${label}: the back arrow is hidden after the page was scrolled down`);
  if (!look.saveAtBottom) problems.push(`${label}: Save is not at the bottom of the screen`);
  if (!look.standardSheet) problems.push(`${label}: the Save row is not the theme's standard bottom sheet`);
  if (!look.sheetSurface) problems.push(`${label}: the Save row's surface is not a bottom sheet's`);
  if (!look.sheetRadius) problems.push(`${label}: the Save row's top corners are not a bottom sheet's`);
  if (!look.sheetFixed) problems.push(`${label}: the Save row is not fixed to the bottom`);
  if (look.sheetPad !== 16) problems.push(`${label}: the sheet's side padding is ${look.sheetPad} dp, not the grid margin 16`);
  if (look.saveEnd !== look.sheetPad)
    problems.push(`${label}: Save ends ${look.saveEnd} dp from the side, not at the sheet's own padding (${look.sheetPad} dp)`);
  if (look.saveAbove !== 16) problems.push(`${label}: Save is ${look.saveAbove} dp from the sheet's top, not 16`);
  if (look.saveBelow < 16) problems.push(`${label}: Save is ${look.saveBelow} dp from the sheet's bottom, under 16`);
  if (!look.lastClear) problems.push(`${label}: the last field stays behind the Save row`);
  if (look.removes !== 1) problems.push(`${label}: the image's subpage has ${look.removes} Remove buttons, not one (B12)`);
  if (!look.publish) problems.push(`${label}: the changed page has no Publish to check under the subpage`);
  if (look.publishReachable) problems.push(`${label}: the page's Publish can be reached while the subpage is open`);
  if (look.saves !== 1) problems.push(`${label}: ${look.saves} Save buttons can be reached, not one`);
  if (!look.focusOnPage) problems.push(`${label}: the focus does not start on the page itself`);
  if (look.focusVisible.length) problems.push(`${label}: ${look.focusVisible} has focus-visible styling when the subpage opens`);
  if (look.step !== 'mo-editor-block-page') problems.push(`${label}: the subpage has no step of its own in the history (${look.step})`);
  await back().tap();
  await page.waitForTimeout(500);
  const left = await place();
  if (await sheet.count()) problems.push(`${label}: Back with no change did not leave the subpage`);
  if (await asked().count()) problems.push(`${label}: Back with no change asked "Keep your changes?"`);
  if (left.step === 'mo-editor-block-page') problems.push(`${label}: the subpage's step is still in the history after Back`);
  if (Math.abs(left.scroll - before.scroll) > 1 || Math.abs(left.top - before.top) > 1)
    problems.push(`${label}: the page is at ${left.scroll} (block at ${left.top}) after Back, it was at ${before.scroll} (${before.top})`);
  if (left.text !== before.text || left.hash !== before.hash)
    problems.push(
      `${label}: the page under the subpage was changed (${left.hash} vs ${before.hash}; ${left.text === before.text ? 'same text' : `text ${before.text?.length} -> ${left.text?.length}: ${left.text?.slice(-60)}`})`,
    );
  await openSheet();
  await page.evaluate(() => history.back());
  await sheet
    .waitFor({ state: 'detached', timeout: 4000 })
    .catch(() => problems.push(`${label}: the browser's back did not leave the subpage`));
  if ((await place()).hash !== before.hash) problems.push(`${label}: the browser's back left the editor, not only the subpage`);
  await openSheet();
  const second = await place();
  await sheet.getByLabel('Alt text').fill('The Moon, again');
  await page.evaluate(() => history.back());
  await asked()
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: the browser's back with a change did not ask "Keep your changes?"`));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  if (!(await sheet.count()) || (await place()).step !== 'mo-editor-block-page')
    problems.push(`${label}: staying after the browser's back did not keep the subpage and give it its step back`);
  await back().tap();
  await asked()
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: Back with a change did not ask "Keep your changes?"`));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  if (!(await sheet.count())) problems.push(`${label}: Esc on the question did not stay in the subpage`);
  await back().tap();
  await asked().getByRole('button', { name: 'Discard', exact: true }).tap();
  await page.waitForTimeout(700);
  if (await sheet.count()) problems.push(`${label}: Discard did not leave the subpage`);
  if ((await copies()).length) problems.push(`${label}: Discard did not delete the hidden copy`);
  const same = await card.getAttribute('aria-description');
  if (same === 'The Moon, again') problems.push(`${label}: Discard changed the image`);
  const afterDiscard = await place();
  if (Math.abs(afterDiscard.scroll - second.scroll) > 1)
    problems.push(`${label}: the page is at ${afterDiscard.scroll} after Discard, it was at ${second.scroll}`);
  await openSheet();
  const third = await place();
  await sheet.getByRole('button', { name: 'Save', exact: true }).tap();
  await page.waitForTimeout(700);
  const afterSave = await place();
  if (await sheet.count()) problems.push(`${label}: Save did not leave the subpage`);
  if (Math.abs(afterSave.scroll - third.scroll) > 1 || Math.abs(afterSave.top - third.top) > 1)
    problems.push(
      `${label}: the page is at ${afterSave.scroll} (block at ${afterSave.top}) after Save, it was at ${third.scroll} (${third.top})`,
    );
  if (afterSave.text !== third.text) problems.push(`${label}: Save changed the page's text`);
  if (afterSave.step === 'mo-editor-block-page') problems.push(`${label}: the subpage's step is still in the history after Save`);
  await openSheet();
  await sheet.getByLabel('Alt text').fill('The Moon, changed');
  await page.waitForTimeout(800);
  const kept = await copies();
  if (kept.length !== 1 || kept[0].values?.alt !== 'The Moon, changed' || kept[0].block?.type !== 'image')
    problems.push(`${label}: the change is not in the hidden copy (${JSON.stringify(kept)})`);
  await page.reload();
  await page.waitForSelector('.ProseMirror .mo-site-picture .mo-site-block-card', { timeout: 30_000 });
  const question = page.locator('dialog[open]', { hasText: 'Restore your unsaved changes?' });
  await question.waitFor({ timeout: 8000 }).catch(() => problems.push(`${label}: a reload does not offer "Restore your unsaved changes?"`));
  if (await question.count()) {
    if (!(await question.getByText('Your changes to Image weren’t saved.').count()))
      problems.push(`${label}: the restore question does not say "Your changes to Image weren’t saved."`);
    const inside = await page
      .waitForFunction(() => !!document.activeElement?.closest('dialog[open]'), null, { timeout: 3000 })
      .then(
        () => true,
        () => false,
      );
    if (!inside) problems.push(`${label}: the focus is not in the restore question when it opens`);
    await question.getByRole('button', { name: 'Restore', exact: true }).tap();
    await sheet.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: Restore did not open the image's subpage`));
    if (await sheet.count()) {
      const alt = await sheet.getByLabel('Alt text').inputValue();
      if (alt !== 'The Moon, changed') problems.push(`${label}: Restore opened the subpage without the change (alt "${alt}")`);
      const unsaved = await card.getAttribute('aria-description');
      if (unsaved === 'The Moon, changed') problems.push(`${label}: Restore wrote the change to the image before Save`);
      await sheet.getByRole('button', { name: 'Save', exact: true }).tap();
      await page.waitForTimeout(800);
      if (await sheet.count()) problems.push(`${label}: Save did not leave the subpage`);
      if ((await copies()).length) problems.push(`${label}: Save did not delete the hidden copy`);
      const described = await card.getAttribute('aria-description');
      if (described !== 'The Moon, changed') problems.push(`${label}: Save did not write the change to the image (${described})`);
      if ((await place()).step === 'mo-editor-block-page') problems.push(`${label}: the subpage's step is still in the history after Save`);
    }
  }
  await openSheet();
  await sheet.getByRole('button', { name: /^Aspect ratio/ }).tap();
  const crop = page.locator('dialog[open].mo-editor-crop-page');
  await crop.waitFor({ timeout: 5000 });
  await page.setViewportSize({ width: height, height: width });
  await page.waitForTimeout(400);
  await crop.evaluate((d) => d.scrollTo(0, d.scrollHeight));
  const arrow = await crop.getByRole('button', { name: /^Back to / }).evaluate((b) => ({
    top: Math.round(b.getBoundingClientRect().top),
    shown: b.checkVisibility({ visibilityProperty: true }),
  }));
  if (!arrow.shown || arrow.top < 0)
    problems.push(`${label}: the crop page's back arrow is out of view on a ${height}x${width} screen (top ${arrow.top})`);
  await page.close();
}

async function checkComputerRestore(width = 1280, height = 900) {
  const label = `${width}px restoring a block's sheet`;
  const path = BUILT_PAGE;
  const text = '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n\n![The Moon](/images/uploads/2026/10/moon.webp)\n\nMore text.\n';
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  page.on('dialog', (d) => void d.accept().catch(() => {}));
  await openEditor(page, site, { [path]: text });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('.ProseMirror .mo-site-picture .mo-site-block-card', { timeout: 30_000 });
  const card = page.locator('.ProseMirror .mo-site-picture .mo-site-block-card').first();
  await page.evaluate((file) => {
    localStorage.setItem(
      `editor-sheet-copy:${file}`,
      JSON.stringify({
        page: file,
        block: {
          index: 0,
          type: 'image',
          before: { src: '/images/uploads/2026/10/moon.webp', alt: 'The Moon', format: '', crop: null, decorative: false },
        },
        values: { src: '/images/uploads/2026/10/moon.webp', alt: 'The Moon, restored', format: '', crop: null, decorative: false },
        at: Date.now(),
      }),
    );
  }, path);
  await page.reload();
  await page.waitForSelector('.ProseMirror .mo-site-picture .mo-site-block-card', { timeout: 30_000 });
  const question = page.locator('dialog[open]', { hasText: 'Restore your unsaved changes?' });
  await question.waitFor({ timeout: 8000 }).catch(() => problems.push(`${label}: a reload does not offer "Restore your unsaved changes?"`));
  if (!(await question.count())) return void (await page.close());
  await question.getByRole('button', { name: 'Restore', exact: true }).click();
  const sheet = page.locator('.mo-editor-side-sheet:not([hidden])');
  await sheet.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: Restore did not open the live side sheet`));
  await page.waitForTimeout(600);
  if (await sheet.count()) {
    const alt = await sheet.getByLabel('Alt text').inputValue();
    if (alt !== 'The Moon, restored') problems.push(`${label}: the live sheet does not show the restored value (alt "${alt}")`);
    const buttons = (await sheet.getByRole('button').allTextContents()).map((b) => b.trim());
    for (const name of ['Save', 'Cancel', 'Insert'])
      if (buttons.includes(name)) problems.push(`${label}: the live sheet has ${name} (${buttons})`);
  }
  const described = await card.getAttribute('aria-description');
  if (described !== 'The Moon, restored') problems.push(`${label}: the restored value was not written to the image (${described})`);
  const dirty = await page
    .locator('.mo-editor-screen-bar-actions button[aria-label="Publish"]')
    .first()
    .isVisible()
    .catch(() => false);
  if (!dirty) problems.push(`${label}: the restored change does not show as a change of the page (no Publish)`);
  const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('editor-sheet-copy:')).length);
  if (left) problems.push(`${label}: the hidden copy is still there after Restore`);
  await page.close();
}

async function checkLiveSideSheet(width = 1280) {
  const label = `${width}px live side sheet`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Add a video or calendar.' }).first().click();
  const sheet = page.locator('.mo-editor-side-sheet:not([hidden])');
  const opened = await sheet
    .locator('textarea')
    .waitFor({ timeout: 6000 })
    .then(
      () => true,
      () => false,
    );
  if (!opened) {
    problems.push(`${label}: Insert did not open the block's side sheet`);
    return void (await page.close());
  }
  const card = page.locator('.ProseMirror .mo-site-block-card-button').first();
  if (!(await card.count())) problems.push(`${label}: the new block is not in the page while its sheet is open (no Insert step)`);
  const buttons = await sheet.locator('button').evaluateAll((els) => els.map((b) => b.textContent.trim()).filter(Boolean));
  const extra = buttons.filter((b) => ['Save', 'Insert', 'Cancel', 'Remove'].includes(b));
  if (extra.length) problems.push(`${label}: the side sheet has ${extra.join(', ')} (it is live: only its close button)`);
  if (!(await sheet.locator('[data-side-sheet-close]').count())) problems.push(`${label}: the side sheet has no close button`);
  if (await sheet.locator('.mo-is-side .mo-sheet__actions').count()) problems.push(`${label}: the side sheet has a row of bottom actions`);
  await sheet.locator('textarea').fill('<p>Live text</p>');
  await page.waitForTimeout(400);
  const description = () => card.getAttribute('aria-description').catch(() => '');
  if (!(await description())?.includes('Live text'))
    problems.push(`${label}: a change in the sheet is not in the page at once (${await description()})`);
  await page.locator('.mo-editor-tools button[aria-label="Undo"]:visible').first().click();
  await page.waitForTimeout(400);
  if ((await description())?.includes('Live text')) problems.push(`${label}: Undo did not take the sheet's change back`);
  const shown = await sheet
    .locator('textarea')
    .inputValue({ timeout: 2000 })
    .catch(() => null);
  if (shown !== '') problems.push(`${label}: after Undo the sheet shows "${shown}", not the old value`);
  await sheet.locator('[data-side-sheet-close]').click();
  await page.waitForTimeout(400);
  if (await page.locator('dialog[open]').count()) problems.push(`${label}: closing the live sheet asked a question`);
  if (await sheet.count()) problems.push(`${label}: the close button did not close the side sheet`);
  await card.click();
  await page.waitForTimeout(400);
  if (await page.locator('.mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]').count())
    await page.locator('.mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]').click();
  await page.waitForTimeout(300);
  const tools = await barTools(page);
  if (!tools.names.includes('Remove')) problems.push(`${label}: the block's ⋮ has no Remove (${tools.names})`);
  await leaveBlock(page);
  await page.waitForTimeout(300);
  await card.click();
  await sheet
    .locator('textarea')
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: a tap on the card did not open its side sheet`));
  await page.locator('.mo-editor-tools button[aria-label="Undo"]:visible').first().click();
  await page.waitForTimeout(600);
  if (await page.locator('.ProseMirror .mo-site-block-card').count()) problems.push(`${label}: Undo did not take the new block out`);
  else if (await sheet.count()) problems.push(`${label}: the side sheet stayed open after its block was gone`);
  await page.close();
}

async function checkSheetFocusOnOpen(width) {
  const label = `${width}px sheet focus on open`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Add a video or calendar.' }).first().click();
  const sheet = page.locator('dialog[open] [data-side-sheet-container], .mo-editor-side-sheet:not([hidden])').last();
  await sheet
    .locator('textarea')
    .waitFor({ timeout: 6000 })
    .catch(() => problems.push(`${label}: Insert did not open the block's side sheet`));
  await page.waitForTimeout(500);
  const focus = await page.evaluate(() => {
    const el = document.activeElement;
    return {
      container: !!el?.matches('[data-side-sheet-container]'),
      control: !!el?.matches('input, textarea, select, button, a[href]'),
      outline: el ? getComputedStyle(el).outlineStyle : '',
      name: el ? `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}` : 'none',
    };
  });
  if (focus.control) problems.push(`${label}: a control (${focus.name}) has the focus when the sheet opens`);
  if (!focus.container) problems.push(`${label}: the focus is on ${focus.name}, not on the sheet itself`);
  if (focus.container && focus.outline !== 'none') problems.push(`${label}: the sheet shows a focus ring of its own (${focus.outline})`);
  await page.keyboard.press('Tab');
  const next = await page.evaluate(
    () => !!document.activeElement?.closest('[data-side-sheet-container]') && document.activeElement?.tagName !== 'BODY',
  );
  if (!next) problems.push(`${label}: Tab from the sheet did not go to a control in it`);
  await page.close();
}

async function checkCloseChangedSheet(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px closing a changed sheet`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const sheet = page
    .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
    .filter({ has: page.locator('textarea') })
    .last();
  const question = page.locator('dialog[open]').filter({ hasText: 'Keep your changes?' });
  const insertVideo = async () => {
    await pressInsert(page, 'click');
    await page.locator('dialog[open] button', { hasText: 'Add a video or calendar.' }).first().click();
    await sheet.locator('textarea').fill('<iframe src="https://www.youtube.com/embed/abc" title="Clip"></iframe>');
  };
  const cancel = () => cancelOf(sheet).click();
  await insertVideo();
  await cancel();
  if (
    !(await question.waitFor({ timeout: 4000 }).then(
      () => true,
      () => false,
    ))
  ) {
    problems.push(`${label}: Cancel with a change does not ask "Keep your changes?"`);
    return void (await page.close());
  }
  const asked = await question.evaluate((d) => ({
    text: d.textContent,
    buttons: [...d.querySelectorAll('button')]
      .filter((b) => b.offsetParent)
      .map((b) => ({ name: b.textContent.trim(), x: b.getBoundingClientRect().x, y: b.getBoundingClientRect().y }))
      .sort((a, b) => a.y - b.y || a.x - b.x),
  }));
  if (!asked.text.includes('Your changes stay in the page until you save it.'))
    problems.push(`${label}: the question does not say the changes stay in the page (${asked.text.trim()})`);
  const names = asked.buttons.map((b) => b.name);
  if (names.join() !== 'Discard,Keep') problems.push(`${label}: the question's buttons are ${names.join(', ')}, not Discard and Keep`);
  const [discard, keep] = asked.buttons;
  if (discard && keep && (Math.abs(discard.y - keep.y) > 1 || keep.x <= discard.x))
    problems.push(`${label}: Keep is not last in one row with Discard (${JSON.stringify(asked.buttons)})`);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  if (await question.count()) problems.push(`${label}: Esc did not close the question`);
  if (!(await sheet.count()) || !(await sheet.locator('textarea').inputValue()).includes('youtube'))
    problems.push(`${label}: Esc on the question did not stay in the sheet with the change`);
  await cancel();
  await question.getByRole('button', { name: 'Discard', exact: true }).click();
  await page.waitForTimeout(500);
  if (await page.locator('.ProseMirror .mo-site-block-card').count()) problems.push(`${label}: Discard inserted the block`);
  await insertVideo();
  await cancel();
  await question.getByRole('button', { name: 'Keep', exact: true }).click();
  await page
    .waitForSelector('.ProseMirror .mo-site-block-card', { timeout: 6000 })
    .catch(() => problems.push(`${label}: Keep did not insert the block`));
  await page.close();
}

async function checkImageTools(width, height = 800) {
  const phone = width < 600;
  const expanded = width >= 840;
  const label = `${width}px image tools`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page
    .locator('dialog[open] button', { hasText: /^Image(?! and text)/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  const sheet = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  if (!expanded)
    await sheet()
      .locator('button', { hasText: /^Skip$/ })
      .click({ timeout: 8000 });
  const image = page.locator('.ProseMirror .mo-site-picture .mo-site-block-card').first();
  await image.waitFor({ timeout: 8000 });
  await page.waitForTimeout(500);
  const closeSheet = async () => {
    await page
      .locator(
        'dialog[open] button[aria-label="Close"], dialog[open] button:text-is("Cancel"), .mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]',
      )
      .first()
      .click({ timeout: 3000 })
      .catch(() => {});
    await page.waitForTimeout(500);
  };
  await closeSheet();
  await image[phone ? 'tap' : 'click']();
  await page.waitForTimeout(900);
  const state = await page.evaluate(() => ({
    pressed: document.querySelector('.mo-site-picture .mo-site-block-card')?.getAttribute('aria-pressed'),
    tools: [...document.querySelectorAll('.mo-editor-tools-context button')].map(
      (b) => b.getAttribute('aria-label') || b.textContent.trim(),
    ),
    row: [...document.querySelectorAll('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row]')].map((b) =>
      b.getAttribute('aria-label'),
    ),
    open: !!document.querySelector('dialog[open], .mo-editor-side-sheet:not([hidden])'),
  }));
  if (state.pressed !== 'true') problems.push(`${label}: a tap on the image did not select it`);
  if (!state.open) problems.push(`${label}: a tap on the image did not open its sheet`);
  for (const name of ['Replace', 'Change image', 'Crop', 'Alt text', 'Delete', 'Remove'])
    if (state.tools.includes(name)) problems.push(`${label}: the text bar still has the image tool ${name}`);
  for (const name of ['Move up', 'Move down'])
    if (!state.row.includes(name)) problems.push(`${label}: the row has no ${name} (${state.row})`);
  const have = (await sheet().locator('button').allTextContents()).map((b) => b.trim());
  for (const name of ['Change image', 'Remove'])
    if (!have.some((b) => b.startsWith(name))) problems.push(`${label}: the image's sheet has no ${name} (${have.join(', ')})`);
  if (!(await sheet().getByLabel('Alt text').count())) problems.push(`${label}: the image's sheet has no Alt text field`);
  if (!phone || (await sheet().getByText('Aspect ratio').count())) {
    await sheet().getByText('Aspect ratio').first().click();
    await page.waitForTimeout(900);
    if (!(await page.locator('.mo-editor-crop-page[open]').count())) problems.push(`${label}: Aspect ratio did not open the crop view`);
    else {
      await page
        .locator('.mo-editor-crop-page[open]')
        .getByRole('button', { name: /^Back to/ })
        .first()
        .click();
      await page.waitForTimeout(500);
    }
  } else problems.push(`${label}: the image's sheet has no Aspect ratio row`);
  await sheet().getByRole('button', { name: 'Remove', exact: true }).click();
  await page.waitForTimeout(700);
  if (await page.locator('.ProseMirror .mo-site-picture').count()) problems.push(`${label}: Remove did not take the image out`);
  await pressTool(page, 'Undo', phone ? 'tap' : 'click');
  await page.waitForTimeout(500);
  if (!(await page.locator('.ProseMirror .mo-site-picture').count())) problems.push(`${label}: Undo did not bring the removed image back`);
  if (!phone) {
    for (const how of ['Close', 'Escape']) {
      await closeSheet();
      await image.click();
      await page.waitForTimeout(900);
      if (how === 'Escape') {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(600);
      } else await closeSheet();
      if (!(await image.evaluate((c) => document.activeElement === c)))
        problems.push(`${label}: after a tap and ${how} the focus is not on the image`);
      await page.keyboard.press('Delete');
      await page.waitForTimeout(400);
      if (await page.locator('.ProseMirror .mo-site-picture').count())
        problems.push(`${label}: Delete after a tap and ${how} did not remove the image`);
      await pressTool(page, 'Undo', 'click');
      await page.waitForTimeout(500);
      if (!(await page.locator('.ProseMirror .mo-site-picture').count()))
        problems.push(`${label}: Undo did not bring the image back after ${how}`);
    }
  }
  await page.close();
}
async function checkCropView(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px crop view`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page
    .locator('dialog[open] button', { hasText: /^Image(?! and text)/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  if (width < 840)
    await page
      .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
      .last()
      .locator('button', { hasText: /^Skip$/ })
      .click({ timeout: 8000 });
  const image = page.locator('.ProseMirror .mo-site-picture .mo-site-block-card').first();
  await image.waitFor({ timeout: 8000 });
  await page.waitForTimeout(800);
  if (await page.locator('.mo-editor-crop-page[open]').count())
    problems.push(`${label}: the crop view opened by itself after the image was picked`);
  const view = page.locator('.mo-editor-crop-page[open]');
  const how = phone ? 'tap' : 'click';
  const select = async () => {
    if (await page.locator('dialog[open].mo-editor-block-page, .mo-editor-side-sheet:not([hidden])').count()) return;
    await image[how]();
    await page.waitForTimeout(600);
  };
  const open = async () => {
    await select();
    await page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last().getByText('Aspect ratio').first()[how]();
    await view.waitFor({ timeout: 5000 });
    await page.waitForTimeout(500);
  };
  const back = () => view.getByRole('button', { name: 'Back to Image', exact: true });
  const zoom = () => view.locator('input[type=range]').inputValue().then(Number);
  const pictureBox = () => view.locator('.mo-editor-crop-view-image').boundingBox();
  const chip = (name) => view.locator('.mo-editor-crop-view-ratios').getByText(name, { exact: true });
  const asked = () => page.locator('dialog[open]').filter({ hasText: 'Keep your changes?' });

  const scroll0 = await page.evaluate(() => scrollY);
  await open();
  const start = await view.evaluate((d) => ({
    onPage: document.activeElement === d,
    styled: [...document.querySelectorAll(':focus-visible')].filter(
      (e) => getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e).boxShadow !== 'none',
    ).length,
  }));
  if (!start.onPage) problems.push(`${label}: the focus does not start on the crop page itself`);
  if (start.styled) problems.push(`${label}: an element has focus-visible styling when the crop page opens`);
  const kind = await view.evaluate(
    (d, vp) => {
      const r = d.getBoundingClientRect();
      return {
        fills: Math.abs(r.width - vp.w) < 1 && Math.abs(r.height - vp.h) < 1,
        title: d.querySelector('h1')?.textContent,
        bar: !!d.querySelector('header, .mo-app-bar'),
        dialogParts: !!d.querySelector('.mo-dialog.mo-is-basic, .mo-dialog__headline'),
        buttons: [...d.querySelectorAll('.mo-sheet__standard.mo-is-bottom button')].map((b) => b.textContent.trim()),
        area: d.querySelector('.mo-editor-crop-view-area').getBoundingClientRect().width,
      };
    },
    { w: width, h: height },
  );
  if (!kind.fills) problems.push(`${label}: the crop view is not as large as the window`);
  if (kind.dialogParts) problems.push(`${label}: the crop view is built of a dialog's parts, not a page`);
  if (kind.title !== 'Crop') problems.push(`${label}: the page's title is "${kind.title}", not Crop`);
  if (!(await view.getByRole('button', { name: 'Back to Image', exact: true }).count()))
    problems.push(`${label}: the page has no back arrow`);
  if (kind.buttons.join() !== (phone ? 'Save' : 'Cancel,Save'))
    problems.push(`${label}: the bottom bar has ${kind.buttons.join(', ')}, not ${phone ? 'Save' : 'Cancel, Save'}`);
  if (kind.area < Math.min(width - 48, 300)) problems.push(`${label}: the image area is only ${kind.area} dp wide`);
  const missing = await view.locator('[data-icon-missing]').evaluateAll((els) => els.map((e) => e.getAttribute('data-icon-missing')));
  if (missing.length) problems.push(`${label}: the crop view draws a missing icon (${missing})`);
  if (await view.locator('.mo-editor-crop-view-frame').count()) problems.push(`${label}: Original has a frame`);
  if (!(await view.locator('input[type=range]').isDisabled())) problems.push(`${label}: the slider is on for Original`);
  for (const name of ['Zoom in', 'Zoom out'])
    if (!(await view.getByRole('button', { name }).isDisabled())) problems.push(`${label}: ${name} is on for Original`);
  const whole = await view.evaluate((d) => {
    const a = d.querySelector('.mo-editor-crop-view-area').getBoundingClientRect();
    const i = d.querySelector('.mo-editor-crop-view-image').getBoundingClientRect();
    return { inside: i.left >= a.left - 0.5 && i.right <= a.right + 0.5 && i.top >= a.top - 0.5 && i.bottom <= a.bottom + 0.5 };
  });
  if (!whole.inside) problems.push(`${label}: Original does not show the whole image in the area`);
  const names = await view.locator('.mo-editor-crop-view-ratios > *').allTextContents();
  if (names.map((n) => n.trim()).join() !== 'Original,1:1,4:5,3:4,2:3,3:2,4:3,16:9')
    problems.push(`${label}: the aspect ratios are ${names.join(', ')}`);
  const row = await view.locator('.mo-editor-crop-view-ratios').evaluate((el) => ({
    scrolls: el.scrollWidth > el.clientWidth + 1,
    rows: new Set([...el.children].map((c) => Math.round(c.getBoundingClientRect().top))).size,
  }));
  if (phone && row.rows !== 1)
    problems.push(`${label}: the aspect ratios are in ${row.rows} rows below medium, not one that scrolls sideways`);
  if (!phone && row.scrolls)
    problems.push(`${label}: the aspect ratios scroll sideways from medium, where they wrap (${JSON.stringify(row)})`);
  await chip('3:2').click();
  await page.waitForTimeout(500);
  const frame = await view.locator('.mo-editor-crop-view-frame').evaluate((f) => {
    const s = getComputedStyle(f);
    const b = f.getBoundingClientRect();
    return { ratio: b.width / b.height, border: s.borderTopWidth, borderColor: s.borderTopColor, shadow: s.boxShadow };
  });
  if (Math.abs(frame.ratio - 1.5) > 0.02) problems.push(`${label}: the frame for 3:2 has the ratio ${frame.ratio}`);
  if (frame.border !== '2px' || !/ 0px 0px 0px 1px$/.test(frame.shadow))
    problems.push(`${label}: the frame has no 2 dp border with a 1 dp halo (${frame.border}, ${frame.shadow})`);
  if (frame.borderColor === frame.shadow.replace(/ 0px 0px 0px 1px$/, ''))
    problems.push(`${label}: the frame's border and halo are one colour`);
  const shade = await view.evaluate((d) => {
    const el = d.querySelector('.mo-editor-crop-view-shade');
    const i = d.querySelector('.mo-editor-crop-view-image').getBoundingClientRect();
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      same: Math.abs(r.x - i.x) < 1 && Math.abs(r.y - i.y) < 1 && Math.abs(r.width - i.width) < 1 && Math.abs(r.height - i.height) < 1,
      clip: getComputedStyle(el).clipPath,
      bg: getComputedStyle(el).backgroundColor,
    };
  });
  if (!shade) problems.push(`${label}: no scrim layer outside the frame`);
  else {
    if (!shade.same) problems.push(`${label}: the scrim layer is not the image's box (${JSON.stringify(shade)})`);
    if (!/polygon/.test(shade.clip)) problems.push(`${label}: the scrim layer has no hole for the frame (${shade.clip})`);
    if (/rgba?\(0, 0, 0, 0\)|transparent/.test(shade.bg))
      problems.push(`${label}: the scrim outside the frame is see-through (${shade.bg})`);
  }
  if ((await view.locator('.mo-editor-crop-view-area').evaluate((a) => getComputedStyle(a).backgroundColor)) !== 'rgba(0, 0, 0, 0)')
    problems.push(`${label}: the image area has a background of its own, not the page's`);
  const z1 = await zoom();
  if (Math.abs(z1 - 1) > 0.01) problems.push(`${label}: a new ratio does not start at zoom 1 (${z1})`);
  const before = await pictureBox();
  await view.locator('input[type=range]').focus();
  await page.keyboard.press('End');
  await page.waitForTimeout(300);
  if ((await zoom()) < 3.99) problems.push(`${label}: the slider's End key does not zoom to 4`);
  const after = await pictureBox();
  if (!(after.width > before.width * 3.5))
    problems.push(`${label}: zoom 4 does not make the image about 4 times as wide (${before.width} -> ${after.width})`);
  await view.getByRole('button', { name: 'Zoom out' }).click();
  await page.waitForTimeout(200);
  const out = await zoom();
  if (Math.abs(out - 3.75) > 0.02) problems.push(`${label}: Zoom out does not step the zoom down by a quarter (${out})`);
  await view.getByRole('button', { name: 'Zoom in' }).click();
  await view.getByRole('button', { name: 'Zoom in' }).click();
  if ((await zoom()) > 4.001) problems.push(`${label}: Zoom in goes past 4`);
  const area = await view.locator('.mo-editor-crop-view-area').boundingBox();
  const fbox = () => view.locator('.mo-editor-crop-view-frame').boundingBox();
  const f0 = await fbox();
  const p0 = await pictureBox();
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width / 2 - 60, area.y + area.height / 2 - 40, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  const f1 = await fbox();
  const p1 = await pictureBox();
  if (Math.abs(f1.x - f0.x) > 0.5 || Math.abs(f1.y - f0.y) > 0.5) problems.push(`${label}: the frame moved with the drag`);
  if (Math.abs(p1.x - (p0.x - 60)) > 2 || Math.abs(p1.y - (p0.y - 40)) > 2)
    problems.push(`${label}: a drag by (-60, -40) moved the image by (${p1.x - p0.x}, ${p1.y - p0.y})`);
  if (!(p1.x <= f1.x + 0.5 && p1.y <= f1.y + 0.5 && p1.x + p1.width >= f1.x + f1.width - 0.5 && p1.y + p1.height >= f1.y + f1.height - 0.5))
    problems.push(`${label}: the image leaves a gap in the frame after the drag`);
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width / 2 + 2000, area.y + area.height / 2 + 2000, { steps: 4 });
  await page.mouse.up();
  const p2 = await pictureBox();
  if (!(p2.x <= f1.x + 0.5 && p2.y <= f1.y + 0.5)) problems.push(`${label}: the image leaves a gap in the frame when dragged far`);
  await view.locator('.mo-editor-crop-view-image').evaluate((img) => {
    img.src =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="30"><rect width="40" height="30" fill="white"/></svg>',
      );
  });
  await page.waitForTimeout(400);
  const f3 = await fbox();
  const area3 = await view.locator('.mo-editor-crop-view-area').boundingBox();
  const cy = f3.y + f3.height / 2;
  const points = [
    [f3.x + f3.width / 2, cy],
    [f3.x + f3.width + 6, cy],
    [f3.x - 6, cy],
    [area3.x - 6, cy],
  ];
  const png = await page.screenshot();
  const [inside, shaded, blank, pageColour] = await page.evaluate(
    async ({ b64, points }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const g = canvas.getContext('2d');
      g.drawImage(img, 0, 0);
      return points.map(([x, y]) => [...g.getImageData(Math.round(x), Math.round(y), 1, 1).data].slice(0, 3));
    },
    { b64: png.toString('base64'), points },
  );
  if (!inside.every((c) => c > 250)) problems.push(`${label}: inside the frame the white test image is ${inside}, not white`);
  if (!shaded.every((c) => c > 60 && c < 230))
    problems.push(`${label}: outside the frame the image is ${shaded}, not darkened by the scrim`);
  if (blank.some((c, n) => Math.abs(c - pageColour[n]) > 3))
    problems.push(`${label}: the blank part of the stage is ${blank}, not the page's ${pageColour} (a grey strip)`);
  if (!phone) {
    const z = await zoom();
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(300);
    if (!((await zoom()) < z - 0.1)) problems.push(`${label}: the wheel does not zoom out`);
  } else {
    const cdp = await page.context().newCDPSession(page);
    const cx = area.x + area.width / 2;
    const cy = area.y + area.height / 2;
    await view.locator('input[type=range]').focus();
    await page.keyboard.press('Home');
    await page.waitForTimeout(200);
    const z = await zoom();
    const at = (d) => [
      { x: cx - d, y: cy, id: 1 },
      { x: cx + d, y: cy, id: 2 },
    ];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(30) });
    for (let d = 30; d <= 90; d += 15) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(d) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    if (!((await zoom()) > z * 2))
      problems.push(`${label}: a pinch that spreads the fingers three times does not zoom in (${z} -> ${await zoom()})`);
  }
  await view.getByRole('button', { name: 'Save', exact: true }).click();
  await page.waitForTimeout(700);
  if (await view.count()) problems.push(`${label}: Save did not close the crop view`);
  const stepAfter = await page.evaluate(() => ({
    sheet: history.state?.sheet,
    hash: location.hash,
    scroll: scrollY,
    text: document.querySelector('.ProseMirror')?.textContent,
  }));
  if (stepAfter.sheet === 'mo-editor-crop-view') problems.push(`${label}: the page's step is still in the history after Save`);
  if (Math.abs(stepAfter.scroll - scroll0) > 1)
    problems.push(`${label}: the editor is at ${stepAfter.scroll} after the crop view, it was at ${scroll0}`);
  if (stepAfter.hash !== '#new/pages' || !/Hello/.test(stepAfter.text ?? ''))
    problems.push(`${label}: the editor under the crop view was changed (${stepAfter.hash})`);
  if (phone && (await page.locator('dialog[open].mo-editor-block-page').count())) {
    await page.locator('dialog[open].mo-editor-block-page').getByRole('button', { name: 'Save', exact: true }).tap();
    await page.waitForTimeout(700);
  }
  const saved = await page.evaluate(() => {
    const box = document.querySelector('.ProseMirror .mo-site-picture .mo-site-picture__crop');
    return box && { box: box.getAttribute('style'), img: box.querySelector('img')?.getAttribute('style') };
  });
  if (!saved || !/aspect-ratio: 3 \/ 2/.test(saved.box ?? '') || !/translate\(-?\d/.test(saved.img ?? ''))
    problems.push(`${label}: Save did not cut the image to 3:2 with a crop (${JSON.stringify(saved)})`);
  await open();
  const chosen = await view
    .locator(
      '.mo-editor-crop-view-ratios [aria-pressed="true"], .mo-editor-crop-view-ratios [aria-checked="true"], .mo-editor-crop-view-ratios [data-selected]',
    )
    .allTextContents();
  if (!chosen.some((c) => c.includes('3:2'))) problems.push(`${label}: reopened, 3:2 is not the chosen ratio (${chosen})`);
  await chip('1:1').click();
  await page.waitForTimeout(300);
  await back().click();
  await asked()
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: closing the crop view with a change did not ask "Keep your changes?"`));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  if (!(await view.count())) problems.push(`${label}: Esc on the question did not stay in the crop view`);
  await back().click();
  await asked().getByRole('button', { name: 'Discard', exact: true }).click();
  await page.waitForTimeout(500);
  if (await view.count()) problems.push(`${label}: Discard did not close the crop view`);
  const still = await page.evaluate(() =>
    document.querySelector('.ProseMirror .mo-site-picture .mo-site-picture__crop')?.getAttribute('style'),
  );
  if (!/aspect-ratio: 3 \/ 2/.test(still ?? '')) problems.push(`${label}: Discard changed the image (${still})`);
  await open();
  await back().click();
  await page.waitForTimeout(400);
  if ((await asked().count()) || (await view.count())) problems.push(`${label}: closing the crop view with no change asked or stayed open`);
  await open();
  if ((await page.evaluate(() => history.state?.sheet)) !== 'mo-editor-crop-view')
    problems.push(`${label}: the page has no step of its own in the history`);
  await page.evaluate(() => history.back());
  await view
    .waitFor({ state: 'detached', timeout: 4000 })
    .catch(() => problems.push(`${label}: the browser's back did not leave the crop view`));
  if ((await page.evaluate(() => location.hash)) !== '#new/pages' || !(await page.locator('.ProseMirror').count()))
    problems.push(`${label}: the browser's back left the editor, not only the crop view`);
  await open();
  await chip('4:3').click();
  await page.evaluate(() => history.back());
  await asked()
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: the browser's back with a change did not ask "Keep your changes?"`));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  if (!(await view.count())) problems.push(`${label}: staying after the browser's back did not keep the crop view`);
  if ((await page.evaluate(() => history.state?.sheet)) !== 'mo-editor-crop-view')
    problems.push(`${label}: staying after the browser's back did not give the page its step back`);
  await back().click();
  await asked().getByRole('button', { name: 'Discard', exact: true }).click();
  await page.waitForTimeout(500);
  if ((await view.count()) || (await page.evaluate(() => history.state?.sheet)) === 'mo-editor-crop-view')
    problems.push(`${label}: Discard after the browser's back left the page open or its step in the history`);
  await select();
  const sheetOpen = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Alt text' }).count();
  if (!(await sheetOpen())) await pressTool(page, 'Edit', how);
  await page.waitForTimeout(700);
  const sheet = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Alt text' }).last();
  const rowItem = sheet.getByRole('button', { name: /Aspect ratio/ }).or(sheet.locator('li', { hasText: 'Aspect ratio' }));
  if (!(await rowItem.count())) problems.push(`${label}: the image sheet has no Aspect ratio row`);
  else {
    const text = (await sheet.locator('li', { hasText: 'Aspect ratio' }).first().textContent()) ?? '';
    if (!text.includes('3:2')) problems.push(`${label}: the Aspect ratio row does not say 3:2 (${text})`);
    if (/\bFormat\b/.test((await sheet.textContent()) ?? '')) problems.push(`${label}: the image sheet still says Format`);
    if (await sheet.locator('.mo-editor-crop-view-ratios, [role=radiogroup]').count())
      problems.push(`${label}: the image sheet still has the format chips`);
    await rowItem.first().click();
    await view.waitFor({ timeout: 4000 }).catch(() => problems.push(`${label}: the Aspect ratio row did not open the crop view`));
    await chip('1:1').click();
    await view.getByRole('button', { name: 'Save', exact: true }).click();
    await page.waitForTimeout(600);
    const next = (await sheet.locator('li', { hasText: 'Aspect ratio' }).first().textContent()) ?? '';
    if (!next.includes('1:1')) problems.push(`${label}: after Save in the crop view the row does not say 1:1 (${next})`);
    if (width >= 840) {
      await sheet.locator('[data-side-sheet-close]').click();
      await page.waitForTimeout(500);
      if (await asked().count()) problems.push(`${label}: closing the live image sheet asked "Keep your changes?"`);
    } else {
      await cancelOf(sheet).click();
      await asked()
        .waitFor({ timeout: 4000 })
        .catch(() => problems.push(`${label}: closing the image sheet after a new ratio did not ask`));
      await asked().getByRole('button', { name: 'Discard', exact: true }).click();
    }
  }
  await page.close();
}

async function checkAltLive(width, height = 800) {
  const label = `${width}px alt text in the live sheet`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const pics = () => page.locator('.ProseMirror .mo-site-picture .mo-site-block-card');
  const described = (n) => pics().nth(n).getAttribute('aria-description');
  const field = () => page.locator('.mo-editor-side-sheet:not([hidden])').getByLabel('Alt text');
  const shortSheet = () => page.locator('dialog[open]').filter({ hasText: 'Decorative image' });
  const focusedLabel = () =>
    page.evaluate(() => {
      const el = document.activeElement;
      return el?.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent.trim() : '';
    });
  const pickTile = async () => {
    await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
    await page.locator('dialog[open] [data-media-tile]').first().click();
    await field().waitFor({ timeout: 6000 });
    await page.waitForTimeout(600);
  };
  await pressInsert(page, 'click');
  await page
    .locator('dialog[open] button', { hasText: /^Image(?! and text)/ })
    .first()
    .click();
  await pickTile();
  if (await shortSheet().count()) problems.push(`${label}: the short alt text sheet opened from expanded, where the live sheet is`);
  if ((await pics().count()) !== 1) problems.push(`${label}: the image is not in the text at once (${await pics().count()} images)`);
  if ((await focusedLabel()) !== 'Alt text')
    problems.push(`${label}: the new image's live sheet does not have the Alt text field focused (${await focusedLabel()})`);
  await field().fill('A ringed planet');
  await page.waitForTimeout(500);
  if ((await described(0)) !== 'A ringed planet')
    problems.push(`${label}: the text typed is not on the image at once (${await described(0)})`);
  await pics().first().click();
  await page.waitForTimeout(900);
  if ((await field().inputValue()) !== 'A ringed planet')
    problems.push(`${label}: the live sheet shows "${await field().inputValue()}", not the image's text`);
  await field().fill('Saturn');
  await page.waitForTimeout(500);
  if ((await described(0)) !== 'Saturn') problems.push(`${label}: a text typed after the tap is not on the image (${await described(0)})`);
  await page.close();
}

async function checkAltSheet(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px alt text sheet`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const how = phone ? 'tap' : 'click';
  const sheet = () => page.locator('dialog[open]').filter({ hasText: 'Decorative image' }).last();
  const pics = () => page.locator('.ProseMirror .mo-site-picture .mo-site-block-card');
  const buttons = async () => (await sheet().locator('button').allTextContents()).map((b) => b.trim()).filter(Boolean);
  const pick = async () => {
    await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
    await page.locator('dialog[open] [data-media-tile]').first().click();
    await sheet().waitFor({ timeout: 6000 });
    await page.waitForTimeout(400);
  };
  const insert = async () => {
    await pressInsert(page, 'click');
    await page
      .locator('dialog[open] button', { hasText: /^Image(?! and text)/ })
      .first()
      .click();
    await pick();
  };
  const texts = () => pics().evaluateAll((els) => els.map((e) => e.getAttribute('aria-description') ?? ''));
  const at = async (text) => (await texts()).indexOf(text);
  const asked = () => page.locator('dialog[open]').filter({ hasText: 'Keep your changes?' });

  await insert();
  const first = await sheet().evaluate((d) => ({
    heading: d.querySelector('[role=heading], h1, h2, h3')?.textContent?.trim(),
    picture: !!d.querySelector('img'),
    crop: !!d.querySelector('[aria-label="Aspect ratio"], li'),
    field: !!d.querySelector('textarea, input[type=text]'),
  }));
  if (first.heading !== 'Alt text') problems.push(`${label}: the sheet after a pick is headed "${first.heading}", not Alt text`);
  if (!first.picture || !first.field) problems.push(`${label}: the alt text sheet has no picture or no field (${JSON.stringify(first)})`);
  if (first.crop) problems.push(`${label}: the alt text sheet has an Aspect ratio row (it is the image's full sheet?)`);
  const names = await buttons();
  if (!names.includes('Skip') || !names.includes('Save') || names.includes('Cancel') || names.includes('Insert'))
    problems.push(`${label}: the sheet after a pick has the buttons ${names.join(', ')}, not Skip and Save`);
  if (await page.locator('.mo-editor-crop-page[open]').count()) problems.push(`${label}: the crop view opened after the image was picked`);
  await sheet().getByLabel('Alt text').fill('A ringed planet');
  await sheet().getByRole('button', { name: 'Save', exact: true }).click();
  await pics().first().waitFor({ timeout: 6000 });
  await page.waitForTimeout(500);
  if ((await texts()).join('|') !== 'A ringed planet')
    problems.push(`${label}: Save did not put the text on the image (${(await texts()).join('|')})`);
  if (await page.locator('.ProseMirror .mo-site-picture .mo-site-picture__crop').count())
    problems.push(`${label}: a new image is not Original`);

  await leaveBlock(page);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await insert();
  const standard = await sheet().getByLabel('Alt text').inputValue();
  if (!standard) problems.push(`${label}: the sheet after a pick doesn't show the image's standard text`);
  await sheet().getByRole('button', { name: 'Skip', exact: true }).click();
  await page.waitForTimeout(600);
  if ((await pics().count()) !== 2) problems.push(`${label}: Skip did not keep the image (${await pics().count()} images)`);
  else if ((await texts()).join('|') !== `A ringed planet|${standard}`)
    problems.push(`${label}: Skip did not keep the image's standard text (${(await texts()).join('|')})`);
  await leaveBlock(page);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await insert();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  if ((await pics().count()) !== 3) problems.push(`${label}: Esc on the sheet did not keep the image (${await pics().count()} images)`);

  await pics()
    .nth(await at('A ringed planet'))
    [how]();
  await page.waitForTimeout(900);
  const own = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last().getByLabel('Alt text');
  if (!(await own.count())) problems.push(`${label}: a tap on the image did not open its sheet with an Alt text field`);
  else if ((await own.inputValue()) !== 'A ringed planet')
    problems.push(`${label}: the image's sheet shows "${await own.inputValue()}", not the image's text`);
  if (await page.locator('.mo-editor-tools button[aria-label="Alt text"]').count())
    problems.push(`${label}: the bar still has an Alt text tool`);
  await page.close();
}

async function checkBlockSettingsPane(width) {
  const label = `${width}px block settings`;
  const phone = width < 600;
  const single = width < 840;
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#block-settings'));
  const row = page.getByRole('button', { name: /^Buttons/ }).first();
  await row.waitFor({ timeout: 10_000 });
  const before = await panesOf(page);
  if (single !== !before.pane) problems.push(`${label}: before a block is chosen, ${before.pane ? 2 : 1} panes show`);
  if (!single && !/Choose a block/.test(before.text)) problems.push(`${label}: the empty details side says "${before.text}"`);
  await row.click();
  await page.waitForTimeout(500);
  const got = await page.evaluate(() => {
    const pane = document.querySelector('.mo-editor-split > section');
    const box = pane?.getBoundingClientRect();
    const first = [...document.querySelectorAll('main button, main [role=button]')]
      .find((b) => /^Buttons/.test(b.textContent.trim()))
      ?.getBoundingClientRect();
    return {
      pane: !!pane,
      dialogs: document.querySelectorAll('dialog[open]').length,
      close: !!pane?.querySelector('button[aria-label="Close"]'),
      clear: !!box && !!first && first.right <= box.left + 1,
    };
  });
  if (single) {
    if (got.pane || got.dialogs !== 1) problems.push(`${label}: in a single pane the details are not a sheet over the list`);
  } else {
    if (!got.pane) problems.push(`${label}: the block's details are not beside the list`);
    if (got.dialogs) problems.push(`${label}: a dialog is open over the page while the details are in the pane`);
    if (!got.close) problems.push(`${label}: the pane has no close button`);
    if (!got.clear) problems.push(`${label}: the list is covered by the pane`);
    const both = await panesOf(page);
    equalPanes(both, label);
    if (both.marked !== 1) problems.push(`${label}: ${both.marked} rows are marked as the chosen block`);
    if (!(await page.evaluate(() => document.activeElement?.matches('.mo-editor-split > section'))))
      problems.push(`${label}: choosing a block does not move the focus to its details`);
    await menuOverPanes(page, label);
    await page.setViewportSize({ width: 700, height: 900 });
    await page
      .locator('dialog[open]')
      .getByRole('heading', { name: 'Buttons' })
      .waitFor({ timeout: 5000 })
      .catch(() => problems.push(`${label}: a narrower window does not keep the chosen block's details`));
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    await page.locator('.mo-editor-split > section').focus();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    const closed = await panesOf(page);
    if (!closed.pane || closed.marked || !/Choose a block/.test(closed.text))
      problems.push(`${label}: closing the details does not leave an empty side (${JSON.stringify(closed)})`);
    if (!(await row.evaluate((e) => e === document.activeElement)))
      problems.push(`${label}: after the details closed, the focus did not go back to the row`);
  }
  await page.close();
}

async function checkLinkAndItemPanes(width) {
  const phone = width < 600;
  const label = `${width}px link and item panes`;
  const shown = (page) =>
    page.evaluate(() => ({
      pane: !!document.querySelector('aside.mo-editor-side-sheet:not([hidden])'),
      dialogs: document.querySelectorAll('dialog[open]').length,
    }));
  const expect = async (page, what) => {
    await page.waitForTimeout(700);
    const twice = await page.evaluate(() => {
      const seen = new Set();
      const twice = [];
      for (const e of document.querySelectorAll('[id]')) {
        if (seen.has(e.id)) twice.push(e.id);
        seen.add(e.id);
      }
      return twice;
    });
    if (twice.length) problems.push(`${label}: ${what} has the same id twice in the page (${twice.slice(0, 3).join(', ')})`);
    const got = await shown(page);
    if (phone) {
      if (got.pane || got.dialogs !== 1)
        problems.push(`${label}: ${what} is not the sheet from the bottom on a phone (${JSON.stringify(got)})`);
    } else {
      if (!got.pane) problems.push(`${label}: ${what} is not the pane beside the page`);
      if (got.dialogs) problems.push(`${label}: ${what} has a dialog open over the page`);
    }
  };
  const closeIt = async (page, what, opener) => {
    if (phone) return void (await page.keyboard.press('Escape'));
    await page.locator('aside.mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]').last().click();
    await page.waitForTimeout(500);
    if (await page.locator('aside.mo-editor-side-sheet:not([hidden])').count())
      problems.push(`${label}: the pane of ${what} did not close`);
    if (opener && !(await page.evaluate((sel) => document.activeElement?.matches(sel), opener)))
      problems.push(`${label}: after the pane of ${what} closed, the focus did not go back to what opened it`);
  };
  const open = async () => {
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site);
    return page;
  };
  let page = await open();
  await page.evaluate(() => (location.hash = '#company/social-media'));
  await page.getByRole('button', { name: 'Add link' }).first().waitFor({ timeout: 10_000 });
  await page.getByRole('button', { name: 'Add link' }).first().click();
  await expect(page, 'Add link');
  await closeIt(page, 'Add link', null);
  await page.close();
  if (!phone) {
    page = await open();
    await page.evaluate(() => (location.hash = '#new/pages'));
    await page.waitForSelector('.ProseMirror');
    await page.click('.ProseMirror');
    await page.keyboard.type('Hello world');
    await page.keyboard.press('ControlOrMeta+a');
    await page.waitForTimeout(400);
    const barLink = page.getByRole('button', { name: 'Link', exact: true });
    if (await barLink.count()) await barLink.first().click();
    else {
      await page.getByRole('button', { name: 'More', exact: true }).first().dispatchEvent('click');
      await page.locator('[role=menu][aria-label="More"] [role^=menuitem]').filter({ hasText: /^Link/ }).first().click();
    }
    await expect(page, 'the link of a text');
    await closeIt(page, 'the link of a text', null);
    await page.close();
    page = await open();
    await page.evaluate(() => (location.hash = '#new/pages'));
    await page.waitForSelector('.ProseMirror');
    await page.click('.ProseMirror');
    await page.keyboard.type('Hello world');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await pressInsert(page, 'click');
    await page.locator('dialog[open] button', { hasText: 'Add a video or calendar.' }).first().click();
    await page.waitForTimeout(700);
    await page.getByText('Hello world').first().dblclick();
    await page.waitForTimeout(400);
    const direct = page.getByRole('button', { name: 'Link', exact: true });
    if (await direct.count()) await direct.first().click();
    else {
      await page.getByRole('button', { name: 'More', exact: true }).first().dispatchEvent('click');
      await page.locator('[role=menu][aria-label="More"] [role^=menuitem]').filter({ hasText: /^Link/ }).first().click();
    }
    await page.waitForTimeout(700);
    const nested = await page.evaluate(() => {
      const shown = [...document.querySelectorAll('aside.mo-editor-side-sheet:not([hidden])')].filter(
        (a) => !a.closest('.hidden, .mo-hidden'),
      );
      return {
        shown: shown.length,
        title: shown[0]?.querySelector('.mo-is-side .mo-sheet__headline')?.textContent,
        back: !!shown[0]?.querySelector('[data-side-sheet-back]'),
      };
    });
    if (nested.shown !== 1 || nested.title !== 'Link' || !nested.back)
      problems.push(`${label}: the link over a block's pane is not the one pane shown with a back arrow (${JSON.stringify(nested)})`);
    await page.locator('aside.mo-editor-side-sheet:not([hidden]) [data-side-sheet-back]').first().click();
    await page.waitForTimeout(600);
    const back = await page.evaluate(() => {
      const shown = [...document.querySelectorAll('aside.mo-editor-side-sheet:not([hidden])')].filter(
        (a) => !a.closest('.hidden, .mo-hidden'),
      );
      return { shown: shown.length, title: shown[0]?.querySelector('.mo-is-side .mo-sheet__headline')?.textContent };
    });
    if (back.shown !== 1 || back.title === 'Link')
      problems.push(`${label}: Back does not show the block's pane again (${JSON.stringify(back)})`);
    await page.close();
  }
}

async function checkListAndRedirectPanes(width) {
  const phone = width < 600;
  const label = `${width}px list and redirect panes`;
  const expectIt = async (page, what) => {
    await page.waitForTimeout(700);
    const twice = await page.evaluate(() => {
      const seen = new Set();
      const twice = [];
      for (const e of document.querySelectorAll('[id]')) {
        if (seen.has(e.id)) twice.push(e.id);
        seen.add(e.id);
      }
      return twice;
    });
    if (twice.length) problems.push(`${label}: ${what} has the same id twice in the page (${twice.slice(0, 3).join(', ')})`);
    const got = await page.evaluate(() => ({
      pane: !!document.querySelector('aside.mo-editor-side-sheet:not([hidden])'),
      dialogs: document.querySelectorAll('dialog[open]').length,
    }));
    if (phone) {
      if (got.pane || got.dialogs !== 1) problems.push(`${label}: ${what} is not a dialog or a sheet on a phone (${JSON.stringify(got)})`);
    } else {
      if (!got.pane) problems.push(`${label}: ${what} is not the pane beside the page`);
      if (got.dialogs) problems.push(`${label}: ${what} has a dialog open over the page`);
    }
  };
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#seo/redirects/all'));
  await page.getByRole('button', { name: 'New redirect' }).first().click({ timeout: 10_000 });
  await expectIt(page, 'a new redirect');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  await page.evaluate(() => (location.hash = '#lists'));
  await page.getByRole('button', { name: 'New list' }).first().click({ timeout: 10_000 });
  await expectIt(page, 'the name of a new list');
  await page.locator('#new-list-name').fill('Team');
  await page.getByRole('button', { name: 'Create', exact: true }).first().click();
  await page.waitForFunction(() => location.hash.startsWith('#list/'), null, { timeout: 10_000 });
  await page.waitForTimeout(700);
  if (await page.locator('aside.mo-editor-side-sheet:not([hidden])').count())
    problems.push(`${label}: the pane of a new list is still open after Create`);
  await page.getByRole('button', { name: 'List menu' }).first().click({ timeout: 10_000 });
  await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
  await expectIt(page, "an own list's settings");
  await page.close();
}

async function checkVideoChangeLink(width, height = 800) {
  const phone = width < 600;
  const expanded = width >= 840;
  const label = `${width}px video change link`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, phone ? 'tap' : 'click');
  await page.locator('dialog[open] button', { hasText: 'Play a video from YouTube or Vimeo.' }).first().click();
  await page.waitForSelector('.mo-site-block-inline [data-field="title"]');
  await page.keyboard.type('My film');
  await page.waitForTimeout(300);
  const tap = (loc) => (phone ? loc.tap() : loc.click());
  await leaveBlock(page, phone ? 'tap' : 'click');
  await page.waitForTimeout(400);
  if (await page.locator('.mo-editor-tools-context button[aria-label="Change link"]').count())
    problems.push(`${label}: Change link is on the bar while the video is not selected`);
  await tap(page.locator('.mo-editor-inline-video-frame'));
  await page.waitForTimeout(700);
  if (await page.locator('.mo-site-block-inline .mo-editor-inline-list-slot').count())
    problems.push(`${label}: a slot is still drawn over the video frame`);
  const bar = await page.evaluate(() => ({
    tools: [...document.querySelectorAll('.mo-editor-tools-context button')].map(
      (b) => b.getAttribute('aria-label') || b.textContent.trim(),
    ),
    row: [...document.querySelectorAll('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row]')].map((b) =>
      b.getAttribute('aria-label'),
    ),
  }));
  if (bar.tools[0] !== 'Change link') problems.push(`${label}: the bar's first tool is "${bar.tools[0]}", not Change link (${bar.tools})`);
  if (!bar.row.some((n) => /settings|edit/i.test(n ?? ''))) await page.screenshot({ path: join(shots, `video-change-link-${width}.png`) });
  const sheetOpen = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  if (expanded) {
    if (!(await page.locator('.mo-editor-side-sheet:not([hidden])').count()))
      problems.push(`${label}: the tap did not open the video's sheet`);
  }
  await page.locator('.mo-editor-tools-context button[aria-label="Change link"]').first().click();
  await page.waitForTimeout(900);
  const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const focused = await page.evaluate(() => {
    const el = document.activeElement;
    return {
      label: el?.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent.trim() : null,
      selected: el && 'selectionStart' in el ? el.selectionEnd - el.selectionStart : -1,
      empty: !el?.value,
    };
  });
  if (focused.label !== 'Video link') problems.push(`${label}: Change link left the focus on "${focused.label}", not the Video link field`);
  await page.keyboard.type(url);
  await page.waitForTimeout(400);
  const typed = await page.evaluate(() => document.activeElement?.value);
  if (typed !== url) problems.push(`${label}: the Video link field has "${typed}" after typing`);
  const save = sheetOpen().locator('button', { hasText: /^(Save|Done)$/ });
  if (await save.count()) await save.first().click();
  await page.waitForTimeout(700);
  const kept = await page.evaluate(
    () =>
      document
        .querySelector(
          '.mo-site-block-inline iframe, .mo-site-block-inline [data-video], .mo-site-block-inline a[href*="youtu"], .mo-site-block-inline img',
        )
        ?.outerHTML.slice(0, 300) ?? '',
  );
  if (!kept.includes('dQw4w9WgXcQ')) problems.push(`${label}: the video does not show the new link (${kept})`);
  const stillSrc = () => page.locator('.mo-site-block-inline .mo-video__image img').first().getAttribute('src');
  if (!(await sheetOpen().getByText('Thumbnail', { exact: true }).count())) {
    await page.locator('.mo-editor-tools-context button[aria-label="Change link"]').first().click();
    await page.waitForTimeout(900);
  }
  const thumb = sheetOpen().getByText('Thumbnail', { exact: true });
  if (!(await thumb.count())) problems.push(`${label}: the video's sheet has no Thumbnail field`);
  else if (!has('src/data/files'))
    console.log(`${label}: the thumbnail is not chosen, the site has no images in its Library, which the demo has.`);
  else {
    await sheetOpen().locator('button', { hasText: 'Select image' }).first().click();
    await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
    await page.locator('dialog[open] [data-media-tile]').first().click();
    const use = page.locator('dialog[open]').getByRole('button', { name: /^(Use|Choose|Select)/ });
    if (await use.count()) await use.first().click();
    await page.waitForTimeout(900);
    const save2 = sheetOpen().locator('button', { hasText: /^(Save|Done)$/ });
    if (await save2.count()) await save2.first().click();
    await page.waitForTimeout(900);
    const src = await stillSrc();
    if (!src || hostOf(src) === 'i.ytimg.com' || src.includes('/_video/'))
      problems.push(`${label}: the frame draws "${src}", not the chosen thumbnail`);
    await page.screenshot({ path: join(shots, `video-thumbnail-${width}.png`) });
  }
  await page.close();
}

async function checkCarouselMultiAspect(width, height, scheme) {
  const label = `${width}px carousel multi-aspect ratio ${scheme}`;
  const compact = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: compact, isMobile: compact, colorScheme: scheme });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const root = page.locator('[data-carousel-layout="multi-aspect-ratio"]');
  await root
    .first()
    .waitFor({ timeout: 30_000 })
    .catch(() => problems.push(`${label}: the sample is not on the page`));
  if (!(await root.count())) return page.close();
  await root.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const m = await root.first().evaluate((el) => {
    const row = el.querySelector('[data-carousel-items]');
    const rs = getComputedStyle(row);
    const rr = row.getBoundingClientRect();
    const items = [...el.querySelectorAll('[data-carousel-item]')];
    const boxes = items.map((i) => i.getBoundingClientRect());
    const mask = items[0].querySelector('[data-carousel-mask]');
    return {
      sizes: boxes.map((b) => ({ w: b.width, h: b.height })),
      gaps: boxes.slice(1).map((b, i) => b.left - boxes[i].right),
      first: boxes[0].left - rr.left,
      padTop: parseFloat(rs.paddingTop),
      padBottom: parseFloat(rs.paddingBottom),
      padEnd: parseFloat(rs.paddingInlineEnd),
      snap: rs.scrollSnapType,
      radius: parseFloat(getComputedStyle(mask).borderTopLeftRadius),
      indicators: el.querySelectorAll('[data-carousel-indicator], [data-carousel-dot]').length,
      named: !!el.getAttribute('aria-label') && items.every((i) => !!i.getAttribute('aria-label')),
      rowName: !!row.getAttribute('aria-label'),
      scrolls: row.scrollWidth > row.clientWidth,
    };
  });
  const ratios = [16 / 9, 9 / 16, 1, 3 / 4];
  m.sizes.slice(0, 4).forEach((s, i) => {
    if (Math.abs(s.w / s.h - ratios[i]) > 0.02)
      problems.push(`${label}: item ${i + 1} is ${s.w.toFixed(1)}x${s.h.toFixed(1)}, not ${ratios[i].toFixed(3)} wide for its height`);
  });
  if (new Set(m.sizes.map((s) => Math.round(s.h))).size !== 1) problems.push(`${label}: the items are not all as high as the row`);
  if (isMaterialTheme() && m.gaps.some((g) => Math.abs(g - 8) > 0.5))
    problems.push(`${label}: the gap between items is ${m.gaps.map((g) => g.toFixed(1)).join(', ')}, not 8 (M3: 8dp between items)`);
  if (isMaterialTheme() && (m.padTop !== 8 || m.padBottom !== 8))
    problems.push(`${label}: padding above and below is ${m.padTop} and ${m.padBottom}, not 8 (M3: 8dp)`);
  const wantEnd = compact ? 16 : 0;
  if (isMaterialTheme() && m.padEnd !== wantEnd)
    problems.push(
      `${label}: the row has ${m.padEnd}px trailing padding, not ${wantEnd} (M3: only leading padding; on a phone the owner's 16 dp from the screen's edge)`,
    );
  if (isMaterialTheme() && m.radius !== 28) problems.push(`${label}: the item's corners are ${m.radius}px, not 28`);
  if (isMaterialTheme() && m.snap === 'none') problems.push(`${label}: the row does not snap, so it can rest between items`);
  if (isMaterialTheme() && m.indicators) problems.push(`${label}: it has a page indicator, which M3's carousel does not`);
  if (!m.named || !m.rowName) problems.push(`${label}: the carousel, its scroller or an item has no name for a screen reader`);
  if (!m.scrolls) problems.push(`${label}: the row does not scroll sideways (its items are cut off or all fit)`);
  if (isMaterialTheme() && compact && Math.abs(m.first - 16) > 1)
    problems.push(`${label}: the first item starts ${m.first}px in from the row's edge, not 16 (M3: leading padding 16dp)`);
  await root.first().evaluate((el) => (el.querySelector('[data-carousel-items]').scrollLeft = 0));
  await root.first().locator('[data-carousel-item]').first().focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const ring = await root.first().evaluate((el) => {
    const item = el.querySelector('[data-carousel-item]');
    const row = el.querySelector('[data-carousel-items]').getBoundingClientRect();
    const s = getComputedStyle(item);
    const r = item.getBoundingClientRect();
    const grow = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset);
    return {
      focused: document.activeElement === item,
      shown: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0,
      clipped: r.top - grow < row.top - 0.5 || r.bottom + grow > row.bottom + 0.5,
    };
  });
  if (!ring.focused) problems.push(`${label}: an item does not take the focus by Tab`);
  else if (!ring.shown) problems.push(`${label}: a focused item has no focus ring`);
  else if (ring.clipped) problems.push(`${label}: the focus ring of an item is clipped by the row`);
  await page.screenshot({ path: join(shots, `carousel-multi-aspect-${width}-${scheme}.png`) });
  await page.close();
}

async function checkFullScreenDialog(width, height) {
  const label = `${width}px full-screen dialog`;
  const compact = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: compact, isMobile: compact });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const opener = page.getByRole('button', { name: 'Open the full-screen dialog' });
  await opener.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: the sample is not on the page`));
  if (!(await opener.count())) return page.close();
  await opener.scrollIntoViewIfNeeded();
  await opener.click();
  const dialog = page.locator('dialog[open][aria-labelledby="mo-parts-full-screen-dialog"]');
  await dialog.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the dialog does not open`));
  if (!(await dialog.count())) return page.close();
  await page.waitForTimeout(500);
  const look = await dialog.evaluate((el) => {
    const box = (e) => {
      if (!e) return null;
      const r = e.getBoundingClientRect();
      const shown = getComputedStyle(e).display !== 'none' && r.width > 0;
      return { shown, left: r.left, right: r.right, top: r.top, width: r.width, height: r.height };
    };
    const root = el.querySelector('.mo-dialog');
    const names = (sel) => [...el.querySelectorAll(sel)].map((b) => b.getAttribute('aria-label') ?? b.textContent.trim());
    const focus = document.activeElement;
    return {
      kind: root.classList.contains('mo-is-full-screen'),
      dialog: box(el),
      header: box(el.querySelector('.mo-dialog__header')),
      close: box(el.querySelector('.mo-dialog__close')),
      dismiss: box(el.querySelector('.mo-dialog__dismiss button')),
      save: box(el.querySelector('.mo-dialog__action button')),
      headline: box(el.querySelector('.mo-dialog__headline')),
      radius: parseFloat(getComputedStyle(root).borderTopLeftRadius),
      buttons: names('button'),
      focusIn: el.contains(focus) && focus !== el,
      focusName: focus?.getAttribute?.('aria-label') ?? focus?.textContent?.trim(),
      vw: innerWidth,
      vh: innerHeight,
      sideways: document.documentElement.scrollWidth > innerWidth,
    };
  });
  if (!look.kind) problems.push(`${label}: the dialog is not the full-screen kind`);
  if (look.sideways) problems.push(`${label}: the page scrolls sideways with the dialog open`);
  if (!look.focusIn) problems.push(`${label}: the focus is not on a control of the dialog (M3: the first interactive element)`);
  if (compact) {
    const d = look.dialog;
    if (Math.abs(d.width - look.vw) > 1 || Math.abs(d.height - look.vh) > 1)
      problems.push(`${label}: on a phone it fills the screen: ${Math.round(d.width)}x${Math.round(d.height)} of ${look.vw}x${look.vh}`);
    if (look.radius !== 0) problems.push(`${label}: the container's corners are ${look.radius}px, not 0`);
    if (Math.round(look.header.height) !== 56) problems.push(`${label}: the header is ${look.header.height}px high, not 56`);
    if (!look.close.shown || !look.save.shown) problems.push(`${label}: the close icon and Save must show in the header`);
    if (look.dismiss.shown) problems.push(`${label}: Cancel is shown below 600 dp (the close icon is the dismissal)`);
    if (look.focusName !== 'Close') problems.push(`${label}: the focus is on "${look.focusName}", not the close icon (the first control)`);
    if (look.headline.left < look.close.right - 1) problems.push(`${label}: the headline is not after the close icon`);
    if (look.save.right > look.vw - 11) problems.push(`${label}: Save stands too near the screen's edge`);
  } else {
    const d = look.dialog;
    if (d.width > 35 * 16 + 1 || Math.abs((d.left + d.right) / 2 - look.vw / 2) > 2)
      problems.push(`${label}: from 600 dp it is the basic dialog in the middle, at most 560 dp (35rem): ${Math.round(d.width)} wide`);
    if (isMaterialTheme() && look.radius !== 28) problems.push(`${label}: the basic dialog's corners are ${look.radius}px, not 28`);
    if (look.close.shown) problems.push(`${label}: the close icon is shown from 600 dp (a basic dialog has none)`);
    if (!look.dismiss.shown || !look.save.shown) problems.push(`${label}: Cancel and Save must show at the end of the basic dialog`);
    else if (look.dismiss.left > look.save.left || look.save.right > d.right)
      problems.push(`${label}: Save is the last action, inside the dialog`);
  }
  await page.screenshot({ path: join(shots, `full-screen-dialog-${width}.png`) });
  await page.keyboard.press('Escape');
  await page
    .locator('dialog[open][aria-labelledby="mo-parts-full-screen-dialog"]')
    .waitFor({ state: 'detached', timeout: 3000 })
    .catch(() => problems.push(`${label}: Escape does not close it`));
  await page.close();
}

async function openPageEditor(page, opened, answerTo = () => undefined) {
  await page.route(`${site}/api/content/documents`, (r) => {
    const { action, page: sent } = JSON.parse(r.request().postData());
    const answer = answerTo(action, sent) ?? (action === 'redirects' ? { pages: [] } : opened);
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(answer) });
  });
  await page.evaluate((at) => (location.hash = `#page-editor${at}`), opened.page.url);
  await page.frameLocator('iframe').locator('[contenteditable="true"]').first().waitFor();
}

async function checkPublishing(width, height) {
  const label = `${width}px publishing a page`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (phone) {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34 } });
  }
  await openEditor(page, site);
  const url = '/opening-hours/';
  const opened = {
    page: {
      '@type': 'WebPage',
      '@id': 'hours',
      url,
      name: 'Opening hours',
      text: 'We open at nine.',
      dateModified: '2026-12-01T09:00:00.000Z',
    },
    rows: [],
    status: 'changed',
    shells: ['/about/'],
  };
  const asked = [];
  await openPageEditor(page, opened, (action) => {
    asked.push(action);
    return action === 'publish' ? { ...opened, status: 'published' } : undefined;
  });
  const publish = page.locator('.mo-app-bar').getByRole('button', { name: 'Publish', exact: true });
  const dialog = page.locator('dialog[open]');
  const typed = page.locator('iframe').first().contentFrame().locator('[contenteditable="true"]').last();
  await typed.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Draft only.');
  await page.getByRole('tab', { name: 'Published', exact: true }).click();
  await page.locator('[role="tab"][aria-selected="true"]', { hasText: 'Published' }).waitFor();
  const website = page.locator('iframe').last().contentFrame().locator('main');
  await website.waitFor();
  for (const key of ['Control+z', 'Control+s']) await page.keyboard.press(key);
  const canChange = await page.locator('button:enabled:not([role="tab"])').filter({ visible: true }).count();
  if (canChange || (await website.locator('[contenteditable="true"]').count()) || asked.includes('save'))
    problems.push(`${label}: the published version can be changed`);
  if ((await website.innerText()).includes('Draft only.')) problems.push(`${label}: Published shows the draft`);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(400);
  const draft = page.getByRole('tab', { name: 'Draft', exact: true });
  if ((await draft.getAttribute('aria-selected')) === 'true' || !(await draft.evaluate((tab) => tab === document.activeElement)))
    problems.push(`${label}: an arrow key opens a version that has to load`);
  if (!(await page.locator('[role="tabpanel"][tabindex="0"]').count())) problems.push(`${label}: the keyboard can't reach Published`);
  await page.keyboard.press('Enter');
  if (!(await typed.innerText()).includes('Draft only.')) problems.push(`${label}: the draft lost its text beside Published`);
  if (phone) {
    const way = (name) => dialog.first().locator('.mo-button-group').getByRole('button', { name, exact: true });
    const time = dialog.first().locator('input[id$="-publish-time"]');
    await publish.click();
    await way('Schedule').click();
    await time.fill('09:30');
    await time.blur();
    const typed = await time.inputValue();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    if (await dialog.last().getByRole('button', { name: 'Discard', exact: true }).count())
      await dialog.last().getByRole('button', { name: 'Cancel', exact: true }).click();
    else {
      problems.push(`${label}: closing dropped a time without a date without a question`);
      return page.close();
    }
    await way('Publish').click();
    await dialog.first().locator('.mo-dialog__actions button').last().click();
    await page.waitForTimeout(400);
    if (asked.includes('publish')) problems.push(`${label}: a time without a date was dropped without a question`);
    else {
      await dialog.last().getByRole('button', { name: 'Cancel', exact: true }).click();
      if (!typed || (await time.inputValue()) !== typed) problems.push(`${label}: the time typed under Schedule is gone`);
      await way('Publish').click();
      await dialog.first().locator('.mo-dialog__actions button').last().click();
      await dialog.last().getByRole('button', { name: 'Discard', exact: true }).click();
    }
  } else {
    await page.getByRole('button', { name: 'More ways to publish' }).click();
    const ways = await page.getByRole('menuitem').allInnerTexts();
    if (ways.map((way) => way.trim()).join() !== 'Schedule,Unpublish') problems.push(`${label}: the menu beside Publish has ${ways}`);
    await page.keyboard.press('Escape');
    await publish.click();
  }
  await page.waitForTimeout(600);
  if (asked.filter((action) => action === 'publish').length !== 1) problems.push(`${label}: the page was not published once (${asked})`);
  if (await dialog.count()) problems.push(`${label}: a dialog is still open after publishing`);
  await typed.click();
  await page.keyboard.press('Shift+Home');
  await page.locator('.mo-toolbar.mo-is-floating').waitFor();
  const message = await page.locator('.mo-snackbar').last().boundingBox();
  const bars = await page
    .locator(phone ? '.mo-toolbar' : '.mo-toolbar.mo-is-docked')
    .filter({ visible: true })
    .all();
  if (bars.length !== (phone ? 2 : 1)) problems.push(`${label}: ${bars.length} toolbars are at the bottom`);
  for (const bar of bars) {
    const { y } = await bar.boundingBox();
    if (!(message && message.y + message.height + 16 <= y))
      problems.push(`${label}: the message ends at ${message && message.y + message.height} px, and the toolbar starts at ${y} px`);
  }
  if (phone) {
    await publish.click();
    const ways = await dialog.first().locator('.mo-button-group button').allInnerTexts();
    if (ways.map((way) => way.trim()).join() !== 'Publish,Schedule,Unpublish')
      problems.push(`${label}: with nothing new, the ways are ${ways}`);
    else if (await dialog.first().locator('.mo-dialog__actions button').last().isEnabled())
      problems.push(`${label}: nothing new can be published`);
  }
  await page.close();
}

async function checkEditorPageBlocks(width) {
  const label = `${width}px blocks in the page editor`;
  const page = await browser.newPage({ viewport: { width, height: 800 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await openEditor(page, site);
  const photos = ['saturn', 'earth-from-space', 'andromeda'].map((name, i) => ({
    '@type': 'ListItem',
    '@id': name,
    position: i + 1,
    item: { '@type': 'ImageObject', contentUrl: `/images/uploads/2026/10/${name}.webp`, description: name, keywords: [name] },
  }));
  const opened = {
    page: {
      '@type': 'WebPage',
      '@id': 'photos',
      url: '/photos/',
      name: 'Photos',
      text: 'Our photos.\n\n::block{#browse}\n\n::block{#shapes}\n\n::block{#empty}\n\n::block{#broken}\n\n::block{#table}\n\n::block{#slides}\n\n::block{#posts}\n\n::block{#cards}',
      dateModified: '2026-12-01T09:00:00.000Z',
    },
    rows: [
      { '@type': 'ItemList', '@id': 'browse', componentType: 'MultiBrowseCarousel', itemListElement: photos },
      { '@type': 'ItemList', '@id': 'shapes', componentType: 'UncontainedMultiAspectRatioCarousel', itemListElement: photos },
      { '@type': 'ItemList', '@id': 'cards', componentType: 'FilledCard', filterBy: 'keywords', itemListElement: photos },
      { '@type': 'ItemList', '@id': 'empty', componentType: 'Steps', itemListElement: [] },
      { '@type': 'ItemList', '@id': 'table', componentType: 'DataTable', itemListElement: [] },
      { '@type': 'ItemList', '@id': 'slides', componentType: 'MultiBrowseCarousel', itemListElement: [] },
      { '@type': 'ItemList', '@id': 'posts', componentType: 'StandardList', entryMode: 'dynamic', source: '/blog/', numberOfItems: 3 },
      {
        '@type': 'ItemList',
        '@id': 'broken',
        componentType: 'FilledCard',
        itemListElement: [{ '@type': 'ListItem', '@id': 'wrong', position: 1, item: { '@type': 'Thing', name: { text: 'Wrong' } } }],
      },
    ],
    status: 'changed',
    shells: ['/blocks/carousel/'],
  };
  const footerCarousel = await page.evaluate(async () => {
    const shell = new DOMParser().parseFromString(await (await fetch('/blocks/carousel/')).text(), 'text/html');
    shell
      .querySelector('footer')
      .append(shell.querySelector('[data-carousel-layout="multi-browse"]').closest('[data-carousel-frame]').cloneNode(true));
    shell.querySelectorAll('.mo-is-multi-aspect .mo-carousel-item__media > .mo-image-frame > img').forEach((img) => {
      img.removeAttribute('width');
      img.parentElement.replaceWith(img);
    });
    shell.querySelectorAll('.mo-is-multi-aspect [style]').forEach((el) => el.removeAttribute('style'));
    return `<!doctype html>${shell.documentElement.outerHTML}`;
  });
  await page.route(`${site}/blocks/carousel/`, (r) => r.fulfill({ contentType: 'text/html', body: footerCarousel }));
  await openPageEditor(page, opened, (action, sent) => (action === 'save' ? { ...opened, page: sent } : undefined));
  const frame = page.frameLocator('iframe');
  await frame.locator('[contenteditable="true"] [data-carousel]').first().waitFor();
  await page.waitForTimeout(400);
  const laidOut = await frame.locator('footer [data-carousel-item]').first().getAttribute('style');
  if (!laidOut?.includes('--mo-comp-carousel-mask')) problems.push(`${label}: a carousel in the footer has no layout`);
  const shape = frame.locator('.mo-is-multi-aspect [data-carousel-item]').first();
  await shape.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const own = await shape.boundingBox();
  if (!(own.width > own.height * 1.2))
    problems.push(`${label}: a wide photo is ${own.width} by ${own.height} px in a multi-aspect carousel`);
  const mask = await frame.locator('[data-carousel-mask]').first().boundingBox();
  if (!(mask?.width > 40)) problems.push(`${label}: the first photo of a carousel is ${mask?.width} px wide`);
  if (!(await frame.locator('[data-carousel-show-all]').first().isVisible()))
    problems.push(`${label}: Show all is missing under the carousel`);
  if (!(await frame.locator('[data-filter-chips]').isVisible())) problems.push(`${label}: the filter above the cards is missing`);
  const blocks = frame.locator('.mo-editor-block-select');
  for (const [name, about] of [
    ['Steps', 'Fill in'],
    ['Cards', 'must be text'],
    ['Table', ''],
    ['Carousel', ''],
    ['List', 'The website fills in this block'],
  ]) {
    const card = frame.locator('[contenteditable="true"] > .mo-outlined-card', { hasText: name });
    const text = (await card.count()) === 1 ? await card.innerText() : '(no card)';
    if (!text.includes(about)) problems.push(`${label}: a block that can't be shown says "${text}", not "${about}"`);
  }
  const choose = async (action) => {
    await blocks.first().click({ position: { x: 100, y: 20 } });
    await page.getByRole('toolbar', { name: '1 block selected' }).getByRole('button', { name: 'More', exact: true }).click();
    await page.getByRole('menuitem', { name: action }).click();
  };
  const expectBlocks = async (count, after) => {
    await page.waitForTimeout(200);
    const found = await blocks.count();
    if (found !== count) problems.push(`${label}: ${found} blocks after ${after}, not ${count}`);
  };
  const undo = page.getByRole('button', { name: 'Undo', exact: true });
  await choose('Remove');
  await page.getByRole('dialog').getByRole('button', { name: 'Remove', exact: true }).click();
  await expectBlocks(7, 'Remove');
  await undo.click();
  await expectBlocks(8, 'Undo brings the removed block back');
  await choose('Duplicate');
  await expectBlocks(9, 'Duplicate');
  const copied = page.waitForRequest((r) => r.postDataJSON?.()?.action === 'save');
  await page.keyboard.press('ControlOrMeta+s');
  const { page: saved, rows } = (await copied).postDataJSON();
  const sent = rows.filter((row) => row['@type'] === 'ItemList').map((row) => row['@id']);
  if (sent.length !== 1 || !saved.text.includes(`::block{#browse}\n\n::block{#${sent[0]}}`))
    problems.push(`${label}: a save sends the blocks ${sent.join(', ') || '(none)'} for a duplicated one`);
  await undo.click();
  const savedAfter = async (key) => {
    await page.keyboard.press(`ControlOrMeta+${key}`);
    await page.waitForTimeout(400);
    const save = page.waitForRequest((r) => r.postDataJSON?.()?.action === 'save', { timeout: 5000 });
    await page.keyboard.press('ControlOrMeta+s');
    return (await save).postDataJSON();
  };
  await choose('Cut');
  await expectBlocks(7, 'Cut');
  const moved = await savedAfter('v');
  if (!moved.page.text.endsWith('::block{#cards}\n\n::block{#browse}'))
    problems.push(`${label}: after Cut and Paste the text is ${moved.page.text}`);
  await blocks.first().click({ position: { x: 100, y: 20 } });
  await page.keyboard.press('ControlOrMeta+c');
  const pasted = await savedAfter('v');
  const copyOf = (type) => pasted.rows.find((row) => row.componentType === type && !['browse', 'shapes'].includes(row['@id']))?.['@id'];
  const copies = ['UncontainedMultiAspectRatioCarousel', 'MultiBrowseCarousel'].map((type) => `::block{#${copyOf(type)}}`);
  if (pasted.page.text !== [moved.page.text, ...copies].join('\n\n'))
    problems.push(`${label}: after Copy and Paste of two blocks the text is ${pasted.page.text}`);
  await undo.click();
  await undo.click();
  await undo.click();
  await expectBlocks(8, 'Undo of Paste and Cut');
  const insert = async (type) => {
    await page.getByRole('button', { name: 'Insert', exact: true }).click();
    await page.locator('dialog[open] .mo-list__item-headline:visible', { hasText: new RegExp(`^${type}$`) }).click();
    return page.locator('dialog[open], .mo-editor-side-sheet').last();
  };
  await blocks.first().click({ position: { x: 100, y: 20 } });
  const list = await insert('Expandable list');
  await list.getByRole('button', { name: 'Add row', exact: true }).click();
  const answer = list.locator('[contenteditable="true"]').first();
  await answer.click();
  await page.keyboard.type('Cut this');
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('ControlOrMeta+x');
  await expectBlocks(8, 'Cut in the form of a new block');
  if ((await answer.innerText()).trim()) problems.push(`${label}: Cut in the form of a new block leaves its words`);
  await list.getByRole('button', { name: /^(Close|Back to .+)$/ }).click();
  await page.getByRole('button', { name: 'Discard', exact: true }).click();
  await answer.waitFor({ state: 'detached' });
  await page.keyboard.press('Escape');
  const form = await insert('Search');
  await form.getByRole('textbox', { name: /^Hint text/ }).fill('Search the photos');
  await form.getByRole('button', { name: 'Insert', exact: true }).click();
  await expectBlocks(9, 'Insert');
  const shown = await page.locator('iframe').first().contentFrame().locator('.mo-search').last().boundingBox();
  if (!(shown?.y > 0 && shown.y < 400)) problems.push(`${label}: an inserted block is ${shown?.y} px from the top of an 800 px screen`);
  const inserted = page.waitForRequest((r) => r.postDataJSON?.()?.action === 'save');
  await page.keyboard.press('ControlOrMeta+s');
  const { page: withSearch, rows: added } = (await inserted).postDataJSON();
  const search = added.find((row) => row.name === 'Search the photos');
  if (!search || !withSearch.text.endsWith(`::block{#cards}\n\n::block{#${search['@id']}}`))
    problems.push(`${label}: a save sends ${JSON.stringify(added)} for an inserted block, in the text ${withSearch.text}`);
  await undo.click();
  await page.getByRole('tab', { name: 'Published', exact: true }).click();
  const website = page.locator('iframe').nth(1).contentFrame();
  await website.locator('[data-carousel-show-all]').first().waitFor();
  const published = await website.locator('[data-carousel-mask]').first().boundingBox();
  if (!(published?.width > 40)) problems.push(`${label}: under Published, the first photo of a carousel is ${published?.width} px wide`);
  await page.goto(`${site}/blocks/carousel/`);
  const photo = page.locator('.mo-is-multi-aspect [data-carousel-item]:has(img)').first();
  await photo.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const onSite = await photo.boundingBox();
  const ratio = await photo.locator('img').evaluate((img) => img.naturalWidth / img.naturalHeight);
  if (Math.abs(onSite.width / onSite.height - Math.min(16 / 9, Math.max(9 / 16, ratio))) > 0.02)
    problems.push(`${label}: on the site, a photo without a size is ${onSite.width} by ${onSite.height} px in a multi-aspect carousel`);
  await page.goto(`${site}/editor/`);
  await page.waitForFunction(() => document.querySelectorAll('a[href^="#"]').length > 3);
  const other = {
    page: { ...opened.page, '@id': 'more', url: '/more/', name: 'More', text: '::block{#chips}' },
    rows: [{ ...opened.rows[2], '@id': 'chips' }],
    status: 'changed',
    shells: ['/blocks/carousel/'],
  };
  await openPageEditor(page, other, (action, sent) => (action === 'save' ? { ...other, page: sent } : undefined));
  await choose('Paste');
  await expectBlocks(3, 'Paste on another page');
  const sentTo = page.waitForRequest((r) => r.postDataJSON?.()?.action === 'save', { timeout: 5000 });
  await page.keyboard.press('ControlOrMeta+s');
  const { page: another, rows: brought } = (await sentTo).postDataJSON();
  const carousels = brought.filter(({ componentType }) => componentType?.endsWith('Carousel')).map((row) => row['@id']);
  const lines = ['chips', ...carousels].map((id) => `::block{#${id}}`).join('\n\n');
  if (carousels.length !== 2 || carousels.some((id) => ['browse', 'shapes'].includes(id)) || another.text !== lines)
    problems.push(`${label}: Paste on another page saves ${another.text}, with the blocks ${carousels.join(', ')}`);
  await page.close();
}

async function checkEditorBlockSettings(width) {
  const label = `${width}px a block's settings in the page editor`;
  const page = await browser.newPage({ viewport: { width, height: 800 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const rowOf = (componentType, name, dateModified) => ({
    '@type': 'ItemList',
    '@id': 'cards',
    componentType,
    dateModified,
    itemListElement: [{ '@type': 'ListItem', '@id': 'card', position: 1, item: { '@type': 'Thing', '@id': 'thing', name } }],
  });
  const openedWith = (row) => ({
    page: {
      '@type': 'WebPage',
      '@id': 'offers',
      url: '/offers/',
      name: 'Offers',
      text: 'First.\n\n::block{#cards}\n\nLast.\n\n::block{#find}',
      dateModified: '2026-12-01T09:00:00.000Z',
    },
    rows: [row, { '@type': 'SearchAction', '@id': 'find', componentType: 'SearchBar', name: 'Find' }],
    status: 'changed',
    shells: ['/blocks/cards/'],
  });
  const wrong = rowOf('FilledCard', 'One', '2026-12-01T09:00:00.000Z');
  wrong.itemListElement.push({
    '@type': 'ListItem',
    '@id': 'nameless',
    position: 2,
    item: { '@type': 'Thing', '@id': 'nobody', description: 'No heading' },
  });
  let stored = openedWith(wrong);
  let fails = false;
  let newId = '';
  let isLost = false;
  const saves = [];
  await openPageEditor(page, stored, (action) => (action === 'redirects' ? undefined : stored));
  await page.route(`${site}/api/content/documents`, (r) => {
    const { action, page: sent, rows, blocks } = JSON.parse(r.request().postData());
    if (isLost && action === 'open') return r.abort();
    if (action !== 'save') return r.fallback();
    saves.push({ page: sent, rows, blocks });
    if (fails) {
      fails = false;
      return r.fulfill({ status: 409, contentType: 'application/json', body: '{"error":"conflict"}' });
    }
    const made = rows.map((row) => ({ ...row, dateModified: `2026-12-02T09:00:0${saves.length}.000Z` }));
    stored = { ...stored, page: sent, rows: [...made, ...stored.rows.filter((row) => !made.some((m) => m['@id'] === row['@id']))] };
    if (newId) stored = JSON.parse(JSON.stringify(stored).replace(/"cards"|(?<=#)cards(?=})/g, (id) => id.replace('cards', newId)));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify(stored) });
  });
  const frame = page.frameLocator('iframe');
  const block = frame.locator('[data-block="cards"]');
  const button = (name) => page.getByRole('button', { name, exact: true }).first();
  const panel = page.locator('dialog[open], .mo-editor-side-sheet').last();
  const shown = async (variant, name, after) => {
    await frame
      .locator(`.mo-${variant}-card`, { hasText: name })
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: ${after}, the page doesn't show "${name}" in the ${variant} variant`));
  };
  const choose = (variant) =>
    panel
      .locator('label, button', { hasText: new RegExp(`${variant}$`) })
      .locator('visible=true')
      .first()
      .click();
  const openPanel = async () => {
    await button('Settings').click();
    await panel.waitFor();
    await page.waitForTimeout(400);
    const size = await panel.evaluate((el) => el.offsetWidth);
    if (width >= 600 && size !== 360) problems.push(`${label}: Settings is ${size} px wide, not 360`);
  };
  const selected = page.getByRole('toolbar', { name: '1 block selected' });
  const openSettings = async () => {
    if (!(await selected.count())) await block.click({ position: { x: 100, y: 20 } });
    if (!(await panel.count())) await openPanel();
  };
  const excerpt = panel.getByLabel('Excerpt', { exact: true });
  const tabsAre = async (names, after) => {
    await page.waitForTimeout(200);
    const tabs = await panel
      .getByRole('tab')
      .evaluateAll((all) => all.map((el) => el.textContent + (el.ariaSelected === 'true' ? '*' : '')));
    if (`${tabs}` !== names) problems.push(`${label}: ${after}, the tabs in Settings are ${tabs}, not ${names}`);
    const wide = await panel.evaluate((el) =>
      [...el.querySelectorAll('*')]
        .filter((each) => getComputedStyle(each).overflowX === 'auto' && each.scrollWidth > each.clientWidth)
        .map(({ className, clientWidth, scrollWidth }) => `${className} ${scrollWidth}/${clientWidth}px`),
    );
    if (wide.length) problems.push(`${label}: ${after}, Settings scrolls sideways: ${wide}`);
  };
  const close = async () => {
    await panel.getByRole('button', { name: 'Close', exact: true }).click();
    await panel.waitFor({ state: 'detached' });
  };
  const openSteps = async () => {
    await button('Insert').click();
    await page
      .locator('dialog[open]', { hasText: 'Steps' })
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: Insert doesn't open`));
    await page.waitForTimeout(400);
    await page.locator('dialog[open]').getByText('Steps', { exact: true }).click();
    await button('Add step').waitFor();
    await page.waitForTimeout(400);
    const size = await panel.evaluate((el) => el.offsetWidth);
    const expected = width >= 840 ? 360 : width / 2;
    if (width >= 600 && size !== expected) problems.push(`${label}: the form of a new block is ${size} px wide, not ${expected}`);
  };
  const save = async () => {
    const answer = page.waitForResponse((r) => r.request().postDataJSON?.()?.action === 'save');
    await page.keyboard.press('ControlOrMeta+s');
    await answer;
    await page.waitForTimeout(600);
  };
  await block.waitFor({ state: 'attached' });
  await page.waitForTimeout(400);
  const problem = frame.locator('.mo-outlined-card', { hasText: 'Cards 2 › Heading' });
  if (!(await frame.locator('.mo-filled-card', { hasText: 'No heading' }).isVisible()) || !(await problem.isVisible()))
    problems.push(`${label}: a block with a card without a heading doesn't show both the cards and the problem`);
  if ((await frame.locator('.mo-outlined-card', { hasText: 'Fill in' }).count()) > 1)
    problems.push(`${label}: a field that is filled in by default shows as a problem`);
  await openPanel();
  await tabsAre('Page*', 'with nothing selected');
  await excerpt.pressSequentially('Good offers');
  await close();
  await button('Undo').click();
  await openPanel();
  if (await excerpt.inputValue()) problems.push(`${label}: Undo leaves "${await excerpt.inputValue()}" as the excerpt`);
  await close();
  await button('Redo').click();
  await openSettings();
  await tabsAre('Page,Block*', 'with a block selected');
  await panel.getByRole('tab', { name: 'Page', exact: true }).click();
  await close();
  await openSettings();
  await tabsAre('Page,Block*', 'opened again after a click on Page');
  const isModal = (await page.locator('dialog:modal').count()) > 0;
  if (isModal !== width < 840) problems.push(`${label}: the settings are ${isModal ? '' : 'not '}modal`);
  await choose('Elevated');
  await shown('elevated', 'One', 'after a changed setting');
  await close();
  await button('Undo').click();
  await shown('filled', 'One', 'after Undo');
  await button('Redo').click();
  await shown('elevated', 'One', 'after Redo');
  await save();
  const own = saves.at(-1);
  if (own.page.description !== 'Good offers') problems.push(`${label}: a save sends ${own.page.description} as the excerpt`);
  if (own.rows[0]?.componentType !== 'ElevatedCard' || own.rows[0]?.itemListElement[0].item['@id'] !== 'thing')
    problems.push(`${label}: a save sends ${JSON.stringify(own.rows)}`);
  await button('Undo').click();
  await shown('filled', 'One', 'after Undo of a saved change');
  await save();
  const back = saves.at(-1);
  if (back.rows[0]?.componentType !== 'FilledCard' || back.blocks.cards !== '2026-12-02T09:00:01.000Z')
    problems.push(`${label}: a save after Undo sends ${JSON.stringify(back)}`);

  await openSettings();
  await choose('Dynamic');
  const question = page.locator('dialog[open]', { hasText: 'Show entries from the site?' });
  const isAsked = await question.waitFor({ timeout: 4000 }).then(
    () => true,
    () => false,
  );
  if (!isAsked) problems.push(`${label}: Dynamic hides the entries a person wrote without asking`);
  if (isAsked) {
    await question.getByRole('button', { name: 'Cancel', exact: true }).click();
    await question.waitFor({ state: 'detached' });
    if (await panel.getByText('Content type', { exact: true }).count()) problems.push(`${label}: Cancel turns Dynamic on`);
    await choose('Dynamic');
    await question.getByRole('button', { name: 'OK', exact: true }).click();
    await question.waitFor({ state: 'detached' });
  }
  await panel
    .getByText('Content type', { exact: true })
    .first()
    .waitFor({ timeout: 4000 })
    .catch(() => problems.push(`${label}: Dynamic isn't on after the question`));
  await choose('Static');
  await shown('filled', 'One', 'after Dynamic and Static again');
  await close();

  if (width >= 840) {
    await openSettings();
    await panel.getByRole('tab', { name: 'Page', exact: true }).click();
    await tabsAre('Page*,Block', 'after a click on Page');
    await panel.getByRole('tab', { name: 'Block', exact: true }).click();
    const find = frame.locator('[data-block="find"]');
    await find.click({ position: { x: 20, y: 20 } });
    await tabsAre('Page*', 'with two blocks selected');
    await block.click({ position: { x: 100, y: 20 } });
    await tabsAre('Page,Block*', 'after another block is selected');
    const heading = panel.getByRole('heading').first();
    if ((await heading.innerText()) !== 'Search') problems.push(`${label}: another block's settings are "${await heading.innerText()}"`);
    await block.click({ position: { x: 100, y: 20 } });
    await find.click({ position: { x: 20, y: 20 } });
    await choose('Elevated');
    await shown('elevated', 'One', 'after a change that follows another selection');
    await choose('Filled');
    await openSteps();
    await button('Settings').click();
    await panel
      .getByRole('tab', { name: 'Block', exact: true })
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: Settings leaves a new block's settings over the selected block's`));
    await close();
    if (!(await button('Settings').evaluate((el) => el === document.activeElement)))
      problems.push(`${label}: Settings closes without giving the focus back to its button`);

    await openSettings();
    await page.getByRole('tab', { name: 'Published', exact: true }).click();
    await panel
      .waitFor({ state: 'detached', timeout: 4000 })
      .catch(() => problems.push(`${label}: the draft's settings stay open beside Published`));
    await page.getByRole('tab', { name: 'Draft', exact: true }).click();
    await selected.waitFor({ timeout: 4000 }).catch(() => problems.push(`${label}: the selected block lost its toolbar beside Published`));
  }

  if (width === 700) {
    await openSteps();
    await close();
  }

  const other = '2026-12-03T09:00:00.000Z';
  await openSettings();
  await choose('Elevated');
  await close();
  stored = openedWith(rowOf('FilledCard', 'Uno', other));
  fails = true;
  await save();
  await shown('elevated', 'Uno', 'after two people changed different things in a block');
  if (await problem.count()) problems.push(`${label}: the problem still shows when the card without a heading is gone`);
  if (saves.at(-1).blocks.cards !== other) problems.push(`${label}: the merged block isn't saved on top of the other person's`);

  await page.waitForTimeout(600);
  await openSettings();
  await choose('Outlined');
  await close();
  stored = openedWith(rowOf('FilledCard', 'Uno', other));
  fails = true;
  const before = saves.length;
  await page.keyboard.press('ControlOrMeta+s');
  const asked = page.locator('dialog[open]', { hasText: 'Which version of the block “Cards”' });
  await asked.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: nobody is asked about a setting two people changed`));
  const text = await asked.innerText();
  if (!text.includes('Variant: Outlined') || !text.includes('Variant: Filled')) problems.push(`${label}: the question shows "${text}"`);
  await asked.locator('label', { hasText: 'Your version' }).click();
  await asked.getByRole('button', { name: 'Save', exact: true }).click();
  await shown('outlined', 'Uno', 'after keeping your version');
  if (saves.length !== before + 2) problems.push(`${label}: ${saves.length - before} saves for a question, not 2`);

  await page.waitForTimeout(600);
  await openSettings();
  await choose('Elevated');
  await close();
  isLost = true;
  newId = 'copied';
  const lost = page.waitForEvent('requestfailed', (r) => r.postDataJSON()?.action === 'open');
  await save();
  await lost;
  if (await button('Save').isEnabled()) problems.push(`${label}: a page is unsaved after a save that gave its block a new ID`);
  isLost = false;
  await openSettings();
  await choose('Filled');
  await close();
  await save();
  await frame
    .locator('[data-block="copied"]')
    .waitFor({ state: 'attached', timeout: 4000 })
    .catch(() => problems.push(`${label}: a page doesn't open again after a save that gave its block a new ID`));
  await page.close();
}

async function checkEditorPageDrag(width) {
  const label = `${width}px a dragged block in the page editor`;
  const touch = width < 600;
  const context = await browser.newContext({ viewport: { width, height: 800 }, locale: 'en-US', hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const ids = ['one', 'two', 'three', 'four', 'five'];
  const textOf = ([one, ...rest]) =>
    ['First.', `::block{#${one}}`, '<!-- Not drawn -->', ...rest.map((id) => `::block{#${id}}`), 'Last.'].join('\n\n');
  const opened = {
    page: {
      '@type': 'WebPage',
      '@id': 'dragged',
      url: '/dragged/',
      name: 'Dragged',
      text: textOf(ids),
      dateModified: '2026-12-01T09:00:00.000Z',
    },
    rows: ids.map((id) => ({
      '@type': 'ItemList',
      '@id': id,
      componentType: 'FilledCard',
      itemListElement: [1, 2, 3].map((position) => ({
        '@type': 'ListItem',
        '@id': `${id}-${position}`,
        position,
        item: { '@type': 'Thing', name: `${id} ${position}`, description: 'A card with some text' },
      })),
    })),
    status: 'changed',
    shells: ['/blocks/cards/'],
  };
  await openPageEditor(page, opened, (action, sent) => (action === 'save' ? { ...opened, page: sent } : undefined));
  const frame = page.frameLocator('iframe');
  const blocks = frame.locator('[data-block]');
  await blocks.nth(4).waitFor({ state: 'attached' });
  await page.waitForTimeout(400);
  const cdp = await context.newCDPSession(page);
  const finger = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type: `touch${type}`, touchPoints: type === 'Start' || type === 'Move' ? [{ x, y }] : [] });
  const press = async () => {
    const box = await blocks.first().boundingBox();
    const [x, y] = [box.x + 60, box.y + 30];
    if (touch) {
      await finger('Start', x, y);
      await page.waitForTimeout(600);
      return [x, y];
    }
    if (!(await page.getByRole('toolbar', { name: '1 block selected' }).count())) await page.mouse.click(x, y);
    const handle = await page.getByRole('button', { name: /^Drag .+ to move it$/ }).boundingBox();
    const at = [handle.x + handle.width / 2, handle.y + handle.height / 2];
    await page.mouse.move(...at);
    await page.mouse.down();
    return at;
  };
  const to = async (x, y) => {
    for (const part of [0.5, 1]) await (touch ? finger('Move', x, y - 20 + 20 * part) : page.mouse.move(x, y - 20 + 20 * part));
    await page.waitForTimeout(100);
  };
  const release = async (wait = 800) => {
    await (touch ? finger('End') : page.mouse.up());
    await page.waitForTimeout(wait);
  };
  const savedText = async () => {
    const save = page.waitForRequest((r) => r.postDataJSON?.()?.action === 'save', { timeout: 5000 });
    await page.keyboard.press('ControlOrMeta+s');
    return (await save).postDataJSON().page.text;
  };
  const undo = page.getByRole('button', { name: 'Undo', exact: true });
  const expectStill = async (after) => {
    if (await undo.isEnabled()) problems.push(`${label}: ${after} changes the page`);
  };
  if (touch) {
    await press();
    await release();
    await expectStill('holding a block without moving it');
    const isChosen = (count) =>
      page
        .getByRole('toolbar', { name: `${count} block${count > 1 ? 's' : ''} selected` })
        .waitFor({ timeout: 2000 })
        .then(
          () => true,
          () => false,
        );
    if (!(await isChosen(1))) problems.push(`${label}: holding a block doesn't select it`);
    await blocks.nth(1).tap({ position: { x: 60, y: 30 } });
    if (!(await isChosen(2))) problems.push(`${label}: a tap doesn't add a block to the selected one`);
    await page.keyboard.press('Escape');
    await blocks.first().tap({ position: { x: 60, y: 30 } });
    await page.waitForTimeout(300);
    if (await page.getByRole('toolbar', { name: /selected$/ }).count()) problems.push(`${label}: a tap selects a block`);
  }
  const height = (await blocks.nth(1).boundingBox()).y - (await blocks.first().boundingBox()).y;
  let [x, y] = await press();
  await to(x, y + height * 1.1);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(800);
  await release();
  await expectStill('Escape during a drag');
  [x, y] = await press();
  await to(x, y + height * 1.1);
  const held = await blocks.nth(1).boundingBox();
  await release();
  const shown = await blocks.first().boundingBox();
  const text = await savedText();
  const [one, two] = ids.map((id) => `::block{#${id}}`);
  if (!text.includes(`<!-- Not drawn -->\n\n${two}\n\n${one}\n\n`))
    problems.push(`${label}: dragged past the next block, the text is ${text}`);
  if (!held || !shown) problems.push(`${label}: a block is gone while another one is dragged`);
  const order = () => blocks.evaluateAll((all) => all.map((el) => el.dataset.block).join());
  if (touch) {
    [x, y] = await press();
    await to(x, y + height * 1.4);
    await release();
    const now = await order();
    if (now !== ids.join()) problems.push(`${label}: dragged past the block that was dragged before, the order is ${now}`);
    else await undo.click();
  }
  [x, y] = await press();
  await to(x, y + height * 1.1);
  await page.keyboard.press('ControlOrMeta+z');
  await release();
  if (!(await undo.isEnabled())) problems.push(`${label}: Undo while a block is held also undoes the change before it`);
  await undo.click();
  const back = await savedText();
  if (back !== opened.page.text) problems.push(`${label}: Undo after a drag gives ${back}`);
  [x, y] = await press();
  await to(x, y + height * 1.1);
  await release(0);
  await page.keyboard.press('ControlOrMeta+z');
  await page.waitForTimeout(100);
  if (await undo.isEnabled()) problems.push(`${label}: Undo does nothing while a dropped block still moves`);
  [x, y] = await press();
  const scrolled = () => frame.locator('html').evaluate(() => scrollY);
  const from = await scrolled();
  const bounds = await page.locator('iframe').first().boundingBox();
  await to(x, bounds.y + bounds.height - 4);
  await page.waitForTimeout(2500);
  if (!((await scrolled()) > from + 200)) problems.push(`${label}: a block held at the bottom edge doesn't scroll the page`);
  await release();
  const last = await savedText();
  if (!last.endsWith('Last.\n\n::block{#one}')) problems.push(`${label}: a block dragged to the end of the page gives ${last}`);
  await undo.click();
  let refuse;
  const refused = new Promise((resolve) => (refuse = resolve));
  await page.route(`${site}/api/content/documents`, async (r) => {
    await refused;
    return r.fulfill({ status: r.request().postDataJSON().action === 'save' ? 409 : 500, contentType: 'application/json', body: '{}' });
  });
  await page.keyboard.press('ControlOrMeta+s');
  [x, y] = await press();
  await to(x, y + height * 1.1);
  refuse();
  await page.waitForTimeout(1000);
  await release();
  if (await frame.locator('[data-dragged]').count()) problems.push(`${label}: a save conflict leaves a dragged block in the air`);
  const before = await order();
  [x, y] = await press();
  await to(x, y + height * 1.1);
  await release();
  if ((await order()) === before) problems.push(`${label}: no block can be dragged after a save conflict`);
  await context.close();
}

async function checkEditorImageHold(width) {
  const label = `${width}px a post's image in the page editor`;
  const context = await browser.newContext({ viewport: { width, height: 800 }, locale: 'en-US', hasTouch: true, isMobile: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await openPageEditor(page, {
    page: {
      '@type': 'BlogPosting',
      '@id': 'held',
      url: '/held/',
      name: 'Held',
      text: 'First.',
      image: { '@type': 'ImageObject', contentUrl: '/images/uploads/2026/10/saturn.webp', description: 'Saturn' },
      datePublished: '2026-12-01',
      dateModified: '2026-12-01T09:00:00.000Z',
    },
    rows: [],
    status: 'changed',
    shells: ['/the-app-store/'],
  });
  const image = page.frameLocator('iframe').locator('[data-editor="image"]');
  const tools = page.getByRole('toolbar', { name: 'Image' });
  await image.tap();
  await page.waitForTimeout(300);
  if (await tools.count()) problems.push(`${label}: a tap selects it`);
  const { x, y } = await image.boundingBox();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x + 60, y: y + 40 }] });
  await page.waitForTimeout(600);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await tools.waitFor({ timeout: 2000 }).catch(() => problems.push(`${label}: a long press doesn't select it`));
  await tools.getByRole('button', { name: 'Crop' }).click();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const drawn = () => image.locator('img').getAttribute('style');
  const before = await drawn();
  const box = await image.boundingBox();
  const [atX, atY] = [box.x + box.width / 2, box.y + box.height / 2];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: atX, y: atY }] });
  await page.waitForTimeout(600);
  for (const by of [10, 20, 30])
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: atX + by, y: atY + by }] });
  await page.waitForTimeout(100);
  if ((await drawn()) === before) problems.push(`${label}: after a hold, a drag doesn't crop it`);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await context.close();
}

async function checkScreenNotLoaded() {
  const label = 'a screen that could not be loaded';
  const page = await browser.newPage({ locale: 'en-US' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/PageEditor.*.js', (r) => r.abort());
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#page-editor/blocks/cards/'));
  await page
    .getByText('This page couldn’t be loaded')
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: no message`));
  if (errors.length !== 1) problems.push(`${label}: reported ${errors.length} errors`);
  await page.evaluate(() => (location.hash = '#settings'));
  await page
    .getByRole('heading', { level: 1, name: 'Settings' })
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: the next screen does not open`));
  await page.close();
}

export function register(unit) {
  unit('checkScreenNotLoaded', checkScreenNotLoaded);
  for (const width of [375, 1280]) unit(`checkEditorPageBlocks ${width}`, () => checkEditorPageBlocks(width));
  for (const width of [375, 700, 1280]) unit(`checkEditorBlockSettings ${width}`, () => checkEditorBlockSettings(width));
  for (const width of [375, 1280]) unit(`checkEditorPageDrag ${width}`, () => checkEditorPageDrag(width));
  unit('checkEditorImageHold 375', () => checkEditorImageHold(375));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    unit(`checkFullScreenDialog ${width}`, () => checkFullScreenDialog(width, height));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    unit(`checkPublishing ${width}`, () => checkPublishing(width, height));
  unit('checkLiveSideSheet 1280', () => checkLiveSideSheet(1280));
  unit('checkPhoneSheet 375', () => checkPhoneSheet(375));
  unit('checkComputerRestore 1280', () => checkComputerRestore(1280));
  for (const width of [375]) unit(`checkCloseChangedSheet ${width}`, () => checkCloseChangedSheet(width));
  unit('checkLiveSideSheet 700', () => checkLiveSideSheet(700));
  for (const width of [700, 1280]) unit(`checkSheetFocusOnOpen ${width}`, () => checkSheetFocusOnOpen(width));
  for (const width of [375, 1280]) unit(`checkImageTools ${width}`, () => checkImageTools(width));
  for (const width of [375, 1280]) unit(`checkCropView ${width}`, () => checkCropView(width));
  for (const width of [375, 1280]) unit(`checkVideoChangeLink ${width}`, () => checkVideoChangeLink(width));
  for (const width of [375, 1280]) unit(`checkAltSheet ${width}`, () => (width >= 840 ? checkAltLive(width) : checkAltSheet(width)));
  for (const width of [390, 1280])
    for (const scheme of ['light', 'dark'])
      unit(`checkCarouselMultiAspect ${width} ${scheme}`, () => checkCarouselMultiAspect(width, width < 600 ? 800 : 900, scheme));
  unit('checkSheetPull 375', () => checkSheetPull(375));
  unit('checkSheetKeyboard 375', () => checkSheetKeyboard(375));
  unit('checkSheetKeyboard 375 Custom', () => checkSheetKeyboard(375, 740, 300, true));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    unit(`checkCustomColors ${width}`, () => checkCustomColors(width, height));
  unit('checkTopBarActions 375', () => checkTopBarActions(375, 740));
  unit('checkTopBarActions 1280', () => checkTopBarActions(1280, 900));
  for (const width of [375, 768, 1280]) unit(`checkListAndRedirectPanes ${width}`, () => checkListAndRedirectPanes(width));
  for (const width of [375, 768, 1280]) unit(`checkLinkAndItemPanes ${width}`, () => checkLinkAndItemPanes(width));
  for (const width of [375, 768, 840, 1280]) unit(`checkBlockSettingsPane ${width}`, () => checkBlockSettingsPane(width));
}

function hostOf(address) {
  try {
    return new URL(address, 'http://localhost').hostname;
  } catch {
    return '';
  }
}
