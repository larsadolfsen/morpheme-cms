import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openEditor } from '../built-site.mjs';
import { ROOT, browser, has, problems, shots, site } from './support/context.mjs';
import { chooseKind, onTestPage, pickChoice, pressInsert, leaveBlock, toBlock } from './support/shared.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { shortfall } from './support/statement.mjs';

async function checkCardImage(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px card image`;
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
  await pressInsert(page, phone ? 'tap' : 'click');
  await page.locator('dialog[open] button', { hasText: 'Show content and actions in cards.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Image"]').click();
  await page.waitForTimeout(1000);
  await chooseKind(page, 'Image');
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Select image$/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  await page.waitForTimeout(800);
  await page
    .locator('dialog[open] button[aria-label="Close"]')
    .click({ timeout: 2000 })
    .catch(() => {});
  await page.waitForTimeout(500);
  const tap = (loc) => (phone ? loc.tap() : loc.click());
  await tap(page.locator('.mo-editor-inline-list-row [data-field="title"]').first());
  await page.waitForTimeout(400);
  const picture = () =>
    page.evaluate(() => {
      const box = document.querySelector(
        '.mo-block-cards__card :is(.mo-elevated-card__media, .mo-filled-card__media, .mo-outlined-card__media)',
      );
      const r = box?.getBoundingClientRect();
      return box ? { ratio: Math.round((r.width / r.height) * 100) / 100, img: !!box.querySelector('img') } : null;
    });
  const first = await picture();
  if (!first?.img) problems.push(`${label}: the card has no image`);
  else if (first.ratio !== 1.5) problems.push(`${label}: a Cards block without a ratio draws its image in ${first.ratio}, not 3:2`);
  await toBlock(page);
  await page.getByRole('button', { name: 'Block settings' }).first().click();
  await page.waitForTimeout(900);
  const settings = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  if (!(await settings.locator('label', { hasText: /^Image aspect ratio$/ }).count()))
    problems.push(`${label}: the block's settings have no Image aspect ratio`);
  const offered = [];
  await pickChoice(page, '3:2', '1:1', offered);
  if (offered.includes('Original')) problems.push(`${label}: Image aspect ratio offers Original`);
  await page.waitForTimeout(400);
  await settings
    .getByRole('button', { name: 'Save', exact: true })
    .click({ timeout: 3000 })
    .catch(() => {});
  await page.waitForTimeout(800);
  const square = await picture();
  if (square?.ratio !== 1) problems.push(`${label}: after 1:1 the card's image box is ${square?.ratio}, not square`);
  await page
    .locator('dialog[open] button[aria-label="Close"], .mo-editor-side-sheet:not([hidden]) button[aria-label="Close"]')
    .last()
    .click({ timeout: 2000 })
    .catch(() => {});
  await page.waitForTimeout(400);
  await tap(page.locator('.mo-editor-inline-card-media').first());
  await page.waitForTimeout(700);
  await tap(page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last().getByRole('button', { name: 'Crop', exact: true }));
  await page
    .waitForSelector('dialog.mo-editor-crop-page[open]', { timeout: 8000 })
    .catch(() => problems.push(`${label}: Crop did not open the crop page`));
  if (await page.locator('.mo-editor-crop-view-ratios').count())
    problems.push(`${label}: the crop view of a card shows aspect ratio chips`);
  await page.locator('.mo-editor-crop-view-frame').focus();
  for (const key of ['ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowUp']) await page.keyboard.press(key);
  await page
    .locator('dialog.mo-editor-crop-page button', { hasText: /^Save$/ })
    .click({ timeout: 3000 })
    .catch(() => {});
  await page.waitForTimeout(800);
  const cut = await page.evaluate(
    () =>
      document
        .querySelector('.mo-block-cards__card :is(.mo-elevated-card__media, .mo-filled-card__media, .mo-outlined-card__media) img')
        ?.getAttribute('style') ?? '',
  );
  if (!/transform/.test(cut)) problems.push(`${label}: the saved crop is not drawn on the card (style "${cut}")`);
  await page.screenshot({ path: join(shots, `card-image-${width}.png`) });
  await page.close();
}

async function checkMediaSheet(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px media sheet`;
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
  await pressInsert(page, phone ? 'tap' : 'click');
  await page.locator('dialog[open] button', { hasText: 'Show content and actions in cards.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Image"]').click();
  await page.waitForTimeout(1000);
  const firstKinds = await page.locator('dialog[open] input[type=radio], .mo-editor-side-sheet:not([hidden]) input[type=radio]').count();
  if (firstKinds < 3) problems.push(`${label}: a media slot with nothing set did not open the radio list of kinds (${firstKinds})`);
  await chooseKind(page, 'Image');
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Select image$/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  await page.waitForTimeout(800);
  const sheet = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  const close = async () => {
    await page
      .locator('dialog[open] button[aria-label="Close"], .mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]')
      .first()
      .click({ timeout: 2000 })
      .catch(() => {});
    await page.waitForTimeout(500);
  };
  const names = async () => (await sheet().locator('button').allTextContents()).map((b) => b.trim()).filter(Boolean);
  await close();
  await leaveBlock(page, 'click', '.ProseMirror p');
  await page.waitForTimeout(400);
  const media = page.locator('.mo-editor-inline-card-media').first();
  await media[phone ? 'tap' : 'click']();
  await page.waitForTimeout(900);
  const state = await page.evaluate(() => ({
    row: !!document.querySelector('.mo-site-block-row:not(.mo-site-block-row-hover)'),
    open: !!document.querySelector('dialog[open], .mo-editor-side-sheet:not([hidden])'),
    tools: [...document.querySelectorAll('.mo-editor-tools-context button')].map(
      (b) => b.getAttribute('aria-label') || b.textContent.trim(),
    ),
  }));
  if (!state.open) problems.push(`${label}: one tap on a card's image did not open its sheet`);
  if (!state.row) problems.push(`${label}: one tap on a card's image did not select the block (no action row)`);
  const have = await names();
  for (const name of ['Change media', 'Change image', 'Crop', 'Alt text', 'Remove'])
    if (!have.includes(name)) problems.push(`${label}: the image's sheet has no ${name} (${have.join(', ')})`);
  if (await sheet().locator('input[type=radio]').count()) problems.push(`${label}: the kinds of media show before Change media is pressed`);
  if (!(await sheet().locator('.mo-editor-media-panel-preview img').count()))
    problems.push(`${label}: the sheet does not show the selected image`);
  for (const name of ['Replace', 'Change image', 'Crop', 'Alt text', 'Delete'])
    if (state.tools.includes(name)) problems.push(`${label}: the text bar still has the image tool ${name}`);
  await close();
  if (!(await media.evaluate((m) => document.activeElement === m)))
    problems.push(
      `${label}: after closing the sheet by a tap the focus is not on the image (${await page.evaluate(() => document.activeElement?.tagName + '.' + document.activeElement?.className)})`,
    );
  await media[phone ? 'tap' : 'click']();
  await page.waitForTimeout(900);
  await sheet().getByRole('button', { name: 'Change media', exact: true }).click();
  await page.waitForTimeout(400);
  const kinds = await sheet().locator('input[type=radio]').count();
  if (kinds < 3) problems.push(`${label}: Change media shows ${kinds} kinds, not a radio list of the kinds`);
  await close();
  if (!phone) {
    for (const key of ['Enter', 'Space']) {
      await media.focus();
      await page.keyboard.press(key);
      await page.waitForTimeout(700);
      if (!(await page.locator('.mo-editor-side-sheet:not([hidden]), dialog[open]').count()))
        problems.push(`${label}: ${key} on the image did not open the sheet`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);
      const back = await page.evaluate(() => ({
        onImage: document.activeElement?.classList.contains('mo-editor-inline-card-media') ?? false,
        row: !!document.querySelector('.mo-site-block-row:not(.mo-site-block-row-hover)'),
        ring: document.activeElement ? getComputedStyle(document.activeElement).outlineStyle !== 'none' : false,
      }));
      if (!back.onImage) problems.push(`${label}: after Escape (${key}) the focus is not on the image`);
      if (!back.row) problems.push(`${label}: after Escape (${key}) the block is not selected`);
    }
  }
  await page.screenshot({ path: join(shots, `media-sheet-${width}.png`) });
  await page.close();
}

async function checkCardClickActivates(width, height, how) {
  const label = `${width}px ${how} in an inactive card's headline`;
  const touch = how === 'tap';
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Show content and actions in cards.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-cards [data-row="0"] [data-field="title"]');
  await page.keyboard.type('Tea');
  await page.locator('.mo-editor-inline-list-host [data-add-row]').first().click();
  await page.keyboard.type('Cake');
  await page.waitForTimeout(300);
  const target = page.locator('.mo-editor-inline-cards [data-row="0"] [data-field="title"]').first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const hit = await page.evaluate(
    ([px, py]) => {
      const el = document.elementFromPoint(px, py);
      return el ? `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}` : 'none';
    },
    [x, y],
  );
  const own = await page.evaluate(
    ([px, py]) => !!document.elementFromPoint(px, py)?.closest('[data-row="0"] [data-field="title"]'),
    [x, y],
  );
  if (!own) problems.push(`${label}: the point in the headline hits ${hit}, not the headline`);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await page.waitForTimeout(400);
  const state = await page.evaluate(() => ({
    active: document.querySelector('.mo-editor-inline-cards [data-row="0"]')?.getAttribute('aria-current') === 'true',
    focus: document.activeElement?.closest('[data-field]')?.getAttribute('data-field') ?? document.activeElement?.className ?? '',
  }));
  if (!state.active) problems.push(`${label}: the card is not active after it (focus is in "${state.focus}")`);
  await leaveBlock(page, 'click', '.ProseMirror p');
  await page.waitForTimeout(300);
  const second = page.locator('.mo-editor-inline-cards [data-row="1"] [data-field="title"]').first();
  await second.scrollIntoViewIfNeeded();
  const box2 = await second.boundingBox();
  const x2 = box2.x + box2.width / 2;
  const y2 = box2.y + box2.height / 2;
  if (touch) await page.touchscreen.tap(x2, y2);
  else await page.mouse.click(x2, y2);
  await page.waitForTimeout(400);
  const outside = await page.evaluate(() => ({
    active: document.querySelector('.mo-editor-inline-cards [data-row="1"]')?.getAttribute('aria-current') === 'true',
    focus: document.activeElement?.closest('[data-field]')?.getAttribute('data-field') ?? document.activeElement?.className ?? '',
  }));
  if (!outside.active)
    problems.push(`${label}: from the paragraph above, the second card is not active after it (focus is in "${outside.focus}")`);
  await page.close();
}

async function checkCardHeadline(width, height) {
  const label = `${width}px card with only a headline`;
  const phone = width < 600;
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
  await page.locator('dialog[open] button', { hasText: 'Show content and actions in cards.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-cards [data-row="0"] [data-field="title"]');
  await page.keyboard.type('Tea');
  if (!(await page.locator('.mo-editor-inline-cards [data-row="0"] [data-field="text"]').count()))
    problems.push(`${label}: the active card has no text field`);
  await page.locator('.mo-editor-inline-list-host [data-add-row]').first().click();
  await page.keyboard.type('Cake');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('With cream');
  await page.waitForTimeout(300);
  const fields = await page.evaluate(() =>
    [...document.querySelectorAll('.mo-editor-inline-cards [data-row]')]
      .map((c) => (c.querySelector('[data-field="text"]') ? 'text' : 'none'))
      .join(),
  );
  if (fields !== 'none,text') problems.push(`${label}: the cards' text areas are ${fields}, not none (a headline only), text`);
  await page.close();
  const sitePage = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  sitePage.on('pageerror', (e) => problems.push(`${label} (site): ${e.message}`));
  if (!(await onTestPage(sitePage, label))) return sitePage.close();
  const card = await sitePage.evaluate(() => {
    const title = [
      ...document.querySelectorAll(
        '.mo-block-cards__card-title, .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
      ),
    ].find((t) => t.textContent.trim() === 'Only a headline');
    const card = title?.closest('.mo-block-cards__card');
    return card
      ? {
          text: !!card.querySelector(
            '.mo-block-cards__card-text, .mo-block-cards__card :is(.mo-elevated-card__supporting, .mo-filled-card__supporting, .mo-outlined-card__supporting)',
          ),
          height: card.getBoundingClientRect().height,
        }
      : null;
  });
  if (!card) problems.push(`${label} (site): the card "Only a headline" is not on the system's test page`);
  else if (card.text) problems.push(`${label} (site): a card without text draws an empty text element`);
  await sitePage.close();
}

async function checkImageGrid(width, height) {
  const label = `${width}px image grid`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, {});
  const images = await page.evaluate(
    async (base) => Object.keys(await (await fetch(`${base}/editor/thumbnails.json`)).json()).length,
    site,
  );
  if (!images) {
    console.log(`${label}: skipped, the site has no images to measure, which the demo has.`);
    return page.close();
  }
  await page.goto(`${site}/editor/#files`);
  await page.waitForSelector('ul.mo-staggered-grid', { timeout: 30_000 });
  const m = await page.evaluate(() => {
    const grid = document.querySelector('ul.mo-staggered-grid');
    const gs = getComputedStyle(grid);
    const tiles = [...grid.querySelectorAll('button:is(.mo-elevated-card, .mo-filled-card, .mo-outlined-card)')];
    const media = tiles
      .map((t) => t.querySelector(':is(.mo-elevated-card__media, .mo-filled-card__media, .mo-outlined-card__media)'))
      .filter(Boolean);
    const plain = document.createElement('div');
    plain.className = 'mo-filled-card';
    const chosen = document.createElement('div');
    chosen.className = 'mo-filled-card mo-is-selected';
    document.body.append(plain, chosen);
    const surfaces = [getComputedStyle(plain).backgroundColor, getComputedStyle(chosen).backgroundColor];
    plain.remove();
    chosen.remove();
    return {
      columns: gs.columnCount,
      gap: gs.columnGap,
      tiles: tiles.length,
      cards: tiles.filter((t) => t.classList.contains('mo-filled-card') && t.classList.contains('mo-has-media')).length,
      ratios: media.filter((el) => el.style.aspectRatio).length,
      forced: media.filter((el) => !el.style.aspectRatio && getComputedStyle(el).aspectRatio !== 'auto').length,
      heights: [...new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().height)))].length,
      sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      surfaces,
      names: tiles.filter((t) => !t.getAttribute('aria-label')).length,
    };
  });
  const columns = phone ? '2' : '4';
  if (m.tiles === 0) problems.push(`${label}: the Library has no tiles to measure`);
  if (m.columns !== columns) problems.push(`${label}: ${m.columns} columns, expected ${columns}`);
  const gutter = '8px';
  if (isMaterialTheme() && m.gap !== gutter)
    problems.push(`${label}: the gap between columns is ${m.gap}, expected ${gutter} (M3's 8dp max between cards)`);
  if (m.cards !== m.tiles) problems.push(`${label}: ${m.tiles - m.cards} tiles are not a filled card with media`);
  if (m.forced) problems.push(`${label}: ${m.forced} tiles have an image box with a fixed ratio of its own, not the image's`);
  if (m.sideways) problems.push(`${label}: the page scrolls sideways`);
  if (m.names) problems.push(`${label}: ${m.names} tiles have no name for a screen reader`);
  if (m.surfaces[0] === m.surfaces[1])
    problems.push(`${label}: a selected card has the same surface as an unselected one (${m.surfaces[0]})`);
  console.log(`${label}: ${m.tiles} tiles, ${m.ratios} with their own ratio, ${m.heights} different heights`);
  await page.close();
}

async function checkCardIconText(width, height, scheme) {
  const label = `${width}px card icon text color (${scheme})`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const found = await page.evaluate(() => {
    const pixel = (css) => {
      const c = document.createElement('canvas').getContext('2d');
      c.canvas.width = c.canvas.height = 1;
      c.fillStyle = '#000';
      c.fillRect(0, 0, 1, 1);
      c.fillStyle = css;
      c.fillRect(0, 0, 1, 1);
      return [...c.getImageData(0, 0, 1, 1).data];
    };
    const lum = ([r, g, b]) =>
      [r, g, b]
        .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const behind = (el) => {
      for (let n = el.parentElement; n; n = n.parentElement) {
        const bg = getComputedStyle(n).backgroundColor;
        if (!/rgba\(.*, 0\)|transparent/.test(bg)) return bg;
      }
      return 'rgb(255, 255, 255)';
    };
    const designs = new Set();
    const out = [];
    for (const card of document.querySelectorAll('.mo-block-cards__card')) {
      const icon = card.querySelector('.mo-block-cards__card-icon');
      if (!icon || icon.hasAttribute('data-icon-color')) continue;
      const design = ['outlined', 'filled', 'elevated'].find((c) => card.classList.contains(`mo-${c}-card`)) ?? 'other';
      designs.add(design);
      const [a, b] = [lum(pixel(getComputedStyle(icon).color)), lum(pixel(behind(icon)))].sort((x, y) => y - x);
      out.push({
        design,
        icon: getComputedStyle(icon).color,
        title: getComputedStyle(
          card.querySelector(
            '.mo-block-cards__card-title, .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
          ),
        ).color,
        contrast: (a + 0.05) / (b + 0.05),
      });
    }
    return out;
  });
  const designs = new Set(found.map((f) => f.design));
  for (const d of ['outlined', 'filled', 'elevated'])
    if (!designs.has(d)) problems.push(`${label}: no ${d} card with an icon and no color on the Blocks page`);
  for (const f of found) {
    console.log(`card icon contrast ${width}px ${scheme} ${f.design}: ${f.contrast.toFixed(2)}`);
    if (f.icon !== f.title) problems.push(`${label}: a ${f.design} card's icon is ${f.icon}, not the text colour ${f.title}`);
    if (f.contrast < 3)
      shortfall('1.4.11', 'icon', `${label}: a ${f.design} card's icon has contrast ${f.contrast.toFixed(2)}:1, under 3:1`);
  }
  await page.close();
}

async function checkPostMeta(width, height, scheme) {
  const label = `${width}px ${scheme} blog posts meta`;
  if (!has('src/content/blog')) return void console.log(`${label}: skipped, the site has no blog posts, which the demo has.`);
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const rows = await page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    return [...document.querySelectorAll('.mo-block-posts__in-text .mo-list__item-container')].map((row) => {
      const o = row.querySelector('.mo-list__item-overline');
      const h = row.querySelector('.mo-list__item-headline');
      const lines = Math.round(r(h).height / parseFloat(getComputedStyle(h).lineHeight));
      return {
        title: h.textContent,
        gap: Math.round((r(h).top - r(o).bottom) * 10) / 10,
        metaHeight: Math.round(r(o).height * 10) / 10,
        metaFont: getComputedStyle(o.firstElementChild).fontSize,
        overlineFont: getComputedStyle(o).fontSize,
        lineHeight: parseFloat(getComputedStyle(o).lineHeight),
        thumb: !!row.querySelector('.mo-list__item-leading-image, .mo-list__item-leading-video, .mo-list__item-leading'),
        lines,
      };
    });
  });
  if (!rows.length) problems.push(`${label}: no post rows on the test page`);
  for (const row of rows) {
    const at = `${label}, "${row.title}"`;
    if (row.metaFont !== row.overlineFont)
      problems.push(`${at}: the meta is ${row.metaFont}, not the overline's ${row.overlineFont} (label small)`);
    if (row.metaHeight > row.lineHeight + 0.5)
      problems.push(`${at}: the date and reading time wrap to more than one line (${row.metaHeight} px)`);
    if (Math.abs(row.gap) > 0.5) problems.push(`${at}: ${row.gap} px between the meta line and the title, not 0`);
  }
  if (new Set(rows.map((x) => x.gap)).size > 1)
    problems.push(`${label}: the gap between the meta and the title is not the same in every row`);
  await page.close();
}

async function checkCardsSpacing(width, height) {
  const label = `${width}px cards spacing`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const m = await page.evaluate(() => {
    const r = (e) => e.getBoundingClientRect();
    const px = (n) => Math.round(n * 10) / 10;
    const list = document.querySelector('ul.mo-block-cards');
    const cards = [...list.querySelectorAll('.mo-block-cards__card')];
    const ls = getComputedStyle(list);
    const within = (card) => {
      const c = r(card);
      const q = (sel) => card.querySelector(sel);
      const icon = q('.mo-block-cards__card-icon');
      const title = q(
        '.mo-block-cards__card-title, .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
      );
      const subhead = q(
        '.mo-block-cards__card-subhead, .mo-block-cards__card :is(.mo-elevated-card__subhead, .mo-filled-card__subhead, .mo-outlined-card__subhead)',
      );
      const text = q(
        '.mo-block-cards__card-text, .mo-block-cards__card :is(.mo-elevated-card__supporting, .mo-filled-card__supporting, .mo-outlined-card__supporting)',
      );
      const more = q('.mo-is-text.mo-button');
      const border = parseFloat(getComputedStyle(card).borderTopWidth);
      return {
        left: px(r(title).left - c.left - border),
        right: px(c.right - border - r(title).right),
        mediaToTitle: icon ? px(r(title).top - r(icon).bottom) : null,
        titleToSubhead: subhead ? px(r(subhead).top - r(title).bottom) : null,
        toText: px(r(text).top - r(subhead || title).bottom),
        textToMore: more ? px(r(more).top - r(text).bottom) : null,
        moreBottom: more ? px(c.bottom - border - r(more).bottom) : null,
        top: px(r(title).top - c.top - border),
      };
    };
    const subheadCard = cards.find((c) =>
      c.querySelector(
        '.mo-block-cards__card-subhead, .mo-block-cards__card :is(.mo-elevated-card__subhead, .mo-filled-card__subhead, .mo-outlined-card__subhead)',
      ),
    );
    const linkCard = cards.find((c) => c.querySelector('.mo-is-text.mo-button'));
    const iconCard = cards.find((c) => c.querySelector('.mo-block-cards__card-icon'));
    const colGap = cards.length > 1 ? px(r(cards[1]).left - r(cards[0]).right) : null;
    const below = cards.find((c) => r(c).top - r(cards[0]).top >= 1);
    const rowGap = below ? px(r(below).top - r(cards[0]).bottom) : null;
    return {
      css: ls.rowGap,
      cols: cards.filter((c) => Math.abs(r(c).top - r(cards[0]).top) < 1).length,
      stacked: px(r(cards[1]).top - r(cards[0]).bottom),
      colGap,
      rowGap,
      padding: getComputedStyle(cards[0]).paddingLeft,
      iconCard: iconCard && within(iconCard),
      subheadCard: subheadCard && within(subheadCard),
      linkCard: linkCard && within(linkCard),
    };
  });
  const want = (what, got, expected) => {
    if (got !== expected) problems.push(`${label}: ${what} is ${got}, not ${expected}`);
  };
  const gutter = 8;
  if (m.cols === 1) want('the gap between stacked cards', m.stacked, gutter);
  else {
    want('the gap between cards in a row', m.colGap, gutter);
    want('the gap between cards in a column', m.rowGap, gutter);
  }
  want('the gap in the CSS', m.css, `${gutter}px`);
  want('the card padding', m.padding, '16px');
  want("the room from a card's edge to its text on the left", m.iconCard.left, 16);
  want("the room from a card's edge to its text on the right", m.iconCard.right, 16);
  want('the icon to the headline', m.iconCard.mediaToTitle, 16);
  want('the headline to the text', m.iconCard.toText, 8);
  want('the headline to the subhead', m.subheadCard.titleToSubhead, 4);
  want('the subhead to the text', m.subheadCard.toText, 8);
  want('the text to the link', m.linkCard.textToMore, 16);
  want("the link to the card's bottom edge", m.linkCard.moreBottom, 16);
  await page.close();
}

async function checkCardMediaCorners(width, height) {
  const label = `${width}px card media corners`;
  const phone = width < 600;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label}: skipped, the site has no Cards page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const response = await page.goto(new URL('/blocks/cards/', site).href).catch(() => null);
  if (!response || response.status() >= 400) {
    problems.push(`${label}: /blocks/cards/ did not open`);
    return page.close();
  }
  const media = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        '.mo-block-cards__card :is(.mo-elevated-card__media-slot, .mo-filled-card__media-slot, .mo-outlined-card__media-slot)',
      ),
    ].map((m) => {
      const card = m.closest('.mo-block-cards__card');
      const c = getComputedStyle(card);
      const s = getComputedStyle(m);
      const px = (v) => Math.round(parseFloat(v) * 10) / 10;
      const border = px(c.borderTopWidth);
      const left = Math.round(m.getBoundingClientRect().left - card.getBoundingClientRect().left) === border;
      const right = Math.round(card.getBoundingClientRect().right - m.getBoundingClientRect().right) === border;
      return {
        kind: m.querySelector('.mo-video') ? 'video' : 'picture',
        card: card.className.match(/mo-(outlined|filled|elevated)-card/)?.[1],
        cardRadius: px(c.borderTopLeftRadius),
        border,
        tl: px(s.borderTopLeftRadius),
        tr: px(s.borderTopRightRadius),
        bl: px(s.borderBottomLeftRadius),
        br: px(s.borderBottomRightRadius),
        flush: c.display === 'grid' ? left !== right : left && right,
      };
    }),
  );
  if (media.length < 2) problems.push(`${label}: only ${media.length} pictures and videos were measured on the Cards page`);
  for (const m of media) {
    const what = `${m.kind} in a ${m.card} card`;
    if (m.bl !== m.cardRadius || m.br !== m.cardRadius)
      problems.push(`${label}: the ${what} has bottom corners ${m.bl}/${m.br}, not the card's ${m.cardRadius}`);
    if (m.tl > m.cardRadius || m.tr > m.cardRadius || m.tl < m.cardRadius - m.border - 0.5)
      problems.push(`${label}: the ${what} has top corners ${m.tl}/${m.tr}, not the card's ${m.cardRadius} (less its border)`);
    if (!m.flush) problems.push(`${label}: the ${what} is not flush with the card's sides`);
  }
  await page.close();
}

async function checkCardGutter(width, height) {
  const label = `${width}px gap between cards`;
  const phone = width < 600;
  const gutter = phone ? 16 : 24;
  const cardGap = 8;
  const pages = [['Cards', 'cards', 'ul.mo-block-cards', true]];
  for (const [name, slug, selector, hasRows] of pages) {
    if (!existsSync(join(ROOT, `src/content/pages/blocks-${slug}.md`))) {
      console.log(`${label}: skipped the ${name} page, the site has none, which the demo has.`);
      continue;
    }
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    const response = await page.goto(new URL(`/blocks/${slug}/`, site).href).catch(() => null);
    if (!response || response.status() >= 400) {
      problems.push(`${label}: /blocks/${slug}/ did not open`);
      await page.close();
      continue;
    }
    await page.waitForSelector(selector, { timeout: 8000 }).catch(() => {});
    const m = await page.evaluate((sel) => {
      const root = getComputedStyle(document.documentElement);
      const gutter = root.getPropertyValue('--mo-sys-grid-gutter').trim();
      const token = parseFloat(gutter) * (gutter.endsWith('rem') ? parseFloat(root.fontSize) : 1);
      const el = document.querySelector(sel);
      const cs = el && getComputedStyle(el);
      return {
        token,
        column: el ? parseFloat(cs.columnGap) : null,
        row: el ? parseFloat(cs.rowGap) : null,
        wide: document.documentElement.scrollWidth - innerWidth,
      };
    }, selector);
    if (m.token !== gutter) problems.push(`${label}: the gutter is ${m.token}, not ${gutter}`);
    if (m.row === null) problems.push(`${label}: the ${name} page has no ${name} block`);
    else {
      if (hasRows && m.row !== cardGap) problems.push(`${label}: the ${name} row gap is ${m.row}, not ${cardGap}`);
      if (!Number.isNaN(m.column) && m.column !== cardGap && m.column !== 0)
        problems.push(`${label}: the ${name} column gap is ${m.column}, not ${cardGap}`);
    }
    if (m.wide > 1) problems.push(`${label}: the ${name} page scrolls sideways by ${m.wide}px`);
    await page.close();
  }
}

async function checkCardsEditorSpacing(width, height) {
  const label = `${width}px cards spacing in the editor`;
  const phone = width < 600;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label}: skipped, the site has no Cards page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#src/content/pages/blocks-cards.md'));
  await page.waitForSelector(
    'ul.mo-block-cards .mo-block-cards__card-title, ul.mo-block-cards .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
    {
      timeout: 30_000,
    },
  );
  const measure = (index) =>
    page.evaluate((i) => {
      const r = (e) => e.getBoundingClientRect();
      const px = (n) => Math.round(n * 10) / 10;
      const list = document.querySelector('ul.mo-block-cards');
      const cards = [...list.querySelectorAll('.mo-block-cards__card')];
      const card = cards[i];
      const c = r(card);
      const border = parseFloat(getComputedStyle(card).borderTopWidth);
      const media = card.querySelector('.mo-block-cards__card-icon');
      const title = card.querySelector(
        '.mo-block-cards__card-title, .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
      );
      const sub = card.querySelector(
        '.mo-block-cards__card-subhead, .mo-block-cards__card :is(.mo-elevated-card__subhead, .mo-filled-card__subhead, .mo-outlined-card__subhead)',
      );
      const text = card.querySelector(
        '.mo-block-cards__card-text, .mo-block-cards__card :is(.mo-elevated-card__supporting, .mo-filled-card__supporting, .mo-outlined-card__supporting)',
      );
      const cols = cards.filter((c) => Math.abs(r(c).top - r(cards[0]).top) < 1).length;
      return {
        sub: !!sub,
        top: px(r(media).top - c.top - border),
        left: px(r(title).left - c.left - border),
        right: px(c.right - border - r(title).right),
        bottom: px(
          c.bottom -
            border -
            r(
              card.querySelector(
                '.mo-block-cards__card-actions, .mo-block-cards__card :is(.mo-elevated-card__actions, .mo-filled-card__actions, .mo-outlined-card__actions)',
              ) ?? text,
            ).bottom,
        ),
        cols,
        rowHeights: cards.slice(0, cols).map((x) => px(r(x).height)),
        mediaToTitle: px(r(title).top - r(media).bottom),
        titleToSub: sub ? px(r(sub).top - r(title).bottom) : null,
        toText: px(r(text).top - r(sub ?? title).bottom),
        rowGap: cards.length > cols ? px(r(cards[cols]).top - r(cards[0]).bottom) : null,
        colGap: cols > 1 ? px(r(cards[1]).left - r(cards[0]).right) : null,
      };
    }, index);
  const want = (what, got, expected) => {
    if (got !== expected) problems.push(`${label}: ${what} is ${got}, not ${expected}`);
  };
  const rest = await measure(0);
  want('the subhead row of a card with none, at rest (present)', rest.sub, false);
  want('the room above the icon', rest.top, 16);
  want('the room at the left', rest.left, 16);
  want('the room at the right', rest.right, 16);
  if (rest.cols === 1) want('the room under the text', rest.bottom, 16);
  else if (new Set(rest.rowHeights).size !== 1)
    problems.push(`${label}: the cards of a row are not equally high (${rest.rowHeights.join(', ')})`);
  want('the icon to the headline', rest.mediaToTitle, 16);
  want('the headline to the text', rest.toText, 8);
  if (rest.rowGap !== null) want('the gap between cards in a column', rest.rowGap, 8);
  if (rest.colGap !== null) want('the gap between cards in a row', rest.colGap, 8);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('ul.mo-block-cards .mo-block-cards__card-actions > .mo-button.mo-is-text:first-child')].map((button) => {
      const range = document.createRange();
      range.selectNodeContents(button);
      const title = button.closest('.mo-block-cards__card').querySelector('.mo-block-cards__card-title');
      return Math.round(range.getBoundingClientRect().left - title.getBoundingClientRect().left);
    }),
  );
  if (!labels.length) problems.push(`${label}: no card has a text button`);
  for (const inset of new Set(labels)) want('the inset of the label of a text button from the headline', inset, 0);
  await page.locator('ul.mo-block-cards .mo-block-cards__card').first().locator('[data-field="title"]').focus();
  await page
    .waitForSelector(
      'ul.mo-block-cards .mo-block-cards__card:first-child .mo-block-cards__card-subhead, ul.mo-block-cards .mo-block-cards__card:first-child :is(.mo-elevated-card__subhead, .mo-filled-card__subhead, .mo-outlined-card__subhead)',
      {
        timeout: 10_000,
      },
    )
    .catch(() => {});
  const active = await measure(0);
  want('the subhead row of the active card (present)', active.sub, true);
  if (active.sub) {
    want('the headline to the subhead of the active card', active.titleToSub, 4);
    want('the subhead to the text of the active card', active.toText, 8);
  }
  await page.close();
}

async function checkCardsElevation(width, height) {
  const label = `${width}px cards elevation`;
  const phone = width < 600;
  const read = () =>
    Object.fromEntries(
      [
        ['elevated', 'ul.mo-block-cards .mo-block-cards__card.mo-elevated-card'],
        ['filled', 'ul.mo-block-cards .mo-block-cards__card.mo-filled-card'],
        ['outlined', 'ul.mo-block-cards .mo-block-cards__card.mo-outlined-card'],
      ].map(([kind, selector]) => {
        const card = document.querySelector(selector);
        return [kind, card ? getComputedStyle(card).boxShadow : null];
      }),
    );
  const none = /^(none|rgba\(0, 0, 0, 0\) 0px 0px 0px 0px)$/;
  const judge = (where, shadows) => {
    if (!shadows.elevated) problems.push(`${label} (${where}): no elevated card to measure`);
    else if (none.test(shadows.elevated)) problems.push(`${label} (${where}): an elevated card has no shadow`);
    for (const kind of ['filled', 'outlined'])
      if (!shadows[kind]) problems.push(`${label} (${where}): no ${kind} card to measure`);
      else if (isMaterialTheme() && !none.test(shadows[kind]))
        problems.push(`${label} (${where}): a ${kind} card has a shadow, Material 3 gives it none at rest`);
  };
  const open = (viewport) => browser.newPage({ viewport, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  const onSite = await open({ width, height });
  onSite.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (await onTestPage(onSite, label)) judge('site', await onSite.evaluate(read));
  await onSite.close();
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label} (editor): skipped, the site has no Cards page, which the demo has.`);
  const inEditor = await open({ width, height });
  inEditor.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(inEditor, site);
  await inEditor.evaluate(() => (location.hash = '#src/content/pages/blocks-cards.md'));
  await inEditor.waitForSelector(
    'ul.mo-block-cards .mo-block-cards__card-title, ul.mo-block-cards .mo-block-cards__card :is(.mo-elevated-card__headline, .mo-filled-card__headline, .mo-outlined-card__headline)',
    {
      timeout: 30_000,
    },
  );
  judge('editor', await inEditor.evaluate(read));
  await inEditor.close();
}

async function checkPlainCard(width, height) {
  const label = `${width}px plain card`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const link = page.locator('[data-part="Card"] a.mo-card--plain').first();
  await link.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: no plain card in the Card part`));
  if (!(await link.count())) return page.close();
  await link.scrollIntoViewIfNeeded();
  const read = () =>
    link.evaluate((card) => {
      const look = getComputedStyle(card);
      const media = card.querySelector('.mo-card__media');
      const headline = card.querySelector('.mo-card__headline');
      return {
        frame: [look.backgroundColor, look.borderTopWidth, look.boxShadow].join(' '),
        below: headline.getBoundingClientRect().top - media.getBoundingClientRect().bottom,
        aligned: headline.getBoundingClientRect().left - media.getBoundingClientRect().left,
        round: parseFloat(getComputedStyle(media).borderTopLeftRadius),
        color: getComputedStyle(headline).color,
        scale: getComputedStyle(media.querySelector('img')).scale,
        ring: look.outlineStyle === 'none' ? 0 : parseFloat(look.outlineWidth),
      };
    });
  const rest = await read();
  if (rest.frame !== 'rgba(0, 0, 0, 0) 0px none') problems.push(`${label}: it has a background, a border or a shadow (${rest.frame})`);
  if (rest.below <= 0) problems.push(`${label}: the text is not below the image`);
  if (Math.abs(rest.aligned) > 1) problems.push(`${label}: the text does not line up with the edge of the image (${rest.aligned}px)`);
  if (!rest.round) problems.push(`${label}: the image has no rounded corners`);
  if (rest.ring) problems.push(`${label}: it has a focus ring without focus`);
  await link.hover();
  await page.waitForTimeout(900);
  const hovered = await read();
  if (hovered.color === rest.color) problems.push(`${label}: the headline keeps its color when the link is pointed at`);
  if (!(parseFloat(hovered.scale) > 1)) problems.push(`${label}: the image does not grow when the link is pointed at (${hovered.scale})`);
  await page.mouse.down();
  const inside = await link.evaluate((card) => {
    const [ripple, box] = [card.querySelector('.mo-ripple'), card].map((el) => el?.getBoundingClientRect());
    return (
      Boolean(ripple) && ripple.top === box.top && ripple.left === box.left && ripple.width === box.width && ripple.height === box.height
    );
  });
  if (!inside) problems.push(`${label}: a press on the link draws no ripple over the card`);
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await page.keyboard.press('Shift');
  await link.focus();
  if (!(await read()).ring) problems.push(`${label}: a link with keyboard focus has no focus ring`);
  await link.evaluate((card) => card.style.setProperty('--mo-comp-plain-card-focus-indicator-thickness', '7px'));
  if ((await read()).ring !== 7) problems.push(`${label}: its focus ring does not follow its own token`);
  await page.close();
}

async function checkPlainCardThemed(scheme) {
  const label = `${scheme} plain card in a theme that sets its tokens`;
  const docs = readFileSync(new URL('../../docs/components/card/plain.md', import.meta.url), 'utf8');
  const own = ':root { --mo-comp-plain-card-media-shape: 5px; --mo-comp-plain-card-focus-indicator-thickness: 7px }';
  const theme = /```css\n([\s\S]*?)```/.exec(docs)[1] + own;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.evaluate((css) => {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    const card =
      '<a class="mo-card mo-card--plain" href="#"><div class="mo-card__media"></div><div class="mo-card__body"><div class="mo-card__headline">Headline</div><div class="mo-card__supporting">Text</div></div></a>';
    const roles = ['primary', 'secondary', 'tertiary', 'error'];
    const html = [...roles, ...roles.map((role) => `${role}-container`)]
      .map((color) => `<div class="mo-text-section mo-is-colored mo-is-${color}" data-plain="${color}"><div>${card}</div></div>`)
      .join('');
    document.body.insertAdjacentHTML('afterbegin', html);
  }, theme);
  for (const box of await page.locator('[data-plain]').all()) {
    await box.locator('a').hover();
    await page.waitForTimeout(500);
    const { color, ratios, shape, ring } = await box.evaluate((section) => {
      const rgb = (css) => {
        const c = document.createElement('canvas').getContext('2d');
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
      };
      const lum = (css) => {
        const [r, g, b] = rgb(css).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const under = lum(getComputedStyle(section).backgroundColor);
      return {
        color: section.dataset.plain,
        shape: getComputedStyle(section.querySelector('.mo-card__media')).borderTopLeftRadius,
        ring: getComputedStyle(section.querySelector('a')).getPropertyValue('--mo-comp-plain-card-focus-indicator-thickness'),
        ratios: ['headline', 'supporting'].map((part) => {
          const text = lum(getComputedStyle(section.querySelector(`.mo-card__${part}`)).color);
          return [part, (Math.max(text, under) + 0.05) / (Math.min(text, under) + 0.05)];
        }),
      };
    });
    if (shape !== '5px' || ring !== '7px')
      problems.push(`${label}: a ${color} section ignores the theme's image corners or focus ring (${shape}, ${ring})`);
    for (const [part, ratio] of ratios)
      if (ratio < 4.5) problems.push(`${label}: the ${part} in a ${color} section has a contrast of ${ratio.toFixed(2)}, not 4.5`);
  }
  await page.close();
}

async function checkCardMediaPlacement() {
  const label = 'card media at the side';
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label}: skipped, the site has no Cards page, which the demo has.`);
  const page = await browser.newPage({ locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const read = () =>
    [...document.querySelectorAll('.mo-card--media-leading, .mo-card--media-trailing')].map((card) => {
      const r = (e) => e.getBoundingClientRect();
      const [c, m, t] = [card, card.querySelector('[class*="__media-slot"], .mo-card__media'), card.querySelector('[class*="__body"]')].map(
        r,
      );
      const plain = card.matches('.mo-card--plain');
      const shown = r(card.querySelector('[class*="__media-slot"] :is(img, .mo-video__link), .mo-card__media img'));
      const edge = plain ? 0 : 1;
      const line = card.querySelector('.mo-divider');
      return {
        name: card.textContent.trim().slice(0, 40),
        plain,
        side: card.matches('.mo-card--media-leading') ? 'left' : 'right',
        moves: card.matches('.mo-card--media-top-from-large'),
        at: m.right <= t.left ? 'left' : t.right <= m.left ? 'right' : m.bottom <= t.top ? 'top' : 'over the text',
        high: m.height / m.width,
        share: m.width / (m.width + t.width),
        gap: plain ? Math.abs((m.top + m.bottom - t.top - t.bottom) / 2) : c.height - 2 * edge - m.height,
        empty: Math.max(shown.top - m.top, m.bottom - shown.bottom, shown.left - m.left, m.right - shown.right),
        line: line && r(line).top - r(line.previousElementSibling).bottom,
      };
    });
  const check = async (screen, width) => {
    await page.setViewportSize({ width, height: 900 });
    const where = `${screen} at ${width}px`;
    const cards = await page.evaluate(read);
    if (!cards.length) problems.push(`${label}: no card with its media at the side ${where}`);
    for (const card of cards) {
      const want = width < 840 || (card.moves && width >= 1200) ? 'top' : card.side;
      const what = `the media of "${card.name}" ${where}`;
      if (card.at !== want) problems.push(`${label}: ${what} is at the ${card.at}, not the ${want}`);
      if (card.line !== null && card.line < 16)
        problems.push(`${label}: "${card.name}" ${where} has ${card.line}px above its line, not 16px`);
      if (want === 'top' || card.at !== want) continue;
      if (card.high > 3) problems.push(`${label}: ${what} is ${card.high.toFixed(1)} times as high as it is wide`);
      if (Math.abs(card.share - 7 / 12) > 0.03) problems.push(`${label}: ${what} takes ${card.share.toFixed(2)} of the width, not 7 of 12`);
      if (card.gap > 1)
        problems.push(`${label}: ${what} ${card.plain ? 'is not centered beside the text' : `leaves ${card.gap}px of the side empty`}`);
      if (card.empty > 1) problems.push(`${label}: ${what} leaves ${card.empty}px of its own box empty`);
    }
  };
  for (const name of ['cards', 'image-and-text']) {
    await page.goto(new URL(`/blocks/${name}/`, site).href);
    for (const width of [839, 840, 1280]) await check(`on the site's ${name} page`, width);
  }
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  await page.waitForSelector('[data-part="Card"] .mo-card--plain');
  for (const width of [839, 840, 1280]) await check('in the Card part', width);
  for (const name of ['cards', 'image-and-text']) {
    await page.evaluate((file) => (location.hash = file), `#src/content/pages/blocks-${name}.md`);
    await page.waitForSelector(
      name === 'cards' ? 'ul.mo-editor-inline-cards .mo-outlined-card' : 'ul.mo-editor-inline-cards .mo-card--plain',
    );
    for (const width of [839, 840, 1280]) await check(`in the editor's ${name} page`, width);
  }
  await page.close();
}

async function checkImageAndText(width, height) {
  const label = `${width}px Image and text`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Show an image beside its text.' }).first().click();
  await page.waitForSelector('.mo-card--plain [data-field="title"]');
  await page.locator('.mo-card--plain [data-field="title"]').first().click();
  await page.keyboard.type('Baked every morning');
  const entries = await page.locator('.mo-block-cards__card').count();
  if (entries !== 1) problems.push(`${label}: a new block has ${entries} entries, not 1`);
  const slots = await page.locator('.mo-editor-inline-list-slot').evaluateAll((all) => all.map((slot) => slot.getAttribute('aria-label')));
  if (slots.includes('Icon') || !slots.includes('Image') || !slots.includes('Video'))
    problems.push(`${label}: an entry offers ${slots.join(', ')}, not Image and Video`);
  await page.locator('.mo-editor-inline-list-slot[aria-label="Image"]').click();
  await page.waitForTimeout(800);
  await chooseKind(page, 'Image');
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Select image$/ })
    .first()
    .click();
  await page.locator('dialog[open] [data-media-tile]').first().click();
  await page.waitForSelector('.mo-card__media img');
  await page
    .locator('dialog[open] button[aria-label="Close"], .mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]')
    .first()
    .click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(shots, `image-and-text-${width}.png`) });
  await page.locator('button', { hasText: /^Add item$/ }).click();
  await page.locator('.mo-editor-inline-list-slot[aria-label="Video"]').last().click();
  await page.waitForTimeout(500);
  await chooseKind(page, 'Video');
  await page.waitForTimeout(500);
  const asked = await page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last().innerText();
  if (!asked.includes('Video link')) problems.push(`${label}: Video on an empty entry asks for ${JSON.stringify(asked)}, not a video`);
  await page
    .locator('dialog[open] button[aria-label="Close"], .mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]')
    .first()
    .click();
  await page.locator('.ProseMirror p', { hasText: 'Hello' }).click();
  await page.waitForTimeout(500);
  const left = await page.locator('.mo-block-cards__card').count();
  if (left !== 1) problems.push(`${label}: an entry with Video pressed and nothing chosen is kept (${left} entries)`);
  await page.locator('.mo-card--plain [data-field="title"]').first().click();
  const drawn = () =>
    page.locator('.mo-block-cards__card').evaluate((card) => {
      const box = (e) => e.getBoundingClientRect();
      const list = card.closest('ul');
      const { backgroundColor, borderTopWidth, boxShadow } = getComputedStyle(card);
      return {
        look: [...card.classList].find((name) => /^mo-(card--plain|\w+-card)$/.test(name)),
        full: Math.abs(box(list).width - box(card).width) < 1,
        left: box(card.querySelector('img')).right <= box(card.querySelector('[data-field="title"]')).left,
        bare: backgroundColor === 'rgba(0, 0, 0, 0)' && borderTopWidth === '0px' && boxShadow === 'none',
        image: card.querySelector('img').currentSrc || card.querySelector('img').src,
        title: card.querySelector('[data-field="title"]').value,
      };
    });
  const made = await drawn();
  if (made.look !== 'mo-card--plain' || !made.full || !made.left || !made.bare)
    problems.push(`${label}: a new block is not plain, as wide as the page and with its image on the left (${JSON.stringify(made)})`);
  await toBlock(page);
  await page.getByRole('button', { name: 'Block settings' }).first().click();
  const settings = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  await settings.getByText('Items per row').first().waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: join(shots, `image-and-text-settings-${width}.png`) });
  const chosen = await settings.locator('input:checked').evaluateAll((all) => all.map((one) => one.value));
  if (!chosen.includes('Leading') || !chosen.includes('12'))
    problems.push(`${label}: its settings show ${chosen.join(', ')} as chosen, not Leading and 12`);
  const text = await settings.innerText();
  for (const absent of ['Container color', 'Outlined', 'Elevated', 'Ratio'])
    if (text.includes(absent)) problems.push(`${label}: its settings offer ${absent}`);
  const changeTo = async (name) => {
    await page.locator('.mo-editor-tools [aria-label="More"]:visible').first().click();
    for (const row of ['Change type', name])
      await page
        .locator('[role=menu] [role^=menuitem]', { hasText: new RegExp(`^${row}$`) })
        .filter({ visible: true })
        .first()
        .click();
    await page.waitForTimeout(500);
  };
  await changeTo('Cards');
  const framed = await drawn();
  if (framed.look !== 'mo-outlined-card' || framed.title !== made.title || framed.image !== made.image)
    problems.push(`${label}: changed to Cards it is not an outlined card with the same image and title (${JSON.stringify(framed)})`);
  await changeTo('Image and text');
  const back = await drawn();
  if (JSON.stringify(back) !== JSON.stringify(made))
    problems.push(`${label}: changed to Cards and back, it is ${JSON.stringify(back)}, not ${JSON.stringify(made)}`);
  await page.close();
}

async function checkCardDesigns(width, height) {
  const label = `${width}px card designs`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Show content and actions in cards.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await toBlock(page);
  await page.getByRole('button', { name: 'Block settings' }).first().click();
  const settings = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  const outlined = settings.getByRole('radio', { name: 'Outlined', exact: true });
  await outlined.waitFor({ state: 'attached', timeout: 10_000 }).catch(() => {});
  const designs = await outlined
    .evaluate((radio) => [...document.getElementsByName(radio.name)].map((r) => [...r.labels].map((l) => l.textContent.trim()).join('')))
    .catch(() => []);
  if (designs.join() !== 'Outlined,Filled,Elevated')
    problems.push(`${label}: a Cards block offers "${designs}", not "Outlined,Filled,Elevated"`);
  await page.close();
}

async function checkCardDivider(width, height) {
  const label = `${width}px card divider`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label}: skipped, the site has no Cards page, which the demo has.`);
  const phone = width < 600;
  const read = () =>
    [...document.querySelectorAll('ul.mo-block-cards .mo-block-cards__card')].map((card) => {
      const line = card.querySelector('.mo-divider');
      const actions = card.querySelector(
        ':is(.mo-elevated-card__actions, .mo-filled-card__actions, .mo-outlined-card__actions), .mo-block-cards__card-actions',
      );
      const box = card.getBoundingClientRect();
      const slot = card.querySelector('.mo-card--media-trailing [class$="__media-slot"]')?.getBoundingClientRect();
      const end = slot && slot.left > box.left + 2 ? slot.left : box.right;
      const l = line?.getBoundingClientRect();
      return {
        title: card.textContent.trim().slice(0, 14),
        lines: card.querySelectorAll('.mo-divider').length,
        buttons: !!actions,
        full: l ? Math.abs(l.left - box.left - 1) <= 2 && Math.abs(end - l.right - 1) <= 2 : null,
        above: l && actions ? l.bottom <= actions.getBoundingClientRect().top + 1 : null,
        tag: line?.tagName,
      };
    });
  const judge = (where, cards) => {
    const withLine = cards.filter((c) => c.lines);
    if (withLine.length !== 2)
      problems.push(`${label} (${where}): ${withLine.length} cards have a divider, not 2 (${JSON.stringify(cards)})`);
    for (const c of withLine) {
      if (c.tag !== 'HR') problems.push(`${label} (${where}): the divider is not the theme's <hr>`);
      if (!c.buttons) problems.push(`${label} (${where}): "${c.title}" has a divider and no buttons`);
      if (c.lines !== 1) problems.push(`${label} (${where}): "${c.title}" has ${c.lines} dividers, not 1`);
      if (!c.full) problems.push(`${label} (${where}): the divider on "${c.title}" is not from edge to edge`);
      if (!c.above) problems.push(`${label} (${where}): the divider on "${c.title}" is not above the buttons`);
    }
  };
  const onSite = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  onSite.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (await onTestPage(onSite, label)) judge('site', await onSite.evaluate(read));
  await onSite.close();
  const inEditor = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  inEditor.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(inEditor, site);
  await inEditor.evaluate(() => (location.hash = '#src/content/pages/blocks-cards.md'));
  await inEditor.waitForSelector('ul.mo-block-cards .mo-block-cards__card', { timeout: 30_000 });
  judge('editor', await inEditor.evaluate(read));
  await inEditor.close();
}

async function checkIconColor(width, height, scheme = 'light') {
  const label = `${width}px icon color (${scheme})`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Show text and images in a list.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.keyboard.type('First');
  await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot').first().click();
  const iconKind = page.getByRole('radio', { name: 'Icon', exact: true }).last();
  if (
    await iconKind.waitFor({ timeout: 2000 }).then(
      () => true,
      () => false,
    )
  )
    await iconKind.click();
  else if (
    !(await page
      .getByRole('group', { name: 'Icon', exact: true })
      .last()
      .isVisible()
      .catch(() => false))
  )
    problems.push(`${label}: the media sheet has no Icon kind`);
  const picker = page.getByRole('group', { name: 'Icon', exact: true }).last();
  await picker.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the icon picker did not open`));
  const colorState = () =>
    page.evaluate(() => {
      const group = document.querySelector('[role="group"][aria-label="Icon color"]');
      const grid = [...document.querySelectorAll('[role="group"][aria-label="Icon"]')].pop();
      return {
        rows: document.querySelectorAll('[role="group"][aria-label="Icon color"]').length,
        names: [...(group?.querySelectorAll('button') ?? [])].map((b) => b.getAttribute('aria-label')),
        visible: [...(group?.querySelectorAll('button') ?? [])]
          .map((b) => (b.querySelector('.mo-choice-group__label').getBoundingClientRect().width > 2 ? b.textContent.trim() : ''))
          .join(''),
        pressed: [...(group?.querySelectorAll('button') ?? [])]
          .filter((b) => b.getAttribute('aria-pressed') === 'true')
          .map((b) => b.getAttribute('aria-label')),
        tiles: [...(grid?.querySelectorAll('button[aria-pressed="true"]') ?? [])].length,
      };
    });
  const none = await colorState();
  if (none.rows !== 1) problems.push(`${label}: with no icon picked the sheet has ${none.rows} "Icon color" rows, not 1`);
  if (none.pressed.join() !== 'Text') problems.push(`${label}: with no color chosen "${none.pressed}" is selected, not Text`);
  if (none.tiles) problems.push(`${label}: with no icon picked ${none.tiles} tile(s) of the grid are selected`);
  if (none.visible) problems.push(`${label}: the colors show names ("${none.visible}"), not dots only`);
  await picker.getByRole('button').nth(1).click();
  await page.waitForTimeout(300);
  const choices = (await colorState()).names;
  if (choices.join() !== 'Text,Primary,Secondary,Tertiary')
    problems.push(`${label}: the icon's sheet has the colors "${choices}", not Text, Primary, Secondary, Tertiary`);
  const picked = await colorState();
  if (picked.pressed.join() !== 'Text')
    problems.push(`${label}: with an icon and no color chosen "${picked.pressed}" is selected, not Text`);
  if (picked.tiles !== 1) problems.push(`${label}: with an icon picked ${picked.tiles} tiles are selected, not 1`);
  const order = await page.evaluate(() => {
    const color = document.querySelector('[role="group"][aria-label="Icon color"]');
    const grid = [...document.querySelectorAll('[role="group"][aria-label="Icon"]')].pop();
    const tile = grid?.querySelector('button');
    if (!color || !tile) return null;
    return {
      dom: !!(color.compareDocumentPosition(tile) & Node.DOCUMENT_POSITION_FOLLOWING),
      screen: color.getBoundingClientRect().bottom <= tile.getBoundingClientRect().top + 1,
    };
  });
  if (!order) problems.push(`${label}: the sheet has no "Icon color" field or no icon tiles`);
  else if (!order.dom || !order.screen)
    problems.push(`${label}: the Icon color field is not above the first icon (DOM ${order.dom}, screen ${order.screen})`);
  const swatches = () =>
    page.evaluate(() => {
      const probe = document.createElement('i');
      document.body.append(probe);
      const colorOf = (role) => {
        probe.style.color = `var(--mo-sys-color-${role})`;
        return getComputedStyle(probe).color;
      };
      const chips = [...document.querySelectorAll('[role="group"][aria-label="Icon color"] button')];
      const out = chips.map((chip, i) => {
        const dot = chip.querySelector('.mo-choice-group__swatch');
        const box = dot?.getBoundingClientRect();
        const role = ['on-surface', 'primary', 'secondary', 'tertiary'][i];
        return {
          name: chip.textContent.trim(),
          pressed: chip.getAttribute('aria-pressed'),
          circle: !!dot && Math.abs(box.width - box.height) < 0.5 && getComputedStyle(dot).borderRadius !== '0px',
          color: dot ? getComputedStyle(dot).backgroundColor : null,
          want: colorOf(role),
          check: !!chip.querySelector('.mo-button__check'),
          width: Math.round(chip.getBoundingClientRect().width),
        };
      });
      probe.remove();
      return out;
    });
  const before = await swatches();
  for (const c of before) {
    if (!c.circle) problems.push(`${label}: the ${c.name} chip has no circle`);
    else if (c.color !== c.want) problems.push(`${label}: the ${c.name} circle is ${c.color}, not its role color ${c.want}`);
    if (c.check) problems.push(`${label}: the ${c.name} chip has a check`);
  }
  if (new Set(before.map((c) => c.want)).size !== 4)
    problems.push(`${label}: the four colors are not all different, so the circles prove nothing`);
  await page.getByRole('button', { name: 'Secondary', exact: true }).click();
  await page.waitForTimeout(300);
  const after = await swatches();
  const pressed = after.map((c) => c.pressed).join();
  if (pressed !== 'false,false,true,false')
    problems.push(`${label}: after Secondary was picked the chips are pressed ${pressed}, not false,false,true,false`);
  const tile = await page.evaluate(() => {
    const grid = [...document.querySelectorAll('[role="group"][aria-label="Icon"]')].pop();
    const probe = document.createElement('i');
    probe.style.color = 'var(--mo-sys-color-secondary)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.remove();
    const on = grid?.querySelector('button[aria-pressed="true"]');
    return { fill: on ? getComputedStyle(on).backgroundColor : null, want };
  });
  if (tile.fill !== tile.want) problems.push(`${label}: the chosen icon's tile is ${tile.fill}, not the Secondary color ${tile.want}`);
  if (before.map((c) => c.width).join() !== after.map((c) => c.width).join())
    problems.push(
      `${label}: the chips changed width when the choice changed (${before.map((c) => c.width)} to ${after.map((c) => c.width)})`,
    );
  if (after.some((c) => !c.circle || c.check)) problems.push(`${label}: after the choice changed a chip lost its circle or got a check`);
  await page.screenshot({ path: join(shots, `icon-color-${width}${scheme === 'dark' ? '-dark' : ''}.png`) });
  const gridColors = () =>
    page.evaluate(() => {
      const grid = [...document.querySelectorAll('[role="group"][aria-label="Icon"]')].pop();
      const probe = document.createElement('i');
      document.body.append(probe);
      const roleColor = (role) => {
        probe.style.color = `var(--mo-sys-color-${role})`;
        return getComputedStyle(probe).color;
      };
      const tiles = [...(grid?.querySelectorAll('button:not([aria-pressed="true"])') ?? [])].filter((b) => b.querySelector('svg'));
      const colors = [...new Set(tiles.map((b) => getComputedStyle(b).color))];
      const pixel = (css) => {
        const c = document.createElement('canvas').getContext('2d');
        c.canvas.width = c.canvas.height = 1;
        c.fillStyle = '#000';
        c.fillRect(0, 0, 1, 1);
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        return [...c.getImageData(0, 0, 1, 1).data];
      };
      const lum = ([r, g, b]) =>
        [r, g, b]
          .map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      let behind = 'rgb(0, 0, 0)';
      for (let n = tiles[0]; n; n = n.parentElement) {
        const bg = getComputedStyle(n).backgroundColor;
        if (n !== tiles[0] && pixel(bg).join() !== '0,0,0,255' && !/rgba\(.*, 0\)|transparent/.test(bg)) {
          behind = bg;
          break;
        }
      }
      const [a, b] = [lum(pixel(colors[0] ?? '#000')), lum(pixel(behind))].sort((x, y) => y - x);
      const out = {
        contrast: (a + 0.05) / (b + 0.05),
        count: tiles.length,
        colors,
        secondary: roleColor('secondary'),
        tertiary: roleColor('tertiary'),
      };
      probe.remove();
      return out;
    });
  const grid = await gridColors();
  if (grid.count < 5) problems.push(`${label}: the picker's grid has only ${grid.count} unchosen icons`);
  else if (grid.colors.join() !== grid.secondary)
    problems.push(`${label}: after Secondary the grid's icons are ${grid.colors.join(' / ')}, not the secondary color ${grid.secondary}`);
  console.log(`icon grid contrast ${width}px ${scheme} secondary: ${grid.contrast.toFixed(2)}`);
  if (grid.contrast < 3)
    shortfall('1.4.11', 'icon', `${label}: the secondary icons on the grid have contrast ${grid.contrast.toFixed(2)}:1, under 3:1`);
  await page.getByRole('button', { name: 'Tertiary', exact: true }).click();
  await page.waitForTimeout(300);
  const tertiary = await gridColors();
  console.log(`icon grid contrast ${width}px ${scheme} tertiary: ${tertiary.contrast.toFixed(2)}`);
  if (tertiary.contrast < 3)
    shortfall('1.4.11', 'icon', `${label}: the tertiary icons on the grid have contrast ${tertiary.contrast.toFixed(2)}:1, under 3:1`);
  if (tertiary.colors.join() !== tertiary.tertiary)
    problems.push(
      `${label}: after Tertiary the grid's icons are ${tertiary.colors.join(' / ')}, not the tertiary color ${tertiary.tertiary}`,
    );
  await page.getByRole('button', { name: 'Secondary', exact: true }).click();
  await page.waitForTimeout(300);
  await page
    .locator('dialog[open] button[aria-label="Close"]')
    .click({ timeout: 2000 })
    .catch(() => {});
  await page.waitForTimeout(300);
  await leaveBlock(page);
  await page.waitForTimeout(400);
  const drawn = await page.evaluate(() => {
    const row = document.querySelector('.mo-editor-inline-list-row[data-icon-color="secondary"]');
    const probe = document.createElement('i');
    probe.style.color = 'var(--mo-sys-color-secondary)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.style.color = 'var(--mo-sys-color-primary)';
    const primary = getComputedStyle(probe).color;
    probe.remove();
    return { row: !!row, icon: row ? getComputedStyle(row.querySelector('.mo-editor-inline-list-slot')).color : null, want, primary };
  });
  if (!drawn.row) problems.push(`${label}: the row has no data-icon-color="secondary" after Secondary was picked`);
  else if (drawn.icon !== drawn.want) problems.push(`${label}: the icon is ${drawn.icon}, not the secondary color ${drawn.want}`);
  else if (drawn.want === drawn.primary) problems.push(`${label}: secondary and primary are the same color, so the check proves nothing`);
  await page.close();
}

async function coveredControls(page, index) {
  return page.evaluate(async (index) => {
    const out = [];
    const tested = { media: 0, button: 0, add: 0 };
    for (const block of [document.querySelectorAll('.ProseMirror > .mo-site-block')[index]]) {
      for (const el of block.querySelectorAll('.mo-editor-inline-card-media, .mo-editor-inline-card-button, [data-add-button]')) {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        tested[el.matches('.mo-editor-inline-card-media') ? 'media' : el.matches('[data-add-button]') ? 'add' : 'button']++;
        const top = document.elementFromPoint(x, y);
        if (top && (top === el || el.contains(top))) continue;
        const name = (n) =>
          n ? `${n.tagName.toLowerCase()}${n.className ? '.' + String(n.className).trim().split(/\s+/).join('.') : ''}` : 'nothing';
        out.push(`${name(el)} (row ${el.closest('[data-row]')?.getAttribute('data-row') ?? '?'}) is covered by ${name(top)}`);
      }
    }
    return { out, tested };
  }, index);
}

async function checkCanvasButtons(width, height) {
  const label = `${width}px canvas buttons`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  for (const [file, block, name] of [
    ['blocks-cards.md', 3, 'Cards'],
    ['blocks-carousel.md', 4, 'Carousel'],
  ]) {
    if (!existsSync(join(ROOT, 'src/content/pages', file))) {
      console.log(`${label}: skipped ${name}, the site has no ${file}, which the demo has.`);
      continue;
    }
    await page.evaluate((f) => (location.hash = `#src/content/pages/${f}`), file);
    await page.waitForSelector('.ProseMirror > .mo-site-block', { timeout: 30_000 });
    await page.waitForTimeout(1200);
    const where = `${label} in ${name}`;
    const seen = new Set();
    const total = { media: 0, button: 0, add: 0 };
    const report = (state, { out: found, tested }) => {
      for (const k of Object.keys(total)) total[k] = Math.max(total[k], tested[k]);
      for (const f of found) if (!seen.has(`${state}${f}`)) (seen.add(`${state}${f}`), problems.push(`${where}, ${state}: ${f}`));
    };
    const rows = page.locator('.ProseMirror > .mo-site-block').nth(block).locator('[data-row]');
    const n = await rows.count();
    if (!n) {
      problems.push(`${where}: block ${block} of ${file} has no items`);
      continue;
    }
    for (let i = 0; i < n; i++) {
      const title = page.locator('.ProseMirror > .mo-site-block').nth(block).locator(`[data-row="${i}"] [data-field="title"]`).first();
      await title.scrollIntoViewIfNeeded();
      const box = await title.boundingBox();
      if (!box) continue;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(500);
      report(`item ${i} selected after a tap`, await coveredControls(page, block));
      for (let k = 0; k < 8; k++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(150);
        report(`item ${i} selected after Tab ${k + 1}`, await coveredControls(page, block));
      }
    }
    await page.evaluate(() => document.activeElement?.blur?.());
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    report('no item selected', await coveredControls(page, block));
    if (!total.media || !total.button || !total.add)
      problems.push(
        `${where}: the unit tested ${total.media} Media buttons, ${total.button} Card buttons and ${total.add} Add buttons, so it proves nothing`,
      );
  }
  await page.close();
}
async function checkCardsLightbox(width, height) {
  const label = `${width}px card lightbox`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-cards.md')))
    return void console.log(`${label}: skipped, the site has no Cards page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.goto(new URL('/blocks/cards/', site).href);
  const block = page.locator('[data-filterable]:has(> dialog[data-lightbox])').first();
  const cards = block.locator('a.mo-block-cards__card');
  const dialog = block.locator('dialog[data-lightbox]');
  const count = dialog.locator('[data-lightbox-count]');
  const second = cards.nth(1);
  const back = () => second.evaluate((el) => el === document.activeElement);
  await block.locator('[data-filter-chips]:not([hidden])').waitFor();

  await second.click();
  await dialog.locator('.mo-lightbox__item').nth(2).waitFor();
  const text = (await count.textContent())?.trim();
  if (text !== '2 of 3') problems.push(`${label}: the count reads "${text}", not "2 of 3"`);
  const captioned = await dialog.locator('.mo-lightbox__item').nth(1).textContent();
  if (!captioned?.includes('Home')) problems.push(`${label}: the chosen image shows "${captioned}", not its caption`);
  await page.waitForTimeout(500);
  await dialog.locator('[data-dialog-close]').click();
  await dialog.waitFor({ state: 'hidden' });
  if (!(await back())) problems.push(`${label}: the close button does not give the focus back to the card`);

  await page.keyboard.press('Enter');
  await dialog.waitFor();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  if (!(await back())) problems.push(`${label}: Escape does not give the focus back to the card`);

  await block.locator('[data-keyword="editor"]').click();
  await second.click();
  await dialog.waitFor();
  const filtered = (await count.textContent())?.trim();
  if (filtered !== '2 of 2') problems.push(`${label}: with a filter the count reads "${filtered}", not "2 of 2"`);
  await page.close();
}

export function register(unit) {
  for (const [w, h] of [
    [390, 844],
    [840, 900],
    [1280, 900],
  ])
    unit(`checkCanvasButtons ${w}`, () => checkCanvasButtons(w, h));
  for (const width of [375, 1280]) unit(`checkCardImage ${width}`, () => checkCardImage(width));
  for (const width of [375, 1280]) unit(`checkMediaSheet ${width}`, () => checkMediaSheet(width, width < 600 ? 740 : 900));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    unit(`checkImageGrid ${width}`, () => checkImageGrid(width, height));
  unit('checkCardsSpacing 768', () => checkCardsSpacing(768, 1024));
  unit('checkCardGutter 768', () => checkCardGutter(768, 1024));
  unit('checkCardsEditorSpacing 768', () => checkCardsEditorSpacing(768, 1024));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    unit(`checkCardDivider ${width}`, () => checkCardDivider(width, height));
  unit('checkPlainCard 1280', () => checkPlainCard(1280, 900));
  for (const scheme of ['light', 'dark']) unit(`checkPlainCardThemed ${scheme}`, () => checkPlainCardThemed(scheme));
  unit('checkCardMediaPlacement', checkCardMediaPlacement);
  unit('checkImageAndText 1280', () => checkImageAndText(1280, 900));
  unit('checkCardDesigns 1280', () => checkCardDesigns(1280, 900));
  unit('checkCardsElevation 768', () => checkCardsElevation(768, 1024));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ]) {
    unit(`checkCardsSpacing ${width}`, () => checkCardsSpacing(width, height));
    unit(`checkCardGutter ${width}`, () => checkCardGutter(width, height));
    unit(`checkCardMediaCorners ${width}`, () => checkCardMediaCorners(width, height));
    unit(`checkCardsLightbox ${width}`, () => checkCardsLightbox(width, height));
    unit(`checkCardsEditorSpacing ${width}`, () => checkCardsEditorSpacing(width, height));
    unit(`checkCardsElevation ${width}`, () => checkCardsElevation(width, height));
    for (const scheme of ['light', 'dark']) unit(`checkPostMeta ${width} ${scheme}`, () => checkPostMeta(width, height, scheme));
    for (const scheme of ['light', 'dark']) unit(`checkCardIconText ${width} ${scheme}`, () => checkCardIconText(width, height, scheme));
    for (const scheme of ['light', 'dark']) unit(`checkIconColor ${width} ${scheme}`, () => checkIconColor(width, height, scheme));
  }
  for (const w of [375, 1280]) unit(`checkCardHeadline ${w}`, () => checkCardHeadline(w, w < 600 ? 740 : 900));
  for (const [w, h, how] of [
    [375, 740, 'tap'],
    [768, 1024, 'click'],
    [768, 1024, 'tap'],
    [1280, 900, 'click'],
  ])
    unit(`checkCardClickActivates ${w} ${how}`, () => checkCardClickActivates(w, h, how));
  unit('checkPostMeta 768 light', () => checkPostMeta(768, 900, 'light'));
  unit('checkPostMeta 768 dark', () => checkPostMeta(768, 900, 'dark'));
}
