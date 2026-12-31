import { join } from 'node:path';
import { openEditor } from '../built-site.mjs';
import { FIXTURE_PAGE, browser, problems, shots, site } from './support/context.mjs';
import {
  barOrMore,
  barTools,
  chooseKind,
  inlineBlocks,
  inlineSingles,
  pressInsert,
  pressMore,
  pressTool,
  ratioOf,
  saveOrClose,
  leaveBlock,
  toItem,
} from './support/shared.mjs';
import { shortfall } from './support/statement.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';

async function chooseOption(page, name) {
  await page
    .locator('.mo-choice-group[data-form]')
    .filter({ hasText: new RegExp(name) })
    .filter({ visible: true })
    .last()
    .waitFor();
  const button = page.getByRole('button', { name, exact: true }).filter({ visible: true });
  if (await button.count()) return void (await button.last().click());
  await page
    .locator('.mo-choice-group__list .mo-list__item-content')
    .filter({ hasText: new RegExp(`^${name}$`) })
    .filter({ visible: true })
    .last()
    .click();
}

async function checkInlineSingle(width, height, { name, hint, field, text, slot }) {
  const label = `${width}px inline ${name}`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'tap');
  await page.locator('dialog[open] button', { hasText: hint }).first().click();
  await page.waitForSelector(`.mo-site-block-inline [data-field="${field}"]`);
  await page.keyboard.type(text);
  await page.waitForTimeout(300);
  const state = () =>
    page.evaluate(
      (f) => ({
        value: document.querySelector(`.mo-site-block-inline [data-field="${f}"]`)?.value ?? null,
        add: document.querySelectorAll('[data-add-row]').length,
        next: document.querySelectorAll('.mo-editor-inline-list-row-next').length,
        outline: getComputedStyle(document.querySelector('.mo-site-block-inline .mo-editor-inline-list-row-active')).outlineStyle,
        slot: !!document.querySelector('.mo-site-block-inline .mo-editor-inline-list-slot'),
      }),
      field,
    );
  const one = await state();
  if (one.value !== text) problems.push(`${label}: typed "${text}", the field has "${one.value}"`);
  if (one.add) problems.push(`${label}: a single block has an add button`);
  if (one.next) problems.push(`${label}: a single block shows a faded empty item`);
  if (one.outline !== 'dotted') problems.push(`${label}: the active block has outline ${one.outline}, not dotted`);
  if (one.slot !== slot) problems.push(`${label}: the slot is ${one.slot ? 'shown' : 'missing'}`);
  await page.screenshot({ path: join(shots, `inline-${name}-${width}.png`) });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  if ((await state()).value !== text) problems.push(`${label}: Enter changed the text`);
  await page.close();
}

async function checkIconSlots(width, height, { name, hint, field = 'title' }) {
  const label = `${width}px icon control in ${name}`;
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
  await page.locator('dialog[open] button', { hasText: hint }).first().click();
  await page.waitForSelector(`.mo-editor-inline-list-row-active [data-field="${field}"]`, { timeout: 8000 });
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  await page.locator('[data-add-row]').click();
  await page.waitForTimeout(300);
  await page.keyboard.type('Two');
  await page.waitForTimeout(300);
  const slotOf = (row) => page.locator(`[data-row="${row}"] .mo-editor-inline-list-slot[aria-label="Icon"]`);
  const controlOf = (row) => (name === 'cards' ? page.locator(`[data-row="${row}"] .mo-editor-inline-card-media`) : slotOf(row));
  if ((await slotOf(1).count()) !== 1) problems.push(`${label}: the active row has no icon control`);
  else if (!(await slotOf(1).evaluate((b) => b.tagName === 'BUTTON' && b.querySelectorAll('svg').length === 1)))
    problems.push(`${label}: the icon control of the active row is not a button with its plus`);
  if (await slotOf(0).count()) problems.push(`${label}: a row with no icon that is not active shows an icon control`);
  await page.locator(`[data-row="0"] [data-field="${field}"]`).click();
  await slotOf(0).click();
  await chooseKind(page, 'Icon');
  const picker = page.getByRole('group', { name: 'Icon', exact: true }).last();
  await picker.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the icon control did not open the icon picker`));
  await picker.getByRole('button').nth(1).click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator(`[data-row="1"] [data-field="${field}"]`).click();
  await page.waitForTimeout(300);
  if (!(await page.locator('[data-row="1"].mo-editor-inline-list-row-active').count()))
    problems.push(`${label}: the second row is not active`);
  if ((await controlOf(0).count()) !== 1) problems.push(`${label}: a row with an icon that is not active has no icon control`);
  else {
    await controlOf(0).click({ position: { x: 3, y: 12 } });
    await page.waitForTimeout(400);
    const opened =
      name === 'buttons' ? page.getByRole('group', { name: 'Icon', exact: true }).last() : page.locator('.mo-editor-media-panel').last();
    if (!(await opened.isVisible().catch(() => false)))
      problems.push(`${label}: a tap on the icon of a row that is not active does not open its media sheet`);
    if (!(await page.locator('[data-row="0"].mo-editor-inline-list-row-active').count()))
      problems.push(`${label}: a tap on the icon of a row that is not active does not make it the active row`);
  }
  await page.close();
}

async function checkFilledSlotRing(scheme, sectionColor) {
  const label = `${scheme} inline buttons slot ring${sectionColor ? ` on ${sectionColor}` : ''}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US', colorScheme: scheme });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Prompt actions with buttons.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="label"]', { timeout: 8000 });
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  if (sectionColor)
    await page.evaluate((color) => {
      for (const el of document.querySelector('.ProseMirror').children) {
        if (el.classList.contains('mo-editor-section-picture')) continue;
        el.setAttribute('data-section-color', color);
        el.setAttribute('data-section-box', 'only');
      }
    }, sectionColor);
  await page.waitForTimeout(300);
  await page.locator('.mo-site-block-inline [data-field="label"]').first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="label"]');
  let onSlot = false;
  for (let i = 0; i < 4 && !onSlot; i++) {
    await page.keyboard.press('Shift+Tab');
    onSlot = await page.evaluate(() => !!document.activeElement?.matches('.mo-button.mo-is-filled .mo-editor-inline-list-slot'));
  }
  if (!onSlot) problems.push(`${label}: Shift+Tab did not reach the icon control inside the filled button`);
  else {
    const m = await page.evaluate(`(() => {
      ${ratioOf}
      const slot = document.activeElement;
      const button = slot.closest('.mo-button.mo-is-filled');
      const cs = getComputedStyle(slot);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), ratio: ratio(cs.outlineColor, button, 1, button) };
    })()`);
    if (m.style === 'none' || m.width < 2) problems.push(`${label}: the focused icon control has no ring (${m.style} ${m.width}px)`);
    else if (m.ratio < 3)
      shortfall('1.4.11', 'focus-ring', `${label}: the ring is ${m.ratio.toFixed(2)}:1 against the filled button, under 3:1`);
  }
  await page.close();
}

const M3_BUTTON = {
  xsmall: { height: 32, icon: 20, gap: 4, lead: 12 },
  small: { height: 40, icon: 20, gap: 8, lead: 16 },
  medium: { height: 56, icon: 24, gap: 8, lead: 24 },
  large: { height: 96, icon: 32, gap: 12, lead: 48 },
  xlarge: { height: 136, icon: 40, gap: 16, lead: 64 },
};
async function checkInlineButtonMeasure(width, height) {
  const label = `${width} inline button measures`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', hasTouch: width < 600, isMobile: width < 600 });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Prompt actions with buttons.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="label"]', { timeout: 8000 });
  await page.keyboard.type('Book');
  await page.waitForTimeout(300);
  const found = await page.evaluate(() => {
    const sizes = ['xlarge', 'large', 'medium', 'xsmall'];
    return [...document.querySelectorAll('.mo-editor-inline-button')].map((button) => {
      const box = (e) => e.getBoundingClientRect();
      const slot = button.querySelector('.mo-editor-inline-list-slot');
      const field = button.querySelector('.mo-editor-inline-list-field');
      const b = box(button);
      const f = box(field);
      const s = slot && box(slot);
      return {
        size: sizes.find((x) => button.classList.contains(`mo-is-${x}`)) ?? 'small',
        height: b.height,
        labelOffset: f.top + f.height / 2 - (b.top + b.height / 2),
        iconOffset: s ? s.top + s.height / 2 - (b.top + b.height / 2) : 0,
        icon: s?.width,
        gap: s ? f.left - s.right : undefined,
        lead: s ? s.left - b.left : undefined,
      };
    });
  });
  if (!found.length) problems.push(`${label}: no button found`);
  const material = isMaterialTheme();
  for (const m of found) {
    const want = M3_BUTTON[m.size];
    const off = (what, got, exp) =>
      Math.abs(got - exp) > 0.5 && problems.push(`${label}: ${m.size} button ${what} is ${got.toFixed(1)}, Material 3 says ${exp}`);
    if (material) off('height', m.height, want.height);
    else if (m.height < 24)
      shortfall(
        '2.5.8',
        'target-size',
        `${label}: ${m.size} button is ${m.height.toFixed(1)} px high, under WCAG 2.2 AA's 24 px target size`,
      );
    off('label centre is off the button centre by', m.labelOffset, 0);
    off('icon centre is off the button centre by', m.iconOffset, 0);
    if (material && m.icon !== undefined) {
      off('icon size', m.icon, want.icon);
      off('icon-label space', m.gap, want.gap);
      off('leading space', m.lead, want.lead);
    }
  }
  await page.close();
}

async function checkListDesigns(width, height) {
  const label = `${width}px inline list designs`;
  const phone = width < 600;
  const looks = [
    { look: 'List', hint: 'Show text and images in a list.' },
    { look: 'List, Segmented', hint: 'Show text and images in a list.', card: true },
    { look: 'Expandable list', hint: 'Show list items that expand and collapse.', expand: true },
    { look: 'Expandable list, Segmented', hint: 'Show list items that expand and collapse.', card: true, expand: true },
  ];
  const seen = [];
  for (const { look, hint, card, expand } of looks) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label} (${look}): ${e.message}`));
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#new/pages'));
    await page.waitForSelector('.ProseMirror');
    await page.click('.ProseMirror');
    await page.keyboard.type('Hello');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.ProseMirror p:nth-child(2)');
    await pressInsert(page, 'click');
    await page.locator('dialog[open] button', { hasText: hint }).first().click();
    await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]', { timeout: 8000 });
    await page.keyboard.type('First');
    if (card) {
      await pressMore(page, 'Edit');
      await chooseOption(page, 'Segmented');
      await saveOrClose(page, 'last');
      await page.locator('.mo-is-segmented:not([role="radiogroup"])').first().waitFor({ timeout: 8000 });
    }
    await page.locator('[data-add-row]').waitFor({ timeout: 8000 });
    const got = await page.evaluate(
      (expand) => ({
        slots: [...document.querySelectorAll('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot')].map((x) =>
          x.getAttribute('aria-label'),
        ),
        add: [...document.querySelectorAll('[data-add-row]')].map((x) => x.textContent.trim()),
        own: document.querySelectorAll(`[data-row-link], ${expand ? '' : '[data-add-button], '}[data-row-arrow]`).length,
        edge: (() => {
          const row = document.querySelector('.mo-editor-inline-list-row-active');
          const box = row?.matches('.mo-list__item-container') ? row : row?.querySelector('.mo-list__item-container');
          const lead = box?.querySelector('.mo-list__item-leading');
          const text = document.querySelector('.ProseMirror p')?.getBoundingClientRect().left;
          return box && lead && text !== undefined
            ? {
                layer: box.getBoundingClientRect().left - text,
                icon: lead.getBoundingClientRect().left - text,
                wide: document.documentElement.scrollWidth - window.innerWidth,
              }
            : null;
        })(),
        end: (() => {
          const row = document.querySelector('.mo-editor-inline-list-row-active');
          const slot = row?.querySelector('.mo-editor-inline-list-slot[aria-label="Page"]');
          const field = row?.querySelector('[data-field="title"]');
          return !!slot && !!field && slot.getBoundingClientRect().left >= field.getBoundingClientRect().left;
        })(),
      }),
      expand,
    );
    if (!expand) await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Page"]').click();
    const sheet = page.locator('dialog[open]');
    const opened = expand
      ? false
      : await sheet
          .getByText('No page', { exact: true })
          .first()
          .waitFor({ timeout: 4000 })
          .then(() => true)
          .catch(() => false);
    const rowSheet = await page.getByText('Row settings').filter({ visible: true }).count();
    let kept = true;
    let iconFilled = true;
    let iconBack = true;
    if (opened) {
      const slot = page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Page"]');
      const iconNow = () =>
        slot
          .locator('svg')
          .first()
          .evaluate((el) => el.outerHTML);
      const iconEmpty = await iconNow();
      await sheet.locator('[role="option"]:not(:has-text("No page"))').first().click();
      await page.waitForTimeout(300);
      iconFilled = (await iconNow()) !== iconEmpty;
      await slot.click();
      await sheet.getByText('No page', { exact: true }).first().waitFor({ timeout: 4000 });
      kept = (await sheet.locator('[role="option"][aria-selected="true"]:not(:has-text("No page"))').count()) === 1;
      await sheet.getByText('No page', { exact: true }).first().click();
      await page.waitForTimeout(300);
      iconBack = (await iconNow()) === iconEmpty;
    }
    const closed = await sheet.count().then((n) => n === 0);
    await pressMore(page, 'Edit');
    await page.waitForTimeout(400);
    const items = await page
      .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
      .getByText(/^Rows?$|^Add row$/)
      .count();
    seen.push({ look, card, ...got, opened, kept, iconFilled, iconBack, rowSheet, closed, items });
    await page.close();
  }
  const [first] = seen;
  if (first.slots.join() !== 'Icon,Page') problems.push(`${label}: the List's active row has the slots "${first.slots}", not "Icon,Page"`);
  for (const one of seen) {
    const expand = one.look.startsWith('Expandable');
    const wantSlots = expand ? 'Icon' : first.slots.join();
    if (one.slots.join() !== wantSlots) problems.push(`${label}: ${one.look} has the slots "${one.slots}", not "${wantSlots}"`);
    if (one.add.join() !== 'Add list row') problems.push(`${label}: ${one.look} has the add button "${one.add}", not "Add list row"`);
    if (one.own) problems.push(`${label}: ${one.look} has a text row or a button of its own for the row's link`);
    if (!expand && !one.end) problems.push(`${label}: ${one.look}: the link slot is not at the end of the row`);
    if (!one.edge) problems.push(`${label}: ${one.look}: no row layer or leading icon to measure`);
    else {
      const [layer, icon] = one.card || expand ? [0, 16] : [-16, 0];
      if (isMaterialTheme() && Math.abs(one.edge.layer - layer) > 0.5)
        problems.push(`${label}: ${one.look}: the row starts ${one.edge.layer} px from the text's edge, not ${layer}`);
      if (isMaterialTheme() && Math.abs(one.edge.icon - icon) > 1)
        problems.push(`${label}: ${one.look}: the leading icon starts ${one.edge.icon} px from the text's edge, not ${icon}`);
      if (one.edge.wide > 0.5) problems.push(`${label}: ${one.look}: the page scrolls sideways by ${one.edge.wide}px`);
    }
    if (!expand && !one.opened) problems.push(`${label}: ${one.look}: the link slot did not open the page picker`);
    if (!one.kept) problems.push(`${label}: ${one.look}: the page picked is not on the row`);
    if (!one.iconFilled) problems.push(`${label}: ${one.look}: the link button's icon does not change when a page is set (filled)`);
    if (!one.iconBack) problems.push(`${label}: ${one.look}: the link button's icon is not outlined again after No page`);
    if (one.rowSheet) problems.push(`${label}: ${one.look}: a Row settings sheet opened`);
    if (!one.closed) problems.push(`${label}: ${one.look}: the page picker stays open after No page`);
    if (one.items) problems.push(`${label}: ${one.look}: Block settings lists the rows`);
  }
}
async function checkInlineBlock(width, height, { name, hint, add, surface, noEdit, rowLink, noRowLink, field = 'title', open, start = 1 }) {
  const label = `${width}px inline ${name}`;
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
  await page.locator('dialog[open] button', { hasText: hint }).first().click();
  try {
    await page.waitForSelector(`.mo-editor-inline-list-row-active [data-field="${field}"]`, { timeout: 8000 });
  } catch {
    problems.push(`${label}: the block was not typed in place (no active row with a "${field}" field)`);
    return page.close();
  }
  const faded = await page.locator('.mo-editor-inline-list-row-next').count();
  if (faded !== start) problems.push(`${label}: a new block starts with ${faded} empty, faded items, not ${start}`);
  if ((await page.locator('.mo-editor-inline-list-row-active').count()) !== 1)
    problems.push(`${label}: not exactly one active item at the start`);
  if (name === 'cards') {
    const slots = await page
      .locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-slots .mo-editor-inline-list-slot')
      .evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')));
    if (slots.join() !== 'Icon,Image,Video')
      problems.push(`${label}: the active card's media buttons are "${slots}", not "Icon,Image,Video"`);
    if (await page.locator('.mo-editor-inline-list-row-active [aria-label="Link"]').count())
      problems.push(`${label}: the card has a link slot (the link is in the toolbar)`);
    const next = await page
      .locator('.mo-editor-inline-list-row-active .mo-block-cards__card-actions .mo-editor-inline-card-next-button')
      .allTextContents();
    if (next.join() !== 'Add button') problems.push(`${label}: the active card's action area has "${next}", not "Add button"`);
    const fields = await page.evaluate(() =>
      [...document.querySelectorAll('.mo-editor-inline-list-row-active [data-field]')].map((f) => f.dataset.field),
    );
    if (fields.join() !== 'title,subhead,text')
      problems.push(`${label}: the typed fields of a card are "${fields}", not "title,subhead,text"`);
  }
  if (name === 'buttons') {
    const hint = await page.evaluate(() => {
      const row = document.querySelector('.mo-editor-inline-list-row-active');
      const field = row.querySelector('.mo-editor-inline-list-field');
      const out = {};
      const was = row.className;
      for (const kind of ['filled', 'tonal', 'outlined', 'text']) {
        row.classList.remove('mo-is-filled', 'mo-is-tonal', 'mo-is-outlined', 'mo-is-text');
        row.classList.add(kind === 'text' ? 'mo-is-text' : `mo-is-${kind}`);
        out[kind] = [getComputedStyle(field, '::placeholder').color, getComputedStyle(row).color, getComputedStyle(field).color];
      }
      row.className = was;
      return out;
    });
    for (const [kind, [hintColor, rowColor, fieldColor]] of Object.entries(hint))
      if (hintColor !== rowColor || fieldColor !== rowColor)
        problems.push(`${label}: the ${kind} button's hint is ${hintColor} and its text ${fieldColor}, not its own ${rowColor}`);
    {
      const kinds = ['Filled', 'Tonal', 'Outlined', 'Text'];
      await page.locator('.mo-editor-inline-list-row-active [data-field="label"]').first().fill('Go');
      await page.waitForTimeout(300);
      await page
        .locator('.mo-editor-inline-list-row-active [aria-label="Button options"]')
        .click({ timeout: 4000 })
        .catch(() => problems.push(`${label}: the active button has no menu control`));
      const menu = page.locator('[role=menu][aria-label="Button"]');
      await menu.waitFor({ timeout: 4000 }).catch(() => problems.push(`${label}: the button's menu does not open`));
      await menu
        .locator('[role^=menuitem]')
        .first()
        .waitFor({ timeout: 4000 })
        .catch(() => {});
      const names = (await menu.locator('[role^=menuitem]').allTextContents()).map((n) => n.trim());
      const styles = names.filter((n) => n.startsWith('Style: ')).map((n) => n.slice(7));
      if (styles.join() !== kinds.join()) problems.push(`${label}: the button's styles are "${styles}", not "${kinds}"`);
      for (const want of ['Page', 'Icon', 'Remove button'])
        if (!names.includes(want)) problems.push(`${label}: the button's menu has no "${want}": ${names}`);
      if (await page.getByText('Button settings').count()) problems.push(`${label}: a "Button settings" sheet shows`);
      await menu
        .locator('[role^=menuitem]', { hasText: /^Style: Outlined$/ })
        .click({ timeout: 3000 })
        .catch(() => {});
      await page.waitForTimeout(300);
      if (!(await page.locator('.mo-editor-inline-list-row-active.mo-button.mo-is-outlined').count()))
        problems.push(`${label}: choosing Outlined does not change the active button's style`);
      await page.locator('.mo-editor-inline-list-row-active [aria-label="Button options"]').click({ timeout: 4000 });
      await menu
        .locator('[role^=menuitem]', { hasText: /^Style: Text$/ })
        .click({ timeout: 3000 })
        .catch(() => {});
      await page.waitForTimeout(300);
      await page
        .locator('.mo-editor-inline-list-row-active.mo-is-text [aria-label="Button options"]')
        .click({ timeout: 4000 })
        .catch(() => problems.push(`${label}: the options control of a Text button cannot be clicked`));
      await menu
        .locator('[role^=menuitem]')
        .first()
        .waitFor({ timeout: 3000 })
        .catch(() => problems.push(`${label}: a click on the options of a Text button opens no menu`));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      const openMenu = async () => {
        await page.locator('.mo-editor-inline-list-row-active [aria-label="Button options"]').click({ timeout: 4000 });
        await menu.locator('[role^=menuitem]').first().waitFor({ timeout: 4000 });
      };
      await openMenu().catch(() => problems.push(`${label}: the button's menu does not open again`));
      await menu
        .locator('[role^=menuitem]', { hasText: /^Page$/ })
        .click({ timeout: 3000 })
        .catch(() => {});
      const option = page.locator('[role="option"]:not(:has-text("No page"))').filter({ visible: true }).first();
      await option.waitFor({ timeout: 4000 }).catch(() => problems.push(`${label}: the menu's Page did not open the page picker`));
      await option.click().catch(() => {});
      await page.waitForTimeout(400);
      if (await page.getByText('Button settings').count())
        problems.push(`${label}: a "Button settings" sheet shows after a page was picked`);
      await openMenu().catch(() => {});
      if (
        (await menu
          .locator('[role^=menuitem]', { hasText: /^Page$/ })
          .getAttribute('aria-checked')
          .catch(() => null)) !== 'true'
      )
        problems.push(`${label}: the menu does not show that the button leads to a page`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      await checkCopyText(page, label, openMenu, menu);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      await page.locator('.mo-editor-inline-list-row [data-field="label"]').first().click();
      await page.mouse.move(0, 0);
    }
    const slot = page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Icon"]');
    if ((await slot.count()) !== 1) problems.push(`${label}: the active button has no icon area`);
    else {
      if ((await slot.locator('svg').count()) !== 1) problems.push(`${label}: the empty icon area has no placeholder`);
      await slot.click();
      await chooseKind(page, 'Icon');
      const picker = page.getByRole('group', { name: 'Icon', exact: true }).last();
      await picker.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the icon area did not open the icon picker`));
      await picker.getByRole('button').nth(1).click();
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      await page.locator('.mo-editor-inline-list-row [data-field="label"]').first().click();
      if ((await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Icon"] svg').count()) !== 1)
        problems.push(`${label}: the chosen icon is not shown in the active button's icon area`);
      await page.mouse.move(0, 0);
    }
  }
  await page.keyboard.type('First');
  await page.waitForTimeout(300);
  await toItem(page);
  const state = () =>
    page.evaluate(() => ({
      rows: document.querySelectorAll('.mo-editor-inline-list-row[data-row]:not(.mo-editor-inline-list-row-next)').length,
      next: document.querySelectorAll('.mo-editor-inline-list-row-next').length,
      add: [...document.querySelectorAll('[data-add-row]')].map((b) => b.textContent.trim()),
      outline: getComputedStyle(document.querySelector('.mo-editor-inline-list-row-active')).outlineStyle,
      background: getComputedStyle(document.querySelector('.mo-editor-inline-list-row-active')).backgroundColor,
      activeRow: document.querySelector('.mo-editor-inline-list-row-active').dataset.row,
      bar: [...document.querySelectorAll('.mo-editor-tools button, .mo-site-block-row-item:not(.mo-site-block-row-hover) button')].map(
        (b) => ({
          label: b.getAttribute('aria-label'),
          svg: !!b.querySelector('svg path'),
        }),
      ),
      dropdowns: [...document.querySelectorAll('.mo-editor-tools button')]
        .filter((b) => b.textContent.trim() || b.querySelector('svg[width="12"]'))
        .map((b) => b.getAttribute('aria-label')),
    }));
  const one = await state();
  if (one.dropdowns.length) problems.push(`${label}: the contextual menu has a dropdown (${one.dropdowns}); it holds icon buttons only`);
  if (one.next) problems.push(`${label}: the faded empty item shows although the block has an item`);
  if (one.add.join() !== add) problems.push(`${label}: expected the button "${add}" under an active block, got "${one.add}"`);
  if (one.outline !== 'dotted') problems.push(`${label}: the active row has outline ${one.outline}, not dotted`);
  if (!surface && one.background !== 'rgba(0, 0, 0, 0)')
    problems.push(`${label}: the active row has a background colour (${one.background})`);
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
  await page.mouse.move(0, 0);
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme });
    const colors = await page.evaluate(`(() => { ${ratioOf}
      const out = {};
      const row = document.querySelector('.mo-editor-inline-list-row-active');
      const top = row.closest('.ProseMirror > *');
      for (const color of ['surface', 'primary-container', 'secondary-container', 'tertiary-container']) {
        top.setAttribute('data-section-color', color);
        top.setAttribute('data-section-box', 'only');
        const field = row.querySelector('.mo-editor-inline-list-field');
        const ph = getComputedStyle(field, '::placeholder');
        const slot = row.querySelector('.mo-editor-inline-list-slot');
        const line = getComputedStyle(row);
        out[color] = {
          text: ratio(getComputedStyle(field).color, top, 1, field),
          placeholder: ratio(ph.color, top, parseFloat(ph.opacity), field),
          slot: slot ? ratio(getComputedStyle(slot).color, top, 1, slot) : null,
          outline: ratio(line.outlineColor, top, 1, row),
          // A list row's heading is the section's own text colour, as on the site (checkListRowColors).
          heading: name === 'list' ? [getComputedStyle(row.querySelector('[data-field="title"]')).color, getComputedStyle(top).color, slot && !slot.hasAttribute('data-icon-color') ? getComputedStyle(slot).color : null] : null,
        };
      }
      top.removeAttribute('data-section-color');
      top.removeAttribute('data-section-box');
      return out; })()`);
    for (const [color, got] of Object.entries(colors))
      if (got.heading && got.heading[0] !== got.heading[1])
        problems.push(
          `${label} (${scheme}): the row heading on a ${color} section is ${got.heading[0]}, not the section's text ${got.heading[1]}`,
        );
    for (const [color, got] of Object.entries(colors))
      if (got.heading?.[2] && got.heading[2] !== got.heading[0])
        problems.push(
          `${label} (${scheme}): the row icon on a ${color} section is ${got.heading[2]}, not the row heading's ${got.heading[0]}`,
        );
    for (const [color, got] of Object.entries(colors))
      for (const [part, min] of [
        ['text', 4.5],
        ['placeholder', 4.5],
        ['slot', 3],
        ['outline', 3],
      ])
        if (got[part] !== null && got[part] < min) {
          const message = `${label} (${scheme}): the ${part} on a ${color} section has contrast ${got[part].toFixed(2)}:1, below ${min}`;
          if (part === 'placeholder') shortfall('1.4.3', 'placeholder', message);
          else if (part === 'outline') shortfall('1.4.11', 'outlined-card-edge', message);
          else if (part === 'slot') shortfall('1.4.11', 'icon', message);
          else shortfall('1.4.3', 'text', message);
        }
  }
  await page.emulateMedia({ colorScheme: 'light' });
  for (const name of ['Add above', 'Add below'])
    if (!one.bar.some((b) => b.label === name && b.svg)) problems.push(`${label}: the toolbar has no icon button "${name}"`);
  const noCardSheet = async (when) => {
    if (
      await page.locator('dialog[open][aria-label="Card settings"], .mo-editor-side-sheet:not([hidden])').getByText('Card settings').count()
    )
      problems.push(`${label}: a "Card settings" sheet shows (${when})`);
  };
  if (name === 'cards') {
    await noCardSheet('a card with no buttons');
    const row = page.locator('.mo-editor-inline-list-row-active');
    const linkControl = row.locator('.mo-editor-inline-card-buttons [aria-label="Add page"]');
    if ((await linkControl.count()) !== 1) problems.push(`${label}: the card's action row has no link control`);
    else {
      await linkControl.click();
      const picker = page.locator('[role="option"]:not(:has-text("No page"))').filter({ visible: true }).first();
      await picker.waitFor({ timeout: 4000 }).catch(() => problems.push(`${label}: the link control did not open the page picker`));
      await picker.click().catch(() => {});
      await page.waitForTimeout(400);
      await noCardSheet('after the page was picked');
      const noButtons = row.locator('[data-add-button]');
      if (!/no buttons/.test((await noButtons.textContent()) ?? '') || !(await noButtons.isDisabled()))
        problems.push(`${label}: a card with a page does not say it has no buttons`);
      if ((await row.locator('[aria-label="Page"][aria-pressed="true"]').count()) !== 1)
        problems.push(`${label}: the link control does not show that the card has a page`);
      await row.locator('[aria-label="Page"]').click({ timeout: 4000 });
      await page
        .locator('[role="option"]:has-text("No page")')
        .filter({ visible: true })
        .first()
        .click({ timeout: 4000 })
        .catch(() => problems.push(`${label}: the picker has no "No page"`));
      await page.waitForTimeout(400);
      if (/no buttons/.test((await row.locator('[data-add-button]').textContent()) ?? ''))
        problems.push(`${label}: "No page" left the card without its Add button`);
    }
  }
  if (name === 'cards') {
    await page.click('.mo-editor-inline-list-row-active [data-add-button]');
    await page.keyboard.type('Go');
    await page.waitForTimeout(300);
    const typed = await page
      .locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-button textarea')
      .last()
      .inputValue()
      .catch(() => null);
    if (typed !== 'Go') problems.push(`${label}: the text typed on a card's new button is "${typed}", not "Go"`);
    if ((await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-next-button').count()) !== 1)
      problems.push(`${label}: no next button after the first`);
  }
  if (name === 'cards') {
    await noCardSheet('a card with a button');
    const row = page.locator('.mo-editor-inline-list-row-active');
    if (await row.locator('.mo-editor-inline-card-buttons [aria-label="Add page"], [aria-label="Page"]').count())
      problems.push(`${label}: a card with a button still has a link control`);
    const divider = row.locator('.mo-editor-inline-card-buttons [aria-label="Divider"]');
    if ((await divider.count()) !== 1) problems.push(`${label}: a card with a button has no Divider switch`);
    else {
      await divider.click();
      if ((await row.locator('[aria-label="Divider"][aria-pressed="true"]').count()) !== 1)
        problems.push(`${label}: the Divider switch did not turn on`);
    }
    await row.locator('.mo-editor-inline-card-button [aria-label="Button options"]').first().click();
    const menu = page.locator('[role=menu][aria-label="Button"]');
    await menu
      .locator('[role^=menuitem]')
      .first()
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: the card button's options did not open the menu`));
    const items = await menu.locator('[role^=menuitem]').allInnerTexts();
    for (const want of ['Page', 'Style: Filled', 'Style: Outlined', 'Icon', 'Remove button'])
      if (!items.some((x) => x.trim() === want)) problems.push(`${label}: the card button's menu has no "${want}"`);
    await menu.locator('[role^=menuitem]', { hasText: /^Style: Outlined$/ }).click();
    await page.waitForTimeout(200);
    if (!(await row.locator('.mo-editor-inline-card-button.mo-is-outlined').count()))
      problems.push(`${label}: the card's drawn button does not follow its style (no mo-is-outlined after Style: Outlined)`);
    await row.locator('.mo-editor-inline-card-button [aria-label="Button options"]').first().click();
    await menu.locator('[role^=menuitem]').first().waitFor({ timeout: 4000 });
    await menu.locator('[role^=menuitem]', { hasText: /^Style: Text$/ }).click();
    await page.waitForTimeout(200);
    if (!(await row.locator('.mo-editor-inline-card-button.mo-is-text').count()))
      problems.push(`${label}: the card's drawn button does not follow Style: Text`);
    await row
      .locator('.mo-editor-inline-card-button [aria-label="Button options"]')
      .first()
      .click({ timeout: 4000 })
      .catch(() => problems.push(`${label}: the options control of a Text card button cannot be clicked`));
    await menu
      .locator('[role^=menuitem]')
      .first()
      .waitFor({ timeout: 3000 })
      .catch(() => problems.push(`${label}: a click on the options of a Text card button opens no menu`));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await row.locator('.mo-editor-inline-card-button [aria-label="Button options"]').first().focus();
    await page.keyboard.press('Enter');
    await menu
      .locator('[role^=menuitem]')
      .first()
      .waitFor({ timeout: 3000 })
      .catch(() => problems.push(`${label}: Enter on the options of a Text card button opens no menu`));
    await noCardSheet('the button menu');
    await page.keyboard.press('Escape');
    const openMenu = async () => {
      await row.locator('.mo-editor-inline-card-button [aria-label="Button options"]').first().click();
      await menu.locator('[role^=menuitem]').first().waitFor({ timeout: 4000 });
    };
    await checkCopyText(page, label, openMenu, menu);
    await page
      .locator('dialog[open] button[aria-label="Close"]')
      .click({ timeout: 1000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    await pressMore(page, 'Edit');
    await page.waitForTimeout(400);
    const listed = await page
      .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
      .getByText(/^Add card$|^Buttons$|^Divider$|^Heading$|^Subheading$/)
      .count();
    if (listed)
      problems.push(
        `${label}: Block settings lists the cards or their parts: ${await page
          .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
          .getByText(/^Add card$|^Buttons$|^Divider$|^Heading$|^Subheading$/)
          .allInnerTexts()}`,
      );
    await page.keyboard.press('Escape');
    await page
      .locator('dialog[open] button[aria-label="Close"]')
      .click({ timeout: 1000 })
      .catch(() => {});
    await page.waitForTimeout(300);
  }
  if (noEdit)
    for (const name of ['Link', 'Edit'])
      if (one.bar.some((b) => b.label === name)) problems.push(`${label}: the toolbar has "${name}" although the block has no settings`);
  if (noRowLink) {
    const slots = await page
      .locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot')
      .evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')));
    if (slots.join() !== 'Icon')
      problems.push(`${label}: the active row's slots are "${slots}", not "Icon" (a row that folds out has no link)`);
    if (await page.locator('[data-row-link]').count()) problems.push(`${label}: the row has a link control`);
    if ((await state()).bar.some((b) => b.label === 'Link'))
      problems.push(`${label}: the toolbar has a Link button on a row that has no link`);
  }
  if (rowLink) {
    const slots = await page
      .locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot')
      .evaluateAll((b) => b.map((x) => x.getAttribute('aria-label')));
    if (slots.join() !== 'Icon,Page') problems.push(`${label}: the active row's slots are "${slots}", not "Icon,Page"`);
    const own = name === 'expand' ? '[data-row-link]' : '[data-row-link], [data-add-button]';
    if (await page.locator(own).count()) problems.push(`${label}: the row has a text row or a button of its own for its link`);
    const linkTool = await barTools(page);
    if (!linkTool.bar.some((b) => b.label === 'Link') && !linkTool.more.some((m) => m.label === 'Link'))
      problems.push(`${label}: the toolbar has no Link button on the bar or in the ⋮`);
    await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Page"]').click();
    await page.waitForTimeout(500);
    if (!(await page.getByText('Page', { exact: true }).locator('visible=true').count()))
      problems.push(`${label}: the link slot did not open the row's page field`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  if (!(await page.locator('[data-add-row], [data-add-button], [data-add-feature]').count())) await toItem(page);
  const adds = await page.locator('[data-add-row], [data-add-button], [data-add-feature]').evaluateAll((bs) =>
    bs.map((b) => {
      const r = b.getBoundingClientRect();
      return {
        name: b.textContent,
        outlined: b.classList.contains('mo-is-outlined'),
        text: b.classList.contains('mo-is-text'),
        height: r.height,
      };
    }),
  );
  if (!adds.length) problems.push(`${label}: no add action found`);
  for (const a of adds) {
    if (a.outlined || !a.text) problems.push(`${label}: "${a.name}" is not a text button (${JSON.stringify(a)})`);
    if (a.height < 40) problems.push(`${label}: "${a.name}" is ${a.height} px high, under 40`);
  }
  if (phone) {
    const session = await page.context().newCDPSession(page);
    await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }] });
    await page.locator('[data-add-row]').hover();
    await page.waitForTimeout(400);
    const sticky = await page.evaluate(() => {
      const b = document.querySelector('[data-add-row]');
      const c = getComputedStyle(b);
      return { pointed: b.matches(':hover'), background: c.backgroundColor, shadow: c.boxShadow };
    });
    if (!sticky.pointed || sticky.background !== 'rgba(0, 0, 0, 0)')
      problems.push(`${label}: "${add}" tapped on a touch screen is not quiet on a touch screen (${JSON.stringify(sticky)})`);
    await session.send('Emulation.setEmulatedMedia', { features: [] });
  }
  if (!(await page.locator('[data-add-row]').count())) await toItem(page);
  await page.click('[data-add-row]');
  await page.waitForTimeout(300);
  const two = await state();
  if (two.rows !== 2) problems.push(`${label}: "${add}" left ${two.rows} items, not 2`);
  if (open) {
    const opened = await page.evaluate(() => [...document.querySelectorAll('.mo-editor-inline-list-row[data-row]')].map((d) => d.open));
    if (opened.join() !== 'false,true') problems.push(`${label}: expected only the active item open, got ${opened}`);
    if (!(await page.locator('.mo-editor-inline-list-row-active [data-field="answer"]').count()))
      problems.push(`${label}: no answer field in the open item`);
    if ((await state()).bar.some((b) => b.label === 'Link')) problems.push(`${label}: the toolbar has a Link button`);
  }
  await leaveBlock(page);
  await page.waitForTimeout(300);
  if ((await page.locator('[data-add-row]').count()) > 0)
    problems.push(`${label}: the button "${add}" stays after the cursor left the block`);
  const kept = await page.evaluate(
    (i) => getComputedStyle(document.querySelector(`.mo-editor-inline-list-row[data-row="${i}"]`)).backgroundColor,
    one.activeRow,
  );
  if (kept !== one.background)
    problems.push(`${label}: the row has background ${one.background} while typed in, ${kept} when the cursor left it`);
  if (name === 'expand') {
    await page.locator('.mo-editor-inline-list-row [data-field="title"]').first().click();
    const row = page.locator('.mo-editor-inline-list-row-active');
    await row.locator('[data-add-button]').click();
    await page.waitForTimeout(300);
    if (!(await page.evaluate(() => document.activeElement?.getAttribute('data-field') === 'row-button')))
      problems.push(`${label}: after Add button the focus is not in the button's label field`);
    await row.locator('[data-field="row-button"]').fill('More');
    for (const want of ['Button page', 'Remove button'])
      if ((await row.locator(`.mo-editor-inline-card-button [aria-label="${want}"]`).count()) !== 1)
        problems.push(`${label}: the row's button has no "${want}" control`);
    if ((await row.locator('[data-add-button]').count()) !== 0) problems.push(`${label}: a row with a button still offers Add button`);
    await row.locator('[aria-label="Button page"]').click();
    await page.waitForTimeout(500);
    await page
      .locator('[role="option"]:not(:has-text("No page"))')
      .filter({ visible: true })
      .first()
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: the row button's Page slot did not open the page picker`));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await row.locator('[aria-label="Remove button"]').click();
    if ((await row.locator('[data-add-button]').count()) !== 1) problems.push(`${label}: Remove button did not leave Add button`);
    if (await page.getByText('Row settings').filter({ visible: true }).count()) problems.push(`${label}: a "Row settings" sheet shows`);
  }
  if (name === 'cards') {
    await page.locator('.mo-editor-inline-list-row[data-row="0"] .mo-button').first().click({ timeout: 4000 });
    await page
      .locator('.mo-editor-inline-list-row-active[data-row="0"] [data-field^="button-"]:focus')
      .waitFor({ timeout: 2000 })
      .catch(() => problems.push(`${label}: a click on the button of a card that is not selected does not select it`));
    await page.locator('.mo-editor-inline-list-row [data-field="title"]').first().click();
    await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Icon"]').click();
    await chooseKind(page, 'Icon');
    const picker = page.getByRole('group', { name: 'Icon', exact: true }).last();
    await picker.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the Icon button did not open the icon picker`));
    await picker.getByRole('button').nth(1).click();
    await page.waitForTimeout(400);
    await page
      .locator('dialog[open] button[aria-label="Close"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    await page.locator('.mo-editor-inline-list-row [data-field="title"]').first().click();
    if ((await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-media').count()) !== 1)
      problems.push(`${label}: a card with an icon does not show the icon as a button`);
    if (await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-slots').count())
      problems.push(`${label}: the media buttons show although the card has its icon`);
    if ((await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-media-box svg').count()) !== 1)
      problems.push(`${label}: the card's icon is not shown exactly once`);
    await noCardSheet('a card with an icon');
    await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-card-media').click();
    await page.getByRole('button', { name: 'Change media', exact: true }).last().click();
    await page.getByRole('radio', { name: 'Video', exact: true }).last().click();
    await page.getByRole('textbox', { name: 'Video link' }).fill('https://www.youtube.com/watch?v=aqz-KE-bpKQ');
    await page.waitForTimeout(400);
    await page
      .locator('dialog[open] button[aria-label="Close"]')
      .click({ timeout: 2000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    await page.locator('.mo-editor-inline-list-row [data-field="title"]').first().click();
    await noCardSheet('a card with a video');
  }
  await page.close();
}

async function checkSteps(width, height) {
  const label = `${width}px steps`;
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
  await page.locator('dialog[open] button', { hasText: 'Show the steps in order.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-steps .mo-editor-inline-list-row-active [data-field="title"]');
  const steps = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.mo-editor-inline-steps .mo-steps__step[data-row]:not(.mo-editor-inline-list-row-next)')].map(
        (li) => ({
          number: li.querySelector('.mo-steps__step-number').textContent,
          title: li.querySelector('[data-field="title"]').value,
          text: li.querySelector('[data-field="text"]').value,
        }),
      ),
    );
  const faded = () => page.locator('.mo-editor-inline-steps .mo-editor-inline-list-row-next').count();
  if ((await faded()) !== 1) problems.push(`${label}: a new Steps block does not start with one faded, empty step`);
  const number = await page.locator('.mo-editor-inline-steps .mo-steps__step-number').first().textContent();
  if (number !== '1') problems.push(`${label}: the first step is numbered ${number}`);
  await page.keyboard.type('Order');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Choose it');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Pay');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Get it');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Ship');
  await page.waitForTimeout(200);
  let now = await steps();
  if (
    JSON.stringify(now.map((s) => [s.title, s.text])) !==
    JSON.stringify([
      ['Order', 'Choose it'],
      ['Pay', 'Get it'],
      ['Ship', ''],
    ])
  )
    problems.push(`${label}: Enter did not go heading, text, next step: ${JSON.stringify(now)}`);
  const off = await page.evaluate(() =>
    [...document.querySelectorAll('.mo-editor-inline-steps .mo-steps__step[data-row]:not(.mo-editor-inline-list-row-next)')].map((li) => {
      const n = li.querySelector('.mo-steps__step-number').getBoundingClientRect();
      const f = li.querySelector('[data-field="title"]');
      const c = getComputedStyle(f);
      const lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.2;
      const first = f.getBoundingClientRect().top + parseFloat(c.borderTopWidth) + parseFloat(c.paddingTop) + lh / 2;
      return Math.abs(first - (n.top + n.height / 2));
    }),
  );
  if (!off.length || off.some((d) => !(d <= 1)))
    problems.push(`${label}: a step's heading is not centred on its number (off by ${off.map((d) => d.toFixed(1)).join(', ')} px)`);
  const lineProblems = () =>
    page.evaluate(() => {
      const lis = [...document.querySelectorAll('.mo-editor-inline-steps .mo-steps__step')];
      const out = [];
      lis.forEach((li, i) => {
        const c = getComputedStyle(li, '::before');
        const drawn = c.content !== 'none' && c.content !== 'normal';
        if (i === lis.length - 1) {
          if (drawn) out.push(`the last step draws a line`);
          return;
        }
        if (!drawn) return out.push(`step ${i + 1} draws no line`);
        const r = li.getBoundingClientRect();
        const to = lis[i + 1].querySelector('.mo-steps__step-number').getBoundingClientRect();
        const from = li.querySelector('.mo-steps__step-number').getBoundingClientRect();
        const top = r.top + parseFloat(c.top);
        const bottom = r.bottom - parseFloat(c.bottom);
        if (Math.abs(top - (from.top + from.height / 2)) > 1 || Math.abs(bottom - (to.top + to.height / 2)) > 1)
          out.push(`step ${i + 1}'s line does not run from its number to the next (${top.toFixed(1)} to ${bottom.toFixed(1)})`);
      });
      return out;
    });
  for (const p of await lineProblems()) problems.push(`${label}: ${p}`);
  await page.keyboard.press('Enter');
  await page.keyboard.type('Soon');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  if ((await steps()).length !== 4) problems.push(`${label}: Enter in the text did not add a step`);
  await page.keyboard.press('Backspace');
  await page.waitForTimeout(200);
  now = await steps();
  if (now.length !== 3 || now[2].title !== 'Ship')
    problems.push(`${label}: Backspace in an empty heading did not remove the step: ${JSON.stringify(now)}`);
  await page.locator('.mo-editor-inline-steps [data-row="0"] [data-field="title"]').click();
  await page.waitForTimeout(200);
  await barOrMore(page, 'Move down').first().click();
  await page.waitForTimeout(200);
  now = await steps();
  if (now[1]?.title !== 'Order' || now.map((s) => s.number).join() !== '1,2,3')
    problems.push(`${label}: Move down did not move and renumber the step: ${JSON.stringify(now)}`);
  for (const p of await lineProblems()) problems.push(`${label}: after a move, ${p}`);
  await page.close();
  for (const [html, plain, expected] of [
    ['<p>Order</p><p>Pay</p><p>Get it</p>', 'Order\nPay\nGet it', 3],
    ['<h2>Order</h2><p>Pay</p>', 'Order\nPay', 0],
  ]) {
    const p2 = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    p2.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(p2, site);
    await p2.evaluate(() => (location.hash = '#new/pages'));
    await p2.waitForSelector('.ProseMirror');
    await p2.click('.ProseMirror');
    await p2.keyboard.type('Hello');
    await p2.keyboard.press('Enter');
    await p2.waitForTimeout(300);
    await pressInsert(p2, 'click');
    await p2.locator('dialog[open] button', { hasText: 'Show the steps in order.' }).first().click();
    await p2.waitForSelector('.mo-editor-inline-steps .mo-editor-inline-list-row-active [data-field="title"]');
    const taken = await p2.evaluate(
      ([html, plain]) => {
        const data = new DataTransfer();
        data.setData('text/plain', plain);
        data.setData('text/html', html);
        return !document
          .querySelector('.mo-editor-inline-steps [data-field="title"]')
          .dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
      },
      [html, plain],
    );
    if (taken !== expected > 0)
      problems.push(`${label}: the paste ${html} was ${taken ? 'taken over' : 'left as it is'}, not the other way`);
    await p2.waitForTimeout(300);
    const made = await p2.locator('.mo-editor-inline-steps .mo-steps__step[data-row]:not(.mo-editor-inline-list-row-next)').count();
    if (made !== expected) problems.push(`${label}: pasting ${html} made ${made} steps, not ${expected}`);
    await p2.close();
  }
}

const pasteBlocks = [
  { name: 'list', hint: 'Show text and images in a list.', first: 'title', second: 'text', last: 'text' },
  { name: 'expand', hint: 'Show list items that expand and collapse.', first: 'title', second: 'text', last: 'text' },
  { name: 'cards', hint: 'Show content and actions in cards.', first: 'title', second: 'text', last: 'text' },
  { name: 'imageandtext', hint: 'Show an image beside its text.', first: 'title', second: 'text', last: 'text' },
  { name: 'steps', hint: 'Show the steps in order.', first: 'title', second: 'text', last: 'text' },
];
async function checkInlinePaste(width, height, block) {
  const label = `${width}px paste in ${block.name}`;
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
  await page.locator('dialog[open] button', { hasText: block.hint }).first().click();
  const first = `.mo-editor-inline-list-host [data-row] [data-field="${block.first}"]`;
  await page.waitForSelector(first);
  const paste = (row, plain, html = '') =>
    page.evaluate(
      ([sel, row, plain, html]) => {
        const data = new DataTransfer();
        data.setData('text/plain', plain);
        if (html) data.setData('text/html', html);
        const field = document.querySelector(sel.replace('[data-row]', `[data-row="${row}"]`));
        field.focus();
        return !field.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
      },
      [first, row, plain, html],
    );
  const items = () =>
    page.evaluate(
      ([f, s]) =>
        [...document.querySelectorAll('.mo-editor-inline-list-host [data-row]')]
          .filter((r) => !r.parentElement.closest('[data-row]'))
          .map((r) => [r.querySelector(`[data-field="${f}"]`)?.value ?? '', r.querySelector(`[data-field="${s}"]`)?.value ?? ''])
          .filter(([a]) => a),
      [block.first, block.second],
    );
  if (await paste(0, '# Menu\nTea\nCake')) problems.push(`${label}: a paste with a heading line was taken over`);
  await page.waitForTimeout(200);
  if ((await items()).length > 1) problems.push(`${label}: a paste with a heading line made items: ${JSON.stringify(await items())}`);
  if (!(await paste(0, '- Order\tChoose it\n- Pay\n- Get it', '<ul><li>Order</li><li>Pay</li><li>Get it</li></ul>')))
    problems.push(`${label}: three pasted lines were left to the browser`);
  await page.waitForTimeout(300);
  const titles = (await items()).map(([a]) => a).join();
  if (titles !== 'Order,Pay,Get it') problems.push(`${label}: three pasted lines made ${titles}, not Order,Pay,Get it`);
  const cursor = await page.evaluate(() => {
    const el = document.activeElement;
    return `${el?.closest('[data-row]')?.getAttribute('data-row')} ${el?.getAttribute('data-field')}`;
  });
  if (cursor !== `2 ${block.last}`)
    problems.push(`${label}: after the paste the cursor is in ${cursor}, not in the last item's ${block.last}`);
  await page.locator(first.replace('[data-row]', '[data-row="0"]')).click();
  await page.waitForTimeout(300);
  const text = await page.locator(`.mo-editor-inline-list-host [data-row="0"] [data-field="${block.second}"]`).first().inputValue();
  if (text !== 'Choose it') problems.push(`${label}: the text after the tab in the first line is "${text}", not "Choose it"`);
  await page.locator('.mo-editor-inline-list-host [data-add-row]').first().click();
  await page.waitForTimeout(300);
  if (!(await paste(3, 'Ship\nTrack'))) problems.push(`${label}: lines pasted into an added empty item were left to the browser`);
  await page.waitForTimeout(300);
  const after = (await items()).map(([a]) => a).join();
  if (after !== 'Order,Pay,Get it,Ship,Track') problems.push(`${label}: a paste into an added item gave ${after}`);
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(300);
  const undone = (await items()).map(([a]) => a).join();
  if (undone !== 'Order,Pay,Get it') problems.push(`${label}: Ctrl+Z after the paste gave ${undone}, not the items before it`);
  await page.close();
}

async function checkTablePaste(width, height) {
  const label = `${width}px paste in table`;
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
  await page.locator('dialog[open] button', { hasText: 'Show data in rows and columns.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-table-cell-active textarea');
  const paste = (r, c, plain, html = '') =>
    page.evaluate(
      ([r, c, plain, html]) => {
        const data = new DataTransfer();
        data.setData('text/plain', plain);
        if (html) data.setData('text/html', html);
        const field = document.querySelector(`.mo-editor-inline-table-box [data-row="${r}"] [data-field="${c}"]`);
        field.focus();
        return !field.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
      },
      [r, c, plain, html],
    );
  const grid = () =>
    page.evaluate(() => ({
      rows: [...document.querySelectorAll('.mo-editor-inline-table-box tr[data-row]')].map((tr) =>
        [...tr.querySelectorAll('textarea')].map((f) => f.value),
      ),
      header: document.querySelectorAll('.mo-editor-inline-table-box thead th').length,
      cursor: (() => {
        const el = document.activeElement;
        return `${el?.closest('[data-row]')?.getAttribute('data-row')} ${el?.getAttribute('data-field')}`;
      })(),
    }));
  if (await paste(0, 0, '# Prices\tNow\nTea\t4')) problems.push(`${label}: a paste with a heading line was taken over`);
  if (!(await paste(0, 0, 'Product\tPrice\r\nTea\t4\nCake\t5\n')))
    problems.push(`${label}: a spreadsheet's lines were left to the browser`);
  await page.waitForTimeout(300);
  let now = await grid();
  const want = JSON.stringify([
    ['Product', 'Price'],
    ['Tea', '4'],
    ['Cake', '5'],
  ]);
  if (JSON.stringify(now.rows) !== want) problems.push(`${label}: the pasted lines made ${JSON.stringify(now.rows)}, not ${want}`);
  if (now.header !== 2) problems.push(`${label}: the first pasted line is not the header row (${now.header} header cells)`);
  if (now.cursor !== '2 1') problems.push(`${label}: after the paste the cursor is in ${now.cursor}, not in the last cell`);
  if (await paste(1, 0, 'Pie\t6\nBun\t2')) problems.push(`${label}: a paste into a Table with content was taken over`);
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(300);
  now = await grid();
  if (now.rows.flat().some((v) => v)) problems.push(`${label}: Ctrl+Z after the paste left ${JSON.stringify(now.rows)}`);
  const html =
    '<meta charset="utf-8"><table><tbody><tr><td><p><span>Day</span></p></td><td><p><span>Hours</span></p></td></tr><tr><td><p>Mon&nbsp;&ndash;&nbsp;Fri</p></td><td><p>9&ndash;17</p></td></tr></tbody></table>';
  if (!(await paste(0, 0, 'Day\nHours\nMon – Fri\n9–17', html))) problems.push(`${label}: a document's table was left to the browser`);
  await page.waitForTimeout(300);
  now = await grid();
  const doc = JSON.stringify([
    ['Day', 'Hours'],
    ['Mon – Fri', '9–17'],
  ]);
  if (JSON.stringify(now.rows) !== doc) problems.push(`${label}: a document's table made ${JSON.stringify(now.rows)}, not ${doc}`);
  await page.close();
}

async function checkExpandSelect(width, height) {
  const label = `${width}px Expandable list select and width`;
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
  await page.locator('dialog[open] button', { hasText: 'Show list items that expand and collapse.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]', { timeout: 8000 });
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  await page.locator('[data-add-row]').click();
  await page.keyboard.type('Two');
  await page.waitForTimeout(300);
  const edges = () =>
    page.evaluate(() => {
      const box = document.querySelector('.mo-site-block-inline').getBoundingClientRect();
      const out = [];
      for (const el of document.querySelectorAll(
        '.mo-site-block-inline ul.mo-block-accordion, .mo-site-block-inline .mo-list__item-expand, .mo-site-block-inline .mo-list__item-expand-summary',
      )) {
        const r = el.getBoundingClientRect();
        if (r.left < box.left - 0.5 || r.right > box.right + 0.5)
          out.push(
            `${el.className.split(' ')[0]} ${r.left.toFixed(1)}..${r.right.toFixed(1)} outside ${box.left.toFixed(1)}..${box.right.toFixed(1)}`,
          );
      }
      const de = document.documentElement;
      if (de.scrollWidth > de.clientWidth) out.push(`page scrolls sideways (${de.scrollWidth} > ${de.clientWidth})`);
      return out;
    });
  for (const found of await edges()) problems.push(`${label}: ${found}`);
  const away = async () => {
    await leaveBlock(page);
    await page.waitForTimeout(300);
  };
  const selected = (row) => page.locator(`[data-row="${row}"].mo-editor-inline-list-row-active`).count();
  const open = (row) => page.locator(`[data-row="${row}"] .mo-list__item-expand-button`).getAttribute('aria-expanded');
  for (const [how, press] of [
    ['the chevron', (row) => page.locator(`[data-row="${row}"] .mo-list__item-expand-button`).click()],
    ['the header', (row) => page.locator(`[data-row="${row}"] .mo-list__item-expand-summary`).click({ position: { x: 8, y: 20 } })],
  ]) {
    await away();
    if (await selected(0)) problems.push(`${label}: a row is still active after a click outside the block`);
    const before = await open(0);
    await press(0);
    await page.waitForTimeout(300);
    if (!(await selected(0))) problems.push(`${label}: a click on ${how} did not select the block`);
    if ((await open(0)) === before) problems.push(`${label}: a click on ${how} did not open or close the row`);
    if (!(await page.locator('[data-add-row]').count()))
      problems.push(`${label}: the block is not selected (no add button) after a click on ${how}`);
  }
  for (const found of await edges()) problems.push(`${label} (selected): ${found}`);
  await page.screenshot({ path: join(shots, `expand-select-${width}.png`) });
  await page.close();
}

async function checkCopyText(page, label, openMenu, menu) {
  const copy = menu.locator('[role^=menuitem]', { hasText: /^Copy a text$/ });
  const field = page.getByRole('textbox', { name: 'Text to copy' });
  const close = async () => {
    await page.keyboard.press('Escape');
    await field.waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {});
  };
  try {
    await openMenu();
    await copy.click({ timeout: 4000 });
    await field.fill('WINTER', { timeout: 4000 });
    await field.pressSequentially('10');
    await close();
    await openMenu();
    if ((await copy.getAttribute('aria-checked')) !== 'true')
      problems.push(`${label}: the menu does not show that the button copies a text`);
    await copy.click();
    const kept = await field.inputValue({ timeout: 4000 });
    if (kept !== 'WINTER10') problems.push(`${label}: the button copies "${kept}", not the typed WINTER10`);
    await field.press('End');
    for (const _ of 'WINTER10') await field.press('Backspace');
    await close();
    await openMenu();
    await copy.click();
    if ((await field.inputValue({ timeout: 4000 })) !== 'WINTER10')
      problems.push(`${label}: a button that copies a text is left without one`);
    const own = page.locator('.mo-editor-inline-list-row-active [data-field="label"]').first();
    if (page.viewportSize().width >= 1200 && (await own.count())) {
      const before = await own.inputValue();
      await own.click();
      await page.keyboard.press('End');
      await page.keyboard.type(' now');
      if ((await own.inputValue()) !== `${before} now`)
        problems.push(`${label}: typing a button's label loses letters while its sheet is open`);
      await field.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => {});
      if (await field.isVisible()) problems.push(`${label}: the sheet "Copy a text" stays open while the block changes under it`);
    } else await close();
  } catch (e) {
    problems.push(`${label}: a button cannot be set to copy a text: ${e.message.split('\n')[0]}`);
  }
}

export function register(unit) {
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ])
    for (const name of ['list', 'expand', 'buttons', 'cards'])
      unit(`checkIconSlots ${width} ${name}`, () =>
        checkIconSlots(
          width,
          height,
          inlineBlocks.find((b) => b.name === name),
        ),
      );
  for (const [w, h] of [
    [390, 740],
    [768, 900],
    [1280, 900],
  ])
    unit(`checkExpandSelect ${w}`, () => checkExpandSelect(w, h));
  for (const block of inlineBlocks) unit(`checkInlineBlock 375 ${block.name}`, () => checkInlineBlock(375, 740, block));
  for (const block of inlineSingles)
    for (const w of [375, 1280]) unit(`checkInlineSingle ${w} ${block.name}`, () => checkInlineSingle(w, w < 600 ? 740 : 900, block));
  for (const block of inlineBlocks) unit(`checkInlineBlock 1280 ${block.name}`, () => checkInlineBlock(1280, 900, block));
  for (const [w, h] of [
    [375, 740],
    [768, 900],
    [1280, 900],
  ])
    unit(`checkListDesigns ${w}`, () => checkListDesigns(w, h));
  for (const [width, height] of [
    [375, 740],
    [768, 900],
    [1280, 900],
  ])
    unit(`checkSteps ${width}`, () => checkSteps(width, height));
  for (const scheme of ['light', 'dark'])
    for (const color of ['', 'primary', 'tertiary'])
      unit(`checkFilledSlotRing ${scheme} ${color || 'default'}`, () => checkFilledSlotRing(scheme, color));
  for (const w of [390, 1280]) unit(`checkInlineButtonMeasure ${w}`, () => checkInlineButtonMeasure(w, w < 600 ? 740 : 900));
  for (const block of pasteBlocks)
    for (const w of [375, 1280]) unit(`checkInlinePaste ${w} ${block.name}`, () => checkInlinePaste(w, w < 600 ? 740 : 900, block));
  for (const w of [375, 1280]) unit(`checkInlinePaste ${w} table`, () => checkTablePaste(w, w < 600 ? 740 : 900));
}
