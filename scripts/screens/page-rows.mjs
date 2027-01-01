import { join } from 'node:path';
import { clickPreview, openEditor, virtualFile } from '../built-site.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { installedApps } from '../../lib/apps.mjs';
import { appCheckPage } from '../../lib/appCheckPage.mjs';
import { CORE_PAGE_FILE, coreBlocksPage } from '../core-blocks-page.mjs';
import { FIXTURE_PAGE, ROOT, browser, problems, server, shots, site } from './support/context.mjs';
import { shortfall } from './support/statement.mjs';
import {
  checkSavedLabel,
  hintContrasts,
  inlineBlocks,
  inlineSingles,
  insertBlock,
  newLineUnder,
  liveLists,
  onTestPage,
  openStyleMenu,
  pressInsert,
  saveOrClose,
  chooseKind,
  leaveBlock,
  toBlock,
} from './support/shared.mjs';

const markOffset = (page) =>
  page.evaluate(() => {
    const card = document.querySelector('.mo-site-block-card.mo-site-block-inline');
    const mark = card.parentElement.querySelector(':scope > .mo-site-block-mark');
    const c = card.getBoundingClientRect();
    const m = mark.getBoundingClientRect();
    const r = parseFloat(getComputedStyle(card).borderTopLeftRadius);
    const border = parseFloat(getComputedStyle(card).borderTopWidth);
    const rc = r - border / 2;
    const into = r - rc * Math.SQRT1_2;
    return { dx: m.left + m.width / 2 - (c.left + into), dy: m.top + m.height / 2 - (c.top + into) };
  });

async function checkBlockRow(width, options = {}) {
  const phone = width < 600;
  const { height = 800, reduced = false } = options;
  const label = `${width}px block row${reduced ? ' (reduced motion)' : ''}${height < 500 ? ' (keyboard open)' : ''}`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await insertBlock(page, 'Show text and images in a list.', 1, 0);
  await page.keyboard.type('Design');
  const row = page.locator('.mo-site-block-row');
  if (reduced) await page.waitForTimeout(100);
  else await page.waitForTimeout(800);
  if (await page.locator('.mo-site-block-row-hover').count())
    problems.push(`${label}: the active block also shows the pointed block's row`);
  const names = () =>
    page
      .locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  if (!(await row.count())) {
    problems.push(`${label}: no action row for the active block`);
    return void (await page.close());
  }
  if (reduced && (await row.evaluate((el) => el.getAnimations().length)) > 0)
    problems.push(`${label}: the row is animated under reduced motion`);
  const shape = await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row]').evaluateAll((els) =>
    els.map((e) => {
      const r = e.getBoundingClientRect();
      return {
        label: e.getAttribute('aria-label'),
        w: r.width,
        h: r.height,
        off: e.hasAttribute('aria-disabled'),
        why: e.getAttribute('aria-description'),
      };
    }),
  );
  for (const name of ['Move up', 'Move down', 'Hide'])
    if (!shape.some((b) => b.label === name)) problems.push(`${label}: the row has no "${name}" (${shape.map((b) => b.label)})`);
  if (shape.some((b) => b.w < 39.4 || b.h < 39.4))
    problems.push(`${label}: a button of the row is under 40 x 40 dp (${JSON.stringify(shape)})`);
  const last = shape.find((b) => b.label === 'Move down');
  if (!last?.off || !last.why)
    problems.push(`${label}: Move down is not disabled with a reason on the last block (${JSON.stringify(last)})`);
  if (shape.find((b) => b.label === 'Move up')?.off) problems.push(`${label}: Move up is disabled with a block above`);
  const handle = await page.locator('.mo-site-block-has-row > .mo-site-block-handle').boundingBox();
  const rowBox = await row.boundingBox();
  if (!handle || !rowBox || handle.y < rowBox.y - 1 || handle.y + handle.height > rowBox.y + rowBox.height + 1)
    problems.push(`${label}: the handle is not inside the row (${JSON.stringify({ handle, rowBox })})`);
  const bar = await page.locator('.mo-editor-tools').boundingBox();
  if (rowBox && bar && rowBox.y + rowBox.height > bar.y && rowBox.y < bar.y + bar.height)
    problems.push(`${label}: the row lies under the text bar (${JSON.stringify({ rowBox, bar })})`);
  const firstItem = await page.locator('.mo-site-block-card .mo-editor-inline-list-row').first().boundingBox();
  if (rowBox && firstItem && rowBox.y + rowBox.height > firstItem.y + 1 && rowBox.y < firstItem.y + firstItem.height - 1)
    problems.push(`${label}: the row overlaps the block's content`);
  const barNames = await page.locator('.mo-editor-tools button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
  for (const name of ['Move up', 'Move down', 'Hide', 'Show'])
    if (barNames.includes(name)) problems.push(`${label}: "${name}" is on the bar as well as in the row`);
  const frame = await page.evaluate(() => {
    const card = document.querySelector('.mo-site-block-card.mo-site-block-inline');
    const r = card.getBoundingClientRect();
    const rowEl = card.querySelector(':scope > .mo-site-block-row');
    const probe = document.createElement('div');
    probe.className = 'mo-outlined-card';
    card.parentElement.append(probe);
    const want = getComputedStyle(probe);
    const have = getComputedStyle(card);
    const out = {
      inside: !!rowEl,
      row: rowEl && rowEl.getBoundingClientRect().toJSON(),
      card: r.toJSON(),
      border: parseFloat(have.borderTopWidth),
      radius: [have.borderTopLeftRadius, want.borderTopLeftRadius],
      padding: [have.paddingTop, want.paddingTop, have.paddingLeft, want.paddingLeft],
    };
    probe.remove();
    return out;
  });
  if (!frame.inside) problems.push(`${label}: the row is not a child of the block's outline`);
  else if (height >= 500 && frame.row.bottom > frame.card.top + 1 && frame.row.top < frame.card.bottom - 1)
    problems.push(`${label}: the row is over the block (${JSON.stringify({ row: frame.row, card: frame.card })})`);
  if (frame.radius[0] !== frame.radius[1] || frame.radius[0] === '0px')
    problems.push(`${label}: the outline's corner radius is ${frame.radius[0]}, not the Card's ${frame.radius[1]}`);
  if (frame.padding[0] !== frame.padding[1] || frame.padding[2] !== '7px')
    problems.push(
      `${label}: the outline's padding is ${frame.padding[0]} (the Card's ${frame.padding[1]}) above and ${frame.padding[2]} at the sides (7px: the frame's outset less its line)`,
    );
  const apart = (row, card) =>
    row.bottom <= card.top + 1 ? card.top - row.bottom : row.top >= card.bottom - 1 ? row.top - card.bottom : 0;
  if (frame.row && apart(frame.row, frame.card) > 12)
    problems.push(`${label}: the row is ${apart(frame.row, frame.card)} px from the block, too far`);
  const markActive = await markOffset(page);
  if (Math.abs(markActive.dx) > 0.75 || Math.abs(markActive.dy) > 0.75)
    problems.push(`${label}: the selection mark is off the corner curve while active (${JSON.stringify(markActive)})`);
  const classes = await page
    .locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row]')
    .evaluateAll((els) => els.map((e) => [...e.classList]));
  for (const list of classes)
    if (list.some((c) => !/^mo-icon-button(__|$)|^mo-is-/.test(c)))
      problems.push(`${label}: a row button has a class of its own (${list.join(' ')}); it must be the theme's icon button`);
  if (classes.some((list) => !list.includes('mo-icon-button') || !list.includes('mo-is-standard')))
    problems.push(`${label}: a row button is not the theme's standard icon button (${JSON.stringify(classes)})`);
  const hoverOf = async (locator) => {
    await locator.hover();
    await page.waitForTimeout(400);
    return locator.evaluate((e) => {
      const c = getComputedStyle(e);
      return { background: c.backgroundColor, radius: c.borderTopLeftRadius, w: e.getBoundingClientRect().width };
    });
  };
  await toBlock(page);
  const probeIcon = page.locator('[data-probe="icon"]');
  await page.evaluate(() => {
    const probe = document.createElement('button');
    probe.type = 'button';
    probe.dataset.probe = 'icon';
    probe.className = 'mo-icon-button mo-is-standard';
    probe.innerHTML = document.querySelector('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row="up"]')?.innerHTML ?? '';
    document.querySelector('.mo-site-block-row:not(.mo-site-block-row-hover) .mo-site-block-row-inner').prepend(probe);
  });
  const wantHover = await hoverOf(probeIcon);
  await page.evaluate(() => document.querySelector('[data-probe="icon"]').remove());
  const upHover = await hoverOf(page.locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row="up"]'));
  if (!phone && (upHover.background !== wantHover.background || upHover.radius !== wantHover.radius))
    problems.push(`${label}: a row button's hover is ${JSON.stringify(upHover)}, not the theme icon button's ${JSON.stringify(wantHover)}`);
  if (!phone && wantHover.background === 'rgba(0, 0, 0, 0)') problems.push(`${label}: the theme icon button shows no state layer on hover`);
  const add = page.locator('.mo-editor-inline-list-add').first();
  if (await add.count()) {
    const addHover = await hoverOf(add);
    const classes2 = await add.evaluate((e) => [...e.classList]);
    if (!classes2.includes('mo-button') || !classes2.includes('mo-is-text'))
      problems.push(`${label}: Add list row is not the theme's text button (${classes2})`);
    const wantText = page.locator('[data-probe="text"]');
    await page.evaluate(() => {
      const probe = document.createElement('button');
      probe.dataset.probe = 'text';
      probe.className = 'mo-button mo-is-text';
      probe.textContent = 'x';
      document.querySelector('.mo-site-block-card.mo-site-block-inline').append(probe);
    });
    await wantText.hover();
    await page.waitForTimeout(400);
    const textWant = await wantText.evaluate((e) => getComputedStyle(e).backgroundColor);
    await wantText.evaluate((e) => e.remove());
    if (!phone && (addHover.background !== textWant || textWant === 'rgba(0, 0, 0, 0)'))
      problems.push(`${label}: Add list row's hover is ${addHover.background}, not the theme text button's ${textWant}`);
    const box = await add.boundingBox();
    const outline = await page.locator('.mo-site-block-card.mo-site-block-inline').boundingBox();
    const inner = frame.border;
    if (
      box.x < outline.x + inner - 0.5 ||
      box.y < outline.y + inner - 0.5 ||
      box.x + box.width > outline.x + outline.width - inner + 0.5 ||
      box.y + box.height > outline.y + outline.height - inner + 0.5
    )
      problems.push(`${label}: Add list row's hover container is cut by the outline (${JSON.stringify({ box, outline })})`);
  }
  await page.mouse.move(0, 0);
  {
    const handle = page.locator('.mo-site-block-has-row > .mo-site-block-handle');
    await handle.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    const handleBox = await handle.boundingBox();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2 + 30, { steps: 5 });
    await page.waitForTimeout(300);
    const lifted = await page.evaluate(() => {
      const dom = document.querySelector('.mo-site-block-dragging');
      if (!dom) return null;
      const card = dom.querySelector(':scope > .mo-site-block-card');
      const box = dom.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const r = card.querySelector(':scope > .mo-site-block-row')?.getBoundingClientRect();
      return {
        shadowOn: getComputedStyle(card).boxShadow !== 'none',
        radius: getComputedStyle(card).borderTopLeftRadius,
        box: box.toJSON(),
        card: c.toJSON(),
        row: r?.toJSON(),
      };
    });
    const markDrag = await markOffset(page);
    await page.mouse.up();
    await page.waitForTimeout(300);
    if (Math.abs(markDrag.dx) > 0.75 || Math.abs(markDrag.dy) > 0.75)
      problems.push(`${label}: the selection mark is off the corner curve while dragged (${JSON.stringify(markDrag)})`);
    if (!lifted) problems.push(`${label}: dragging the handle did not lift the block`);
    else {
      if (!lifted.shadowOn) problems.push(`${label}: the lifted block's outline has no shadow`);
      if (!lifted.row || apart(lifted.row, lifted.card) > 12)
        problems.push(`${label}: while dragged the row does not stay with the block (${JSON.stringify(lifted)})`);
      const near = (a, b) => Math.abs(a - b) <= 1;
      if (!(near(lifted.box.top, lifted.card.top) && near(lifted.box.bottom, lifted.card.bottom)))
        problems.push(`${label}: while dragged the outline is offset from the block's box (${JSON.stringify(lifted)})`);
    }
  }
  await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row][aria-label="Hide"]')[phone ? 'tap' : 'click']();
  await page.waitForTimeout(500);
  if (!(await names()).includes('Show')) problems.push(`${label}: after Hide the row does not say Show (${await names()})`);
  await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row][aria-label="Show"]')[phone ? 'tap' : 'click']();
  await page.waitForTimeout(500);
  if (await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover) [data-row][tabindex="-1"]').count())
    problems.push(`${label}: a button of the row is not reachable with Tab`);
  await leaveBlock(page);
  await page.waitForTimeout(reduced ? 200 : 900);
  if (await page.locator('.mo-site-block-row').count()) problems.push(`${label}: the row stays after the block is left`);
  if (phone) await page.locator('.mo-editor-inline-list-row').first().tap();
  else await page.locator('.mo-editor-inline-list-row').first().click();
  await page.waitForTimeout(reduced ? 200 : 900);
  if (!(await page.locator('.mo-site-block-row').count()))
    problems.push(`${label}: a ${phone ? 'tap' : 'click'} on the block did not bring its row back`);
  const contentTop = () =>
    page.evaluate(() => document.querySelector('.mo-site-block-card .mo-site-block-preview').getBoundingClientRect().top);
  const sample = async (act) => {
    const start = await contentTop();
    await page.evaluate(() => {
      window.__tops = [];
      const one = () => {
        window.__tops.push(document.querySelector('.mo-site-block-card .mo-site-block-preview')?.getBoundingClientRect().top ?? 0);
        window.__raf = requestAnimationFrame(() => setTimeout(one, 0));
      };
      one();
    });
    await act();
    await page.waitForTimeout(reduced ? 300 : 1000);
    const tops = await page.evaluate(() => (cancelAnimationFrame(window.__raf), window.__tops));
    return { start, drift: Math.max(...tops.map((t) => Math.abs(t - start))), end: Math.abs(tops.at(-1) - start) };
  };
  const closed = await sample(() => leaveBlock(page));
  const still = height >= 500;
  if (still && (closed.drift > 2 || closed.end > 1))
    problems.push(`${label}: closing the row moves the block's content (${JSON.stringify(closed)})`);
  if (await page.locator('.mo-site-block-row').count()) problems.push(`${label}: the row stays after the cursor went back to the text`);
  if (!phone) {
    const flow = () =>
      page.evaluate(() => ({
        top: document.querySelector('.mo-site-block-card .mo-site-block-preview').getBoundingClientRect().top,
        height: document.documentElement.scrollHeight,
        y: scrollY,
      }));
    const calm = await flow();
    await page.locator('.mo-site-block-card').first().hover();
    await page.waitForTimeout(400);
    const hovered = await page.evaluate(() => {
      const row = document.querySelector('.mo-site-block-row-hover');
      const card = document.querySelector('.mo-site-block-card.mo-site-block-inline');
      if (!row) return null;
      const r = row.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      return {
        position: getComputedStyle(row).position,
        inside: r.top >= c.top && r.bottom <= c.bottom && r.left >= c.left && r.right <= c.right,
        names: [...row.querySelectorAll('[data-row]')].map((b) => b.getAttribute('aria-label')),
        classes: [...row.querySelectorAll('[data-row]')].map((b) => [...b.classList].join(' ')),
        handle: !!document.querySelector('.mo-site-block-has-hover > .mo-site-block-handle'),
      };
    });
    if (!hovered) problems.push(`${label}: pointing at a block shows no action row`);
    else {
      if (hovered.position !== 'absolute') problems.push(`${label}: the pointed block's row takes space (${hovered.position})`);
      if (!hovered.inside) problems.push(`${label}: the pointed block's row is not inside the dotted outline`);
      for (const name of ['Move up', 'Move down', 'Hide'])
        if (!hovered.names.includes(name)) problems.push(`${label}: the pointed block's row has no "${name}" (${hovered.names})`);
      if (hovered.classes.some((c) => c !== 'mo-icon-button mo-is-standard'))
        problems.push(`${label}: the pointed block's buttons are not the theme icon button (${hovered.classes})`);
      if (!hovered.handle) problems.push(`${label}: the pointed block shows no drag handle`);
    }
    const markHover = await markOffset(page);
    if (Math.abs(markHover.dx) > 0.75 || Math.abs(markHover.dy) > 0.75)
      problems.push(`${label}: the selection mark is off the corner curve while pointed at (${JSON.stringify(markHover)})`);
    const hoverRow = await page.evaluate(() => {
      const row = document.querySelector('.mo-site-block-row-hover').getBoundingClientRect();
      const card = document.querySelector('.mo-site-block-card.mo-site-block-inline').getBoundingClientRect();
      return row.top - card.top;
    });
    if (hoverRow > 14) problems.push(`${label}: the pointed block's row is ${hoverRow} px below the outline's top edge, too far`);
    const moved = await flow();
    if (Math.abs(moved.top - calm.top) > 0.5 || moved.height !== calm.height || moved.y !== calm.y)
      problems.push(`${label}: pointing at a block moves the page (${JSON.stringify({ calm, moved })})`);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(300);
    if (await page.locator('.mo-site-block-row-hover').count())
      problems.push(`${label}: the pointed block's row stays after the mouse left`);
  }
  const opened = await sample(() =>
    phone ? page.locator('.mo-editor-inline-list-row').first().tap() : page.locator('.mo-editor-inline-list-row').first().click(),
  );
  if (still && (opened.drift > 2 || opened.end > 1))
    problems.push(`${label}: opening the row moves the block's content (${JSON.stringify(opened)})`);
  if (!(await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover)').count()))
    problems.push(`${label}: the row did not open on the block`);
  await page.close();
}

async function checkBlockVisibility(width) {
  const phone = width < 600;
  const label = `${width}px block row visibility`;
  const page = await browser.newPage({ viewport: { width, height: 1100 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  for (let i = 0; i < 3; i++) {
    await insertBlock(page, 'Show text and images in a list.', i + 1, 0);
    await newLineUnder(page, 'Hello');
  }
  const blocks = page.locator('.ProseMirror .mo-site-block');
  if ((await blocks.count()) < 3) {
    problems.push(`${label}: fewer than 3 blocks in the page`);
    return void (await page.close());
  }
  const read = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.ProseMirror .mo-site-block')].map((b) => {
        const mark = b.querySelector(':scope > .mo-site-block-mark');
        const handle = b.querySelector(':scope > .mo-site-block-handle');
        return {
          row: b.querySelectorAll('.mo-site-block-row:not(.mo-site-block-row-hover)').length,
          hover: [...b.querySelectorAll('.mo-site-block-row-hover')].filter((el) => el.getClientRects().length).length,
          mark: mark ? Number(getComputedStyle(mark).opacity) : -1,
          handle: handle ? Number(getComputedStyle(handle).opacity) : -1,
          handleHits: handle ? getComputedStyle(handle).pointerEvents : '-',
        };
      }),
    );
  const plain = (state, name) => {
    if (state.row || state.hover) problems.push(`${label}: ${name} is not active or pointed at but shows a row (${JSON.stringify(state)})`);
    if (state.mark !== 0) problems.push(`${label}: ${name} is not active or pointed at but shows the selection ring (${state.mark})`);
    if (state.handle !== 0 || state.handleHits !== 'none')
      problems.push(`${label}: ${name} is not active or pointed at but shows its handle (${state.handle}, ${state.handleHits})`);
  };
  const shown = (state, name, hovering) => {
    if (hovering ? !state.hover : !state.row) problems.push(`${label}: ${name} shows no row (${JSON.stringify(state)})`);
    if (state.mark !== 1) problems.push(`${label}: ${name} shows no selection ring (${state.mark})`);
    if (hovering ? state.handle !== 0 || state.handleHits !== 'none' : state.handle !== 1)
      problems.push(`${label}: ${name} ${hovering ? 'shows its handle while only pointed at' : 'shows no handle'} (${state.handle})`);
  };

  await leaveBlock(page);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1000);
  let now = await read();
  now.forEach((state, i) => plain(state, `block ${i + 1} (none active)`));
  const tapOrClick = async (loc, position) => (phone ? loc.tap({ position }) : loc.click({ position }));
  await tapOrClick(blocks.nth(0).locator('.mo-editor-inline-list-row [data-field="title"]').first(), { x: 8, y: 8 });
  await page.waitForTimeout(1000);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(400);
  now = await read();
  shown(now[0], 'the active block 1', false);
  plain(now[1], 'block 2 (next to the active block 1)');
  plain(now[2], 'block 3');
  if (!phone) {
    await blocks.nth(1).hover({ position: { x: 20, y: 20 } });
    await page.waitForTimeout(500);
    now = await read();
    shown(now[0], 'the active block 1 (block 2 pointed at)', false);
    shown(now[1], 'the pointed block 2', true);
    plain(now[2], 'block 3 (block 2 pointed at)');
    await page.mouse.move(2, 2);
    await page.waitForTimeout(500);
    now = await read();
    plain(now[1], 'block 2 (the pointer left)');
    await blocks.nth(2).hover({ position: { x: 20, y: 20 } });
    await page.waitForTimeout(400);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(500);
    plain((await read())[2], 'block 3 (the pointer left)');
  }
  await tapOrClick(blocks.nth(2).locator('.mo-editor-inline-list-row [data-field="title"]').first(), { x: 8, y: 8 });
  await page.waitForTimeout(1100);
  if (!(await read())[2].row) {
    await tapOrClick(blocks.nth(2).locator('.mo-editor-inline-list-row [data-field="title"]').first(), { x: 8, y: 8 });
    await page.waitForTimeout(1100);
  }
  await page.mouse.move(2, 2);
  await page.waitForTimeout(400);
  now = await read();
  plain(now[0], 'block 1 (block 3 became active)');
  shown(now[2], 'the active block 3', false);
  const handle = await blocks.nth(2).locator(':scope > .mo-site-block-handle').boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2 - 20, { steps: 4 });
  await page.mouse.up();
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1100);
  now = await read();
  const active = now.filter((state) => state.row).length;
  if (active !== 1) problems.push(`${label}: ${active} blocks show a row after a drag ended, not 1 (${JSON.stringify(now)})`);
  now.forEach((state, i) => state.row || plain(state, `block ${i + 1} (after a drag ended)`));
  if (!phone) {
    await leaveBlock(page);
    await page.waitForTimeout(1000);
    await blocks.nth(0).hover({ position: { x: 20, y: 20 } });
    await page.waitForTimeout(400);
    await blocks.nth(0).locator(':scope > .mo-site-block-mark').click();
    await page.waitForTimeout(500);
    now = await read();
    now.forEach((state, i) => {
      if (state.mark !== 1) problems.push(`${label}: block ${i + 1} shows no ring while blocks are being selected (${state.mark})`);
      if (state.row || state.hover) problems.push(`${label}: block ${i + 1} shows a row while blocks are being selected`);
    });
    await page.keyboard.press('Escape');
    await page.mouse.move(2, 2);
    await page.waitForTimeout(500);
    now = await read();
    now.forEach((state, i) => plain(state, `block ${i + 1} (selection left)`));
  }
  await page.close();
}

async function checkBlockRowNarrow() {
  const label = 'narrow block row';
  const page = await browser.newPage({ viewport: { width: 420, height: 800 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await insertBlock(page, 'Show text and images in a list.', 1, 0);
  await leaveBlock(page);
  await page.waitForTimeout(900);
  await page.locator('.mo-site-block-card').first().hover();
  await page.waitForTimeout(400);
  const width = await page
    .locator('.mo-site-block-card')
    .first()
    .evaluate((e) => e.clientWidth);
  if (width >= 400) problems.push(`${label}: the block is ${width} px wide, not narrow (under 400)`);
  if (await page.locator('.mo-site-block-row-hover').count())
    problems.push(`${label}: a narrow block pointed at shows a row over its first item`);
  await page.locator('.mo-editor-inline-list-row [data-field="title"]').first().click();
  await page.waitForTimeout(600);
  if (!(await page.locator('.mo-editor-inline-list-row-active').count()))
    problems.push(`${label}: a click on the first item's field did not go into it`);
  await page.close();
}

async function checkInsertBlock(width, height = 800) {
  const phone = width < 600;
  const label = `${width}px Insert block`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  const read = () =>
    page.evaluate(() => {
      const bar = document.querySelector('.mo-editor-tools');
      const rect = (el) => el && el.getBoundingClientRect().toJSON();
      const named = (name) => bar.querySelector(`button[aria-label="${name}"]`);
      return {
        insert: rect(named('Insert block')),
        redo: rect(named('Redo')),
        more: rect(named('More')),
        undo: rect(named('Undo')),
        icon: named('Insert block')?.querySelector('svg')?.getAttribute('data-icon'),
        dividers: [...bar.querySelectorAll('hr[aria-orientation="vertical"]')].length,
        barRight: bar.getBoundingClientRect().right,
        names: [...bar.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')),
        scrolls: bar.scrollWidth > bar.clientWidth + 2,
      };
    });
  const check = (state, got) => {
    const where = `${label} (${state})`;
    if (!got.insert) return void problems.push(`${where}: no Insert block on the bar (${got.names})`);
    if (isMaterialTheme() && (Math.abs(got.insert.width - 40) > 0.6 || Math.abs(got.insert.height - 40) > 0.6))
      problems.push(`${where}: Insert block is ${got.insert.width} x ${got.insert.height}, not 40 x 40`);
    if (got.icon !== 'add_block')
      problems.push(`${where}: Insert block has icon ${got.icon}, not the add-block icon (widgets with a plus)`);
    if (got.scrolls) problems.push(`${where}: the bar scrolls`);
    if (got.dividers) problems.push(`${where}: the bar has a divider`);
    if (got.undo && got.redo && !(got.undo.right <= got.redo.left + 1 && got.redo.right <= got.insert.left))
      problems.push(`${where}: the order is not Undo, Redo, Insert block`);
    if (got.more && got.more.left < got.insert.right - 1) problems.push(`${where}: the ⋮ is not after Insert block`);
  };
  check('idle', await read());
  await page.click('.ProseMirror');
  await page.keyboard.type('Fro');
  await page.waitForTimeout(300);
  const text = await read();
  check('in text', text);
  if (phone && text.names.some((n) => n === 'Insert block') && !text.names.includes('Undo'))
    problems.push(`${label}: Insert block pushed Undo off the bar`);
  if (text.more) {
    await page.locator('.mo-editor-tools [aria-label="More"]').click();
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('[role=menu][aria-label="More"] [role^=menuitem]')].map((x) => x.textContent.trim()),
    );
    if (rows.some((r) => /^Insert/.test(r))) problems.push(`${label}: the ⋮ menu has an Insert row (${rows})`);
    await page.locator('.mo-editor-tools [aria-label="More"]').click();
  }
  await page.locator('.mo-editor-tools button[aria-label="Insert block"]').click();
  await page
    .waitForSelector('dialog[open]', { timeout: 4000 })
    .catch(() => problems.push(`${label}: Insert block did not open the block picker`));
  await page.close();
}

async function checkAppTestPages() {
  for (const id of installedApps(ROOT)) {
    const test = appCheckPage(join(ROOT, 'src/apps', id), id);
    if (!test) continue;
    for (const w of test.warnings) console.warn(`warning: ${w}`);
    for (const p of test.problems) problems.push(p);
    if (test.problems.length) continue;
    const path = `src/content/pages/zz-app-${id}.md`;
    const label = `app ${id} (${test.source})`;
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    page.on(
      'console',
      (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && problems.push(`${label}: console error: ${m.text()}`),
    );
    try {
      await openEditor(page, site, { [path]: test.text });
      await page.evaluate((hash) => (location.hash = hash), `#${path}`);
      await page.waitForSelector('.ProseMirror', { timeout: 15000 });
      await page.waitForTimeout(800);
      const drawn = await page.evaluate(
        () =>
          document.querySelectorAll('.ProseMirror [data-block], .ProseMirror .mo-site-block-inline, .ProseMirror .mo-site-block-preview')
            .length,
      );
      if (drawn < test.types.length)
        problems.push(
          `${label}: the editor draws ${drawn} blocks of the page, the app has ${test.types.length} (${test.types.join(', ')})`,
        );
    } catch (error) {
      problems.push(`${label}: the test page does not open in the editor (${error.message.split('\n')[0]})`);
    } finally {
      await page.close();
    }
  }
}

async function checkLongPressDelete() {
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`long press: ${e.message}`));
  await openEditor(page, site);
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'contextmenu', 'click', 'hashchange'])
      addEventListener(
        type,
        (e) =>
          window.__moPress?.push(
            `${type} at ${Math.round(e.timeStamp)}, handled ${Math.round(performance.now())}, row ${window.__moRow.isConnected ? 'kept' : 'replaced'}${e.target instanceof Node && window.__moRow.contains(e.target) ? ', on the row' : ''}`,
          ),
        true,
      );
  });
  for (const list of ['pages', 'blog']) {
    await page.evaluate((l) => (location.hash = `#list/${l}`), list);
    await page.waitForSelector('main a.mo-list__item-container');
    await page.waitForTimeout(500);
    const rows = page.locator('main a.mo-list__item-container');
    const row = list === 'pages' ? rows.filter({ hasText: FIXTURE_PAGE }).first() : rows.filter({ hasText: 'Check post' }).first();
    await row.scrollIntoViewIfNeeded();
    const box = await row.boundingBox();
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    const hold = async () => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await page.waitForTimeout(800);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(300);
    };
    const here = await page.evaluate(() => location.hash);
    await row.evaluate((el) => {
      window.__moRow = el;
      window.__moPress = [];
    });
    await hold();
    const saw = async () => {
      const now = await page.evaluate(() => ({
        hash: location.hash,
        events: window.__moPress,
        rowReplaced: !window.__moRow.isConnected,
      }));
      return `; saw ${JSON.stringify({ hashBefore: here, ...now })}`;
    };
    if ((await page.evaluate(() => location.hash)) !== here)
      problems.push(`long press (${list}): a press and hold opened the row instead of selecting it${await saw()}`);
    const del = page.getByRole('button', { name: /^Delete 1 selected$/ });
    if (!(await del.count())) {
      problems.push(
        `long press (${list}): a press and hold on a row does not select it (no "Delete 1 selected" in the top bar)${await saw()}`,
      );
      continue;
    }
    await del.click();
    const sure = page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true });
    await sure.waitFor({ timeout: 3000 }).catch(() => problems.push(`long press (${list}): Delete does not ask before it deletes`));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  await page.reload();
  await page.evaluate(() => (location.hash = '#list/pages'));
  await page.waitForSelector('main a.mo-list__item-container');
  await page.waitForTimeout(500);
  const home = page.locator('main a.mo-list__item-container', { hasText: 'Home' }).first();
  if (await home.count()) {
    await home.scrollIntoViewIfNeeded();
    const box = await home.boundingBox();
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    await page.waitForTimeout(800);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: /^Delete 1 selected$/ }).click();
    await page.waitForTimeout(500);
    if (!(await page.getByText('is a default page', { exact: false }).count()))
      problems.push('long press: deleting the front page did not say it is a default page');
  }
  await page.close();
}

async function checkEmptyHint() {
  const devices = [
    ['375px touch', { viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true }],
    ['768px mouse', { viewport: { width: 768, height: 900 } }],
    ['1280px mouse', { viewport: { width: 1280, height: 800 } }],
  ];
  for (const [label, options] of devices) {
    const touch = !!options.hasTouch;
    for (const color of [false, true]) {
      for (const way of ['hint', 'white', 'enter']) {
        const name = `${label} empty hint (${color ? 'on a section colour, ' : ''}${way})`;
        const page = await browser.newPage({ ...options, locale: 'en-US' });
        page.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
        await openEditor(page, site);
        await page.evaluate(() => (location.hash = '#new/pages'));
        await page.waitForSelector('.ProseMirror');
        if (touch) await page.tap('.ProseMirror');
        else await page.click('.ProseMirror');
        await page.keyboard.type('# From us to you');
        await page.waitForTimeout(300);
        if (color) {
          const tool = page.getByRole('button', { name: 'Section settings', exact: true });
          const item = page.getByText('Section settings', { exact: true });
          for (let tries = 0; tries < 20 && !(await page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').count()); tries++) {
            if (await tool.count()) await tool.first().click({ timeout: 5000 });
            else if (await page.getByRole('button', { name: 'More', exact: true }).count()) {
              await page.getByRole('button', { name: 'More', exact: true }).first().dispatchEvent('click');
              await page.waitForTimeout(300);
              if (await item.count()) await item.first().click({ timeout: 5000 });
              else await page.keyboard.press('Escape');
            }
            await page.waitForTimeout(500);
          }
          const sheet = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').first();
          if (touch) {
            const start = await sheet.evaluate((d) => ({
              onPage: document.activeElement === d,
              styled: [...document.querySelectorAll(':focus-visible')].filter(
                (e) => getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e).boxShadow !== 'none',
              ).length,
            }));
            if (!start.onPage) problems.push(`${name}: the focus does not start on the section settings page itself`);
            if (start.styled) problems.push(`${name}: an element has focus-visible styling when the section settings page opens`);
          }
          if (!touch) {
            const pane = await page.evaluate(() => {
              const aside = document.querySelector('aside.mo-editor-side-sheet:not([hidden])');
              const text = document.querySelector('.ProseMirror')?.getBoundingClientRect();
              const box = aside?.getBoundingClientRect();
              return {
                aside: !!aside,
                dialogs: document.querySelectorAll('dialog[open]').length,
                focused: !!aside && document.activeElement === aside,
                styled: [...document.querySelectorAll(':focus-visible')].filter(
                  (e) => getComputedStyle(e).outlineStyle !== 'none' || getComputedStyle(e).boxShadow !== 'none',
                ).length,
                clear: !!box && !!text && text.right <= box.left + 1 && text.width > 200,
              };
            });
            if (!pane.aside) problems.push(`${name}: the section settings are not a standard side sheet (pane)`);
            if (pane.dialogs) problems.push(`${name}: a dialog is open over the page while the section settings are shown`);
            if (!pane.focused) problems.push(`${name}: the focus does not start on the section settings pane itself`);
            if (pane.styled) problems.push(`${name}: an element has focus-visible styling when the section settings pane opens`);
            if (!pane.clear) problems.push(`${name}: the text is covered by the section settings pane or is too narrow beside it`);
          }
          if (await sheet.getByText('Background image', { exact: true }).count())
            problems.push(`${name}: the Main heading's Section settings offer a background image`);
          if (!(await sheet.getByText('Width', { exact: true }).count()))
            problems.push(`${name}: the Main heading's Section settings have no Width`);
          await sheet.getByRole('button', { name: 'Section color' }).click();
          const line = await page
            .locator('dialog[open] .mo-is-bottom > .mo-sheet__header > .mo-sheet__actions')
            .last()
            .evaluate((e) => getComputedStyle(e).borderTopWidth);
          if (line !== '0px')
            problems.push(`${name}: the sheet of colors takes the side sheet's look (a ${line} line over its close button)`);
          await page.getByRole('button', { name: 'Primary container', exact: true }).click();
          await saveOrClose(page);
          await page.waitForSelector('.ProseMirror [data-section-color="primary-container"]', { timeout: 10_000 });
          await page.waitForTimeout(300);
        }
        const line = await page.evaluate(() => {
          const [h1, line] = [...document.querySelector('.ProseMirror').children];
          if (line?.tagName !== 'P') return null;
          const box = line.getBoundingClientRect();
          const hint = getComputedStyle(line, '::before').content.match(/Type text/);
          return {
            top: box.top,
            bottom: box.bottom,
            left: box.left,
            width: box.width,
            height: box.height,
            hint: !!hint,
            below: h1.getBoundingClientRect().bottom,
          };
        });
        if (!line) {
          problems.push(`${name}: there is no line under the heading to write in`);
          await page.close();
          continue;
        }
        if (line.height < 48) problems.push(`${name}: the line is ${Math.round(line.height)}px high, not 48`);
        if (!line.hint) problems.push(`${name}: the line does not say what to do`);
        if (way === 'hint' || way === 'white') {
          const x = line.left + 12;
          const y = way === 'hint' ? line.top + line.height / 2 : line.bottom + 60;
          if (touch) await page.touchscreen.tap(x, y);
          else await page.mouse.click(x, y);
        } else await page.keyboard.press('Enter');
        await page.waitForTimeout(200);
        await page.keyboard.type('Hej');
        const got = await page.evaluate(() =>
          [...document.querySelector('.ProseMirror').children].map((n) => `${n.tagName}:${n.textContent}`).join(),
        );
        if (got !== 'H1:From us to you,P:Hej') problems.push(`${name}: expected the heading and P:Hej, got ${got}`);
        if (!color && way === 'hint' && !touch)
          for (const [c, ratio] of Object.entries(await hintContrasts(page, '.ProseMirror > p', '::before')))
            if (ratio < 4.5)
              shortfall('1.4.3', 'text', `${name}: the hint on a ${c} section has contrast ${ratio.toFixed(2)}:1, below 4.5`);
        await page.close();
      }
    }
  }
}

async function checkFabAboveFooter(width) {
  const label = `${width}px FAB and the footer`;
  const touch = width < 600;
  const page = await browser.newPage({ viewport: { width, height: 740 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const fabNow = () =>
    page.evaluate(() => {
      const el = document.querySelector('.mo-editor-fab');
      if (!el) return null;
      const c = getComputedStyle(el);
      const fab = el.getBoundingClientRect();
      const row = document.querySelector('footer.mo-footer .mo-footer__bottom')?.getBoundingClientRect();
      const parts = [...document.querySelectorAll('footer.mo-footer a, footer.mo-footer span')].map((e) => e.getBoundingClientRect());
      return {
        shown: c.visibility === 'visible' && Number(c.opacity) > 0.99 && (c.scale === 'none' || c.scale === '1'),
        hidden: Number(c.opacity) === 0 && c.pointerEvents === 'none',
        fab,
        row,
        overlap: parts.some((r) => r.width && r.left < fab.right && r.right > fab.left && r.top < fab.bottom && r.bottom > fab.top),
      };
    });
  let seen = 0;
  for (const route of ['#', '#seo/redirects/all', '#media', '#links']) {
    await page.evaluate((r) => (location.hash = r), route);
    await page.waitForTimeout(1200);
    const scrollable = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 200);
    if (!scrollable) continue;
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    const top = await fabNow();
    if (!top) continue;
    seen++;
    if (!top.shown) problems.push(`${label}: on ${route} the FAB is not shown at the top of the page`);
    if (width >= 840) {
      await page.mouse.move(width / 2, 300);
      for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 600);
      await page.waitForTimeout(900);
      if (!(await fabNow()).shown) problems.push(`${label}: on ${route} the FAB in the navigation went away when the page scrolled down`);
      continue;
    }
    await page.mouse.move(width / 2, 300);
    const range = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    while ((await page.evaluate(() => scrollY)) < range * 0.4) await page.mouse.wheel(0, 100);
    await page.waitForTimeout(900);
    const down = await fabNow();
    if (!down.hidden) problems.push(`${label}: on ${route} the FAB is still shown after the page scrolled down`);
    for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 600);
    await page.waitForTimeout(900);
    if (!(await fabNow()).shown) problems.push(`${label}: on ${route} the FAB did not come back at the end of the page`);
    await page.mouse.wheel(0, -60);
    await page.waitForTimeout(900);
    const up = await fabNow();
    if (!up.shown) problems.push(`${label}: on ${route} the FAB did not come back when the page scrolled up`);
    if (up.overlap) problems.push(`${label}: on ${route} the FAB covers a link or the copyright of the footer's last row`);
  }
  if (!seen) problems.push(`${label}: no screen with both a FAB and the footer was found`);
  await page.close();
}

async function checkLabelOnAnyLine(width) {
  const label = `${width}px label on any line`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Intro');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Opening hours');
  await page.waitForTimeout(300);
  const rowNames = () => page.locator('[role=menu] [role^=menuitem]:visible').evaluateAll((rows) => rows.map((x) => x.textContent.trim()));
  const labelNow = () =>
    page.evaluate(() => {
      const el = document.querySelector('.ProseMirror p.mo-typescale-label-medium');
      return el
        ? { text: el.textContent, size: getComputedStyle(el).fontSize, tops: [...el.parentElement.children].map((c) => c.tagName) }
        : null;
    });
  await openStyleMenu(page);
  if (!(await rowNames()).some((n) => /^Label\b/.test(n)))
    problems.push(`${label}: the Text style menu has no Label row on a plain line (${(await rowNames()).join(', ')})`);
  await page
    .locator('[role=menu] [role^=menuitem]')
    .filter({ hasText: /^Label\b/ })
    .first()
    .click();
  await page.waitForTimeout(200);
  const made = await labelNow();
  if (!made || made.text !== 'Opening hours')
    problems.push(`${label}: Label on a plain line does not make it a label with its text (${JSON.stringify(made)})`);
  else if (made.size !== '12px') problems.push(`${label}: the label is drawn at ${made.size}, not the label role's 12px`);
  else if (made.tops.join() !== 'P,P') problems.push(`${label}: the label's line changed the page's shape (${made.tops})`);
  await openStyleMenu(page);
  await page
    .locator('[role=menu] [role^=menuitem]')
    .filter({ hasText: /^Label\b/ })
    .first()
    .click();
  await page.waitForTimeout(200);
  if (await labelNow()) problems.push(`${label}: Label picked again does not give the plain line back`);
  if ((await page.locator('.ProseMirror p').nth(1).textContent()) !== 'Opening hours')
    problems.push(`${label}: the line lost its text going back from a label`);
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await openStyleMenu(page);
  if (!(await rowNames()).some((n) => /^Label\b/.test(n))) problems.push(`${label}: no Label row on an empty last line`);
  await page.keyboard.press('Escape');
  await page.close();
  const saved = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  saved.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  return checkSavedLabel(saved, width);
}

async function checkHeadingToLabel(width) {
  const label = `${width}px heading to label`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Intro');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Opening hours');
  await page.waitForTimeout(300);
  await openStyleMenu(page);
  await page
    .locator('[role=menu] [role^=menuitem]')
    .filter({ hasText: /^Main heading\b/ })
    .first()
    .click();
  await page.waitForTimeout(200);
  if (!(await page.locator('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3').count()))
    problems.push(`${label}: the test line did not become a heading`);
  await openStyleMenu(page);
  await page
    .locator('[role=menu] [role^=menuitem]')
    .filter({ hasText: /^Label\b/ })
    .first()
    .click();
  await page.waitForTimeout(200);
  const now = await page.evaluate(() => ({
    label: document.querySelector('.ProseMirror p.mo-typescale-label-medium')?.textContent ?? null,
    headings: document.querySelectorAll('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3').length,
  }));
  if (now.label !== 'Opening hours') problems.push(`${label}: Label on a heading does not make it a label with its text (${now.label})`);
  if (now.headings) problems.push(`${label}: the heading is still a heading after Label`);
  await page.close();
}

async function checkPreviewDraft(width) {
  const label = `${width}px draft Preview`;
  const path = 'src/content/pages/preview-draft-check.md';
  const text = '---\ntitle: "Preview draft check"\nstatus: "draft"\n---\n\n# Preview draft check\n\nSome text in a draft.\n';
  const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, { [path]: text });
  await page.goto(`${site}/editor/#${path}`);
  await clickPreview(page);
  await page.waitForFunction(
    () => {
      const d = document.querySelector('[data-preview-page]');
      return d && (d.querySelector('iframe') || /Couldn.t create the preview/.test(d.textContent));
    },
    null,
    { timeout: 30_000 },
  );
  const failed = await page.evaluate(
    () => document.querySelector('[data-preview-page]')?.textContent.match(/Couldn.t create the preview[^]*/)?.[0],
  );
  if (failed) problems.push(`${label}: ${failed.slice(0, 120)}`);
  const bar = await page.evaluate(() => {
    const caption = document.querySelector('[data-preview-page] [data-preview-width]').getBoundingClientRect();
    const area = document.querySelector('[data-preview-page] [role="group"]').closest('.mo-editor-preview-sizes');
    const a = area.getBoundingClientRect();
    const apart =
      a.right <= caption.left + 0.5 || a.left >= caption.right - 0.5 || a.bottom <= caption.top + 0.5 || a.top >= caption.bottom - 0.5;
    return { apart, inside: a.left >= 0 && a.right <= innerWidth + 0.5, overflowX: getComputedStyle(area).overflowX };
  });
  if (!bar.apart) problems.push(`${label}: the size bar overlaps the caption`);
  if (!bar.inside) problems.push(`${label}: the size bar reaches outside the screen`);
  if (bar.overflowX !== 'auto') problems.push(`${label}: the size bar does not scroll (${bar.overflowX})`);
  await page.close();
}

async function checkEmptyRow(width, height) {
  const label = `${width}px empty row`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const commits = [];
  await page.route('**/api/github/commit', (r) => {
    commits.push(JSON.parse(r.request().postData() || '{}'));
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ commit: 'head', blobs: {} }) });
  });
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'tap');
  await page.locator('dialog[open] button', { hasText: 'Show list items that expand and collapse.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  const dialog = page.locator('dialog[open]');
  const rows = () => page.locator('.mo-editor-inline-list-row[data-row]:not(.mo-editor-inline-list-row-next)').count();
  const blocks = () => page.locator('.mo-site-block-inline').count();
  const press = async (name, keys) => {
    const button = page.getByRole('button', { name, exact: true }).first();
    if (keys) await button.evaluate((b) => b.click());
    else await button.tap();
    await page.waitForTimeout(700);
  };
  const buttons = () => dialog.getByRole('button').allTextContents();
  const sayOf = () => dialog.locator('p').first().textContent();
  const sent = (n) => commits.slice(n).flatMap((c) => c.changes.map((x) => Buffer.from(x.content ?? '', 'base64').toString('utf8')));
  await press('Publish');
  if (!(await dialog.count())) problems.push(`${label}: a block with no row on Publish did not open a dialog`);
  else {
    if ((await sayOf()) !== 'Expandable list has no rows. The block will be deleted.')
      problems.push(`${label}: the dialog says "${await sayOf()}"`);
    const got = await buttons();
    if (got.join('|') !== 'Cancel|Delete and publish')
      problems.push(`${label}: the dialog has "${got.join('|')}", not "Cancel|Delete and publish"`);
    const kinds = await dialog.getByRole('button').evaluateAll((b) => b.map((x) => x.className));
    if (kinds.length !== 2 || kinds.some((k) => !/\bmo-is-text\b/.test(k)))
      problems.push(`${label}: the dialog actions are not both text buttons (${kinds.join(' | ')})`);
    if (!(await dialog.locator(':focus').count())) problems.push(`${label}: the focus is not in the dialog`);
    const marked = await page.evaluate(() => {
      const el = document.querySelector('.mo-editor-wrong');
      const r = el?.getBoundingClientRect();
      return !!el && r.bottom > 0 && r.top < innerHeight;
    });
    if (!marked) problems.push(`${label}: the block is not marked and in view behind the dialog`);
    await page.screenshot({ path: join(shots, `empty-block-${width}.png`) });
    await dialog.getByRole('button', { name: 'Cancel' }).tap();
    await page.waitForTimeout(300);
    if ((await dialog.count()) || commits.length || (await blocks()) !== 1)
      problems.push(`${label}: Cancel changed something (commits ${commits.length}, blocks ${await blocks()})`);
    await press('Publish');
    await dialog.getByRole('button', { name: 'Delete and publish' }).tap();
    await page.waitForTimeout(1200);
    if ((await dialog.count()) || !commits.length || (await blocks()) !== 0 || /data-block/.test(sent(0).join('\n')))
      problems.push(
        `${label}: Delete and publish left ${await blocks()} blocks, ${commits.length} commits, dialog ${await dialog.count()}`,
      );
  }
  const first = commits.length;
  const makeList = async () => {
    await leaveBlock(page);
    await page.keyboard.press('Enter');
    await pressInsert(page, 'tap');
    await page.locator('dialog[open] button', { hasText: 'Show list items that expand and collapse.' }).first().click();
    await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
    await page.keyboard.type('First');
    for (const word of ['Second', 'Third']) {
      await page.locator('[data-add-row]').tap();
      await page.waitForTimeout(200);
      await page.keyboard.type(word);
    }
    await page.locator('.mo-editor-inline-list-row[data-row="1"] [data-field="title"]').click();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Delete');
    await page.waitForTimeout(200);
  };
  await makeList();
  if ((await rows()) !== 3) problems.push(`${label}: expected 3 rows before saving, got ${await rows()}`);
  await press('Save', true);
  if (!(await dialog.count())) problems.push(`${label}: an empty row between rows on Save did not open a dialog`);
  else {
    const got = await buttons();
    if (got.join('|') !== 'Cancel|Save|Remove item')
      problems.push(`${label}: the dialog has "${got.join('|')}", not "Cancel|Save|Remove item"`);
    await dialog.getByRole('button', { name: 'Remove item' }).tap();
    await page.waitForTimeout(400);
    if (commits.length !== first || (await rows()) !== 2 || (await blocks()) !== 1)
      problems.push(`${label}: Remove item left ${await rows()} rows (not 2), ${commits.length} commits`);
  }
  await press('Save', true);
  if (await dialog.count()) problems.push(`${label}: a list without an empty row still asked`);
  if (commits.length === first) problems.push(`${label}: a list without an empty row was not saved`);
  else if (/"title":""/.test(sent(first).join('\n'))) problems.push(`${label}: the saved page has an empty row`);
  const before = commits.length;
  await page
    .locator('[data-add-row]')
    .count()
    .catch(() => 0);
  await page.locator('.mo-editor-inline-list-row[data-row="0"] [data-field="title"]').click();
  await page.keyboard.type(' again');
  await page.locator('[data-add-row]').tap();
  await page.waitForTimeout(300);
  if ((await rows()) !== 3) problems.push(`${label}: expected 3 rows with a new empty one, got ${await rows()}`);
  await press('Save', true);
  if (!(await dialog.count())) problems.push(`${label}: the new empty row did not open the dialog`);
  else {
    await dialog.getByRole('button', { name: 'Save' }).tap();
    await page.waitForTimeout(1200);
    if (commits.length === before) problems.push(`${label}: Save in the dialog saved nothing`);
    else if (/"title":""/.test(sent(before).join('\n'))) problems.push(`${label}: Save in the dialog saved the empty row`);
    if ((await rows()) !== 2) problems.push(`${label}: after Save in the dialog the list has ${await rows()} rows, not 2`);
  }
  await page.close();
}

async function checkInsertNeverOpensSheet(width, height) {
  const phone = width < 600;
  const hints = [...inlineBlocks, ...inlineSingles, ...liveLists, { name: 'table', hint: 'Show data in rows and columns.' }];
  for (const { name, hint } of hints) {
    for (const typed of [false, true]) {
      const label = `${width}px Insert of ${name}${typed ? '' : ' on an empty page'}`;
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
      page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
      await openEditor(page, site);
      await page.evaluate(() => (location.hash = '#new/pages'));
      await page.waitForSelector('.ProseMirror');
      await page.click('.ProseMirror');
      if (typed) {
        await page.keyboard.type('Hello');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(300);
      }
      await pressInsert(page, 'click');
      await page.locator('dialog[open] button', { hasText: hint }).first().click();
      await page.waitForTimeout(800);
      const state = await page.evaluate(() => ({
        sheet: document.querySelectorAll('dialog[open]').length,
        inline: !!document.querySelector('.mo-site-block-inline'),
      }));
      if (state.sheet) problems.push(`${label}: Insert opened a sheet, it must put the block in the text`);
      else if (!state.inline) problems.push(`${label}: Insert put no block typed in place in the text`);
      await page.close();
    }
  }
}

async function checkChangeTo(width, height) {
  const label = `${width}px change to`;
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
  await page.locator('dialog[open] button', { hasText: 'Show text and images in a list.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.keyboard.type('Opening hours');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Mon–Fri');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Parking');
  await page.waitForTimeout(200);
  await page.locator('[data-row="0"] [data-field="title"]').click();
  await page.locator('[data-row="0"] .mo-editor-inline-list-slot[aria-label="Icon"]').click();
  await chooseKind(page, 'Icon');
  const picker = page.getByRole('group', { name: 'Icon', exact: true }).last();
  await picker.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the icon picker did not open`));
  await picker.getByRole('button').nth(1).click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await page.locator('[data-row="0"] [data-field="title"]').click();
  await page.waitForTimeout(200);
  const rows = (field) =>
    page.evaluate(
      (field) =>
        [...document.querySelectorAll('.mo-editor-inline-list-host [data-row]')]
          .filter((r) => !r.parentElement.closest('[data-row]'))
          .map((r) => [r.querySelector(`[data-field="${field}"]`)?.value ?? '', r.querySelector('[data-field="text"]')?.value ?? '']),
      field,
    );
  const hasIcon = async () => {
    await page.locator('.mo-editor-inline-list [data-row="1"] [data-field="title"]').click();
    await page.waitForTimeout(200);
    return page.locator('.mo-editor-inline-list [data-row="0"] .mo-editor-inline-list-slot').count();
  };
  if (!(await hasIcon())) problems.push(`${label}: the List's first row did not get an icon`);
  const menuRows = () =>
    page.locator('[role=menu] [role^=menuitem]:visible').evaluateAll((items) => items.map((i) => i.textContent.trim()));
  const changeTo = async (to) => {
    await page.locator('.mo-editor-tools [aria-label="More"]:visible').first().click();
    await page.waitForTimeout(200);
    await page
      .locator('[role=menu] [role^=menuitem]', { hasText: /^Change type$/ })
      .filter({ visible: true })
      .first()
      .click();
    await page.waitForTimeout(200);
    await page
      .locator('[role=menu] [role^=menuitem]', { hasText: new RegExp(`^${to}$`) })
      .filter({ visible: true })
      .first()
      .click();
    await page.waitForTimeout(500);
  };
  await page.locator('.mo-editor-tools [aria-label="More"]:visible').first().click();
  await page.waitForTimeout(200);
  const first = await menuRows();
  const at = first.indexOf('Change type');
  if (at < 0 || first[at + 1] !== 'Select')
    problems.push(`${label}: Change type is not the block's first row, before Select (${first.join(', ')})`);
  const opener = page.locator('[role=menu] [role^=menuitem]', { hasText: /^Change type$/ }).first();
  if ((await opener.getAttribute('aria-haspopup')) !== 'menu') problems.push(`${label}: Change type does not say it opens a menu`);
  const menuClosed = () =>
    page
      .locator('[role=menu]:visible')
      .first()
      .waitFor({ state: 'hidden', timeout: 3000 })
      .then(
        () => true,
        () => false,
      );
  const submenuRows = () =>
    page.locator('.mo-menu__submenu:popover-open [role^=menuitem]').evaluateAll((items) => items.map((i) => i.textContent.trim()));
  await opener.click();
  await page.waitForTimeout(300);
  const level = await submenuRows();
  const want = 'Expandable list,Steps,Cards,Image and text,Table';
  if (level.join() !== want) problems.push(`${label}: Change type's submenu is ${level.join(', ')}, not ${want}`);
  if (!(await menuRows()).includes('Select')) problems.push(`${label}: the menu's own rows are gone while Change type's submenu is open`);
  await page.keyboard.press('Escape');
  if (!(await menuClosed())) problems.push(`${label}: Escape in the submenu did not close the menu`);
  await page.locator('.mo-editor-tools [aria-label="More"]:visible').first().click();
  await page.waitForTimeout(200);
  await opener.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  if ((await submenuRows()).join() !== want) problems.push(`${label}: ArrowRight on Change type did not open its submenu`);
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(300);
  if ((await submenuRows()).length) problems.push(`${label}: ArrowLeft in the submenu did not close it`);
  await page.keyboard.press('Escape');
  if (!(await menuClosed())) problems.push(`${label}: Escape at the menu's own rows did not close it`);
  await changeTo('Steps');
  if (!(await page.locator('.mo-editor-inline-steps').count())) problems.push(`${label}: Change type › Steps did not make Steps`);
  const steps = JSON.stringify(await rows('title'));
  const was = JSON.stringify([
    ['Opening hours', 'Mon–Fri'],
    ['Parking', ''],
  ]);
  if (steps !== was) problems.push(`${label}: the Steps have ${steps}, not ${was}`);
  const said = await page.locator('.mo-snackbar__stack .mo-snackbar', { hasText: 'Changed to Steps' }).count();
  if (!said) problems.push(`${label}: no snackbar "Changed to Steps"`);
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(500);
  if (!(await page.locator('.mo-editor-inline-list').count()) || !(await hasIcon()))
    problems.push(`${label}: Ctrl+Z after Change type did not give the List back with its icon`);
  await page.locator('[data-row="0"] [data-field="title"]').focus();
  await changeTo('Steps');
  await page.locator('[data-row="0"] [data-field="title"]').focus();
  await changeTo('List');
  if (!(await hasIcon())) problems.push(`${label}: List → Steps → List lost the first row's icon`);
  if (JSON.stringify(await rows('title')) !== was)
    problems.push(`${label}: List → Steps → List has ${JSON.stringify(await rows('title'))}`);
  await page.locator('.mo-snackbar__stack .mo-snackbar', { hasText: 'Changed to List' }).locator('.mo-snackbar__action').first().click();
  await page.waitForTimeout(500);
  if (!(await page.locator('.mo-editor-inline-steps').count())) problems.push(`${label}: the snackbar's Undo did not give Steps back`);
  await changeTo('Table');
  const table = await page.evaluate(() => ({
    rows: [...document.querySelectorAll('.mo-editor-inline-table-box tr[data-row]')].map((tr) =>
      [...tr.querySelectorAll('textarea')].map((f) => f.value),
    ),
    header: document.querySelectorAll('.mo-editor-inline-table-box thead th').length,
  }));
  if (JSON.stringify(table.rows) !== was || table.header)
    problems.push(`${label}: Steps → Table made ${JSON.stringify(table)}, not the rows ${was} with no header row`);
  await changeTo('List');
  if (!(await page.locator('.mo-editor-inline-list').count()) || !(await hasIcon()))
    problems.push(`${label}: Table → List did not give the List with its icon`);
  if (JSON.stringify(await rows('title')) !== was) problems.push(`${label}: Table → List has ${JSON.stringify(await rows('title'))}`);
  if (await onTestPage(page, label)) {
    const html = await page.content();
    if (!html.includes('Pick a block')) problems.push(`${label} (site): the test page's Steps are not there`);
    if (/Kept from (Cards|a)/.test(html)) problems.push(`${label} (site): the page shows what a block kept from another block`);
  }
  await page.close();
}

const rowPadding = () => {
  const out = {};
  const root = document.querySelector('.ProseMirror') ?? document.querySelector('main .mo-prose');
  let head = '';
  for (const c of root.children) {
    if (/^H[1-6]$/.test(c.tagName)) {
      head = c.textContent.trim().toLowerCase();
      continue;
    }
    const row = c.querySelector('.mo-list__item-expand-summary, .mo-list__item-container:has(> .mo-list__item-trailing svg)');
    if (!row || out[head] || row.querySelector(':scope > .mo-list__item-leading:not(:empty), :scope > .mo-list__item-leading-icon'))
      continue;
    const box = row.getBoundingClientRect();
    const icons = [...row.querySelectorAll('svg')].filter((v) => v.getBoundingClientRect().width);
    const title = row.querySelector('.mo-list__item-content').getBoundingClientRect();
    if (icons.length)
      out[head] = {
        expand: row.matches('.mo-list__item-expand-summary'),
        left: title.left - box.left,
        right: box.right - Math.max(...icons.map((v) => v.getBoundingClientRect().right)),
      };
  }
  return out;
};

async function checkPageLeftEdge(width) {
  const label = `${width}px one left edge`;
  const height = width < 600 ? 800 : 900;
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const near = (a, b, by = 1) => Math.abs(a - b) <= by;
  let sitePads = {};
  if (await onTestPage(page, label)) {
    const built = await page.evaluate(() => {
      const prose = document.querySelector('main .mo-prose');
      const text = prose.querySelector('p').getBoundingClientRect().left;
      const margin = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 600 ? 1 : 1.5);
      const out = [];
      for (const c of prose.children) {
        if (/^(H[1-6]|P)$/.test(c.tagName)) {
          if (Math.abs(c.getBoundingClientRect().left - text) > 1)
            out.push(`${c.tagName} ${c.textContent.slice(0, 20)} at ${c.getBoundingClientRect().left}`);
          continue;
        }
        if (!c.getBoundingClientRect().width) continue;
        const left = c.getBoundingClientRect().left;
        const words = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
        let first = null;
        for (let n = words.nextNode(); n && !first; n = words.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(n);
          first = n.textContent.trim() ? ([...range.getClientRects()].find((q) => q.width) ?? null) : null;
        }
        if (c.matches('.mo-block-list:not(.mo-is-segmented), .mo-block-accordion:not(.mo-is-segmented)')) {
          if (Math.abs(left - (text - 16)) > 1)
            out.push(`plain list ${c.className.toString().slice(0, 30)} at ${left}, not 16 dp before the text column ${text}`);
          continue;
        }
        if (Math.abs(left - text) > 1 && !(first && Math.abs(first.left - text) <= 1.5))
          out.push(`block ${c.className.toString().slice(0, 30)} at ${left}`);
      }
      return { text, margin, out };
    });
    sitePads = await page.evaluate(rowPadding);
    if (width < 1000 && !near(built.text, built.margin))
      problems.push(`${label}: the site's text starts at ${built.text}, not at the page margin ${built.margin}`);
    for (const o of built.out) problems.push(`${label}: on the site ${o} is not on the text's left edge ${built.text}`);
  }
  virtualFile(CORE_PAGE_FILE, coreBlocksPage());
  await openEditor(page, site);
  await page.evaluate((file) => (location.hash = `#${file}`), CORE_PAGE_FILE);
  await page.waitForSelector('.mo-site-block-card');
  await page.waitForFunction(
    () => {
      const cards = document.querySelectorAll('.mo-site-block-card');
      return cards.length > 8 && document.querySelectorAll('.mo-site-block-preview').length === cards.length;
    },
    null,
    { timeout: 30_000 },
  );
  await page.evaluate(() => document.fonts.ready);
  const editorPads = await page.evaluate(rowPadding);
  for (const [head, pad] of Object.entries(editorPads)) {
    if (!near(pad.left, pad.right, 1.5))
      problems.push(
        `${label}: in the editor the rows of "${head}" have ${pad.left} px of padding on the left and ${pad.right} px on the right`,
      );
    const onSite = sitePads[head];
    if (onSite && onSite.expand === pad.expand && !near(pad.left, onSite.left, 1.5))
      problems.push(
        `${label}: in the editor the rows of "${head}" have ${pad.left} px of padding on the left, on the site ${onSite.left} px`,
      );
  }
  for (const [head, pad] of Object.entries(sitePads))
    if (!near(pad.left, pad.right, 1.5))
      problems.push(
        `${label}: on the site the rows of "${head}" have ${pad.left} px of padding on the left and ${pad.right} px on the right`,
      );
  if (!['plain design', 'expandable list as a faq'].every((h) => h in editorPads))
    problems.push(`${label}: a List and an Expandable list have no row to measure (${Object.keys(editorPads)})`);
  for (const cursor of [false, true]) {
    if (cursor) await leaveBlock(page, 'click', '.ProseMirror p');
    const got = await page.evaluate(() => {
      const field = document.querySelector('.mo-editor-text').getBoundingClientRect();
      const pm = document.querySelector('.ProseMirror');
      const text = pm.querySelector('p').getBoundingClientRect().left;
      const margin = parseFloat(getComputedStyle(document.documentElement).fontSize) * (innerWidth < 600 ? 1 : 1.5);
      const outset =
        parseFloat(getComputedStyle(document.querySelector('.mo-editor-text')).getPropertyValue('--mo-comp-editor-frame-outset')) || 0;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const blocks = [...pm.querySelectorAll(':scope > .mo-site-block')].map((b) => {
        const card = b.querySelector(':scope > .mo-site-block-card').getBoundingClientRect();
        const body = (b.querySelector('.mo-site-block-preview') ?? b).getBoundingClientRect();
        const mark = b
          .querySelector(':scope > .mo-site-block-mark-dot, :scope > .mo-site-block-mark .mo-site-block-mark-dot')
          ?.getBoundingClientRect();
        const handle = b.querySelector(':scope > .mo-site-block-handle')?.getBoundingClientRect();
        return { card: card.left, cardRight: card.right, body: body.left, mark: mark?.left ?? null, handleRight: handle?.right ?? null };
      });
      const heads = [...pm.querySelectorAll(':scope > :is(h1, h2, h3, p)')].map((h) => {
        const cs = getComputedStyle(h);
        return h.getBoundingClientRect().left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
      });
      return { field: field.left, fieldRight: field.right, text, margin, outset: outset * rem, blocks, heads };
    });
    const at = `${label}${cursor ? ' with the cursor in the text' : ''}`;
    if (!near(got.text - got.field, got.margin + 1))
      problems.push(
        `${at}: the text starts ${got.text - got.field} px in from the text field, not the page margin ${got.margin} + its 1 px line`,
      );
    if (got.heads.some((l) => !near(l, got.text, 0.5)))
      problems.push(`${at}: headings and paragraphs do not share one left edge (${[...new Set(got.heads)]})`);
    if (!got.blocks.length) problems.push(`${at}: no block drawn in the text`);
    for (const b of got.blocks) {
      if (!near(got.text - b.card, 8, 0.5))
        problems.push(`${at}: a block's frame hangs ${got.text - b.card} px outside the text column, not the fixed outset of 8 px`);
      if (!near(b.body, got.text, 1)) problems.push(`${at}: a block's content starts at ${b.body}, not on the text's edge ${got.text}`);
      if (b.card < got.field + 1) problems.push(`${at}: a block's frame (${b.card}) is clipped by the text field's edge (${got.field})`);
      if (b.mark !== null && b.mark < got.field)
        problems.push(`${at}: a block's select mark (${b.mark}) is outside the text field (${got.field})`);
      if (b.handleRight !== null && b.handleRight > b.cardRight)
        problems.push(`${at}: a block's handle ends at ${b.handleRight}, outside its frame (${b.cardRight})`);
    }
  }
  await page.close();
}

export function register(unit) {
  for (const width of [320, 375, 1280]) unit(`checkInsertBlock ${width}`, () => checkInsertBlock(width));
  for (const w of [375, 1280]) unit(`checkBlockRow ${w}`, () => checkBlockRow(w));
  unit('checkBlockRow 375 reduced', () => checkBlockRow(375, { reduced: true }));
  unit('checkBlockRow 375 keyboard', () => checkBlockRow(375, { height: 420 }));
  unit('checkBlockRowNarrow', () => checkBlockRowNarrow());
  for (const w of [375, 1280]) unit(`checkBlockVisibility ${w}`, () => checkBlockVisibility(w));
  unit('checkEmptyHint', () => checkEmptyHint());
  unit('checkLongPressDelete', () => checkLongPressDelete());
  unit('checkAppTestPages', () => checkAppTestPages());
  unit('checkInsertNeverOpensSheet 375', () => checkInsertNeverOpensSheet(375, 740));
  unit('checkEmptyRow 375', () => checkEmptyRow(375, 740));
  unit('checkInsertNeverOpensSheet 1280', () => checkInsertNeverOpensSheet(1280, 900));
  for (const w of [375, 1280]) unit(`checkChangeTo ${w}`, () => checkChangeTo(w, w < 600 ? 740 : 900));
  for (const w of [375, 768, 1280]) unit(`checkPageLeftEdge ${w}`, () => checkPageLeftEdge(w));
  for (const w of [375, 1280]) unit(`checkLabelOnAnyLine ${w}`, () => checkLabelOnAnyLine(w));
  for (const w of [375, 1280]) unit(`checkHeadingToLabel ${w}`, () => checkHeadingToLabel(w));
  for (const w of [375, 1280]) unit(`checkFabAboveFooter ${w}`, () => checkFabAboveFooter(w));
  for (const w of [360, 375, 390, 414]) unit(`checkPreviewDraft ${w}`, () => checkPreviewDraft(w));
}
