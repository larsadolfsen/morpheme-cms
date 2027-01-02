import sharp from 'sharp';
import { openEditor } from '../built-site.mjs';
import { UNLISTED_POST, browser, has, problems, site } from './support/context.mjs';
import { equalPanes, panesOf, menuOverPanes } from './support/shared.mjs';

async function checkUnlistedPost() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`hidden post: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#list/blog'));
  await page.waitForSelector('main a.mo-list__item-container');
  const row = page.locator('main a.mo-list__item-container').filter({ hasText: UNLISTED_POST });
  if (!(await row.count())) return problems.push('hidden post: the posts list has no row for the post that is not on the blog');
  const item = page.locator('main li').filter({ has: page.locator('a.mo-list__item-container', { hasText: UNLISTED_POST }) });
  if (!(await item.first().locator('[role="img"][aria-label="Hidden"]').count()))
    problems.push('hidden post: the posts list does not say "Hidden" on its row');
  await page.close();
}

async function checkFilesDialog() {
  const label = 'files subpage 375';
  const page = await browser.newPage({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#files'));
  const some = await page
    .waitForSelector('main [data-media-tile]', { timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  if (!some) return void (await page.close());
  await page.waitForTimeout(800);
  const tiles = page.locator('main [data-media-tile]');
  const index = Math.min(5, (await tiles.count()) - 1);
  await tiles.nth(index).scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  const isImage = (await tiles.nth(index).locator('img').count()) > 0;
  const tileName = await tiles.nth(index).getAttribute('aria-label');
  await tiles.nth(index).click();
  await page
    .waitForFunction(() => location.hash.startsWith('#files/'), null, { timeout: 5000 })
    .catch(() => problems.push(`${label}: the address did not change`));
  await page.waitForTimeout(500);
  if (await page.locator('dialog[open]').count()) problems.push(`${label}: a dialog opened, not a subpage`);
  const look = await page.evaluate(() => {
    const main = document.querySelector('main');
    const img = main?.querySelector('img:not([data-media-tile] img)');
    const ir = img?.getBoundingClientRect();
    const toolbar = main?.querySelector('[role=toolbar] [aria-live]');
    return {
      title: document.querySelector('h1')?.textContent ?? '',
      back: !!document.querySelector('a[aria-label^="Back to"]'),
      close: !!document.querySelector('dialog[open]'),
      download: !!document.querySelector('a[download]'),
      imageInView: !!ir && ir.top >= 0 && ir.top < innerHeight / 2 && ir.height > 50,
      count: toolbar?.textContent ?? '',
    };
  });
  if (!look.title.trim()) problems.push(`${label}: no file name as headline`);
  if (!look.back) problems.push(`${label}: no back arrow`);
  if (look.close) problems.push(`${label}: a full-screen dialog is drawn`);
  if (!look.download) problems.push(`${label}: no Download in the top bar`);
  if (isImage && !look.imageInView) problems.push(`${label}: the image is not in view at the top`);
  if (look.count && !/^\d+ of \d+$/.test(look.count)) problems.push(`${label}: the position says "${look.count}", not "N of M"`);
  if (look.count) {
    const was = look.count;
    await page.locator('main [role=toolbar] button').last().click();
    await page.waitForTimeout(300);
    const now = await page.locator('main [role=toolbar] [aria-live]').textContent();
    if (now === was) problems.push(`${label}: Next does not move to another file ("${now}")`);
    await page.locator('main [role=toolbar] button').first().click();
    await page.waitForTimeout(300);
  }
  const hash = await page.evaluate(() => location.hash);
  await page.reload();
  await page
    .waitForSelector('a[aria-label^="Back to"]', { timeout: 8000 })
    .catch(() => problems.push(`${label}: a reload does not reopen the subpage`));
  await page.evaluate(() => history.back()).catch(() => {});
  await page.close();
  const back = await browser.newPage({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  await openEditor(back, site);
  await back.evaluate(() => (location.hash = '#files'));
  await back.waitForSelector('main [data-media-tile]', { timeout: 8000 });
  await back.waitForTimeout(800);
  await back.locator('main [data-media-tile]').nth(index).scrollIntoViewIfNeeded();
  const top = await back.evaluate(() => scrollY);
  await back.locator('main [data-media-tile]').nth(index).click();
  await back.waitForFunction(() => location.hash.startsWith('#files/'));
  await back.waitForTimeout(300);
  await back.locator('a[aria-label^="Back to"]').first().click();
  await back
    .waitForFunction(() => location.hash === '#files', null, { timeout: 5000 })
    .catch(() => problems.push(`${label}: Back does not return to the list`));
  await back.waitForTimeout(500);
  const after = await back.evaluate(() => scrollY);
  if (Math.abs(after - top) > 2) problems.push(`${label}: Back returned to scroll ${after}, not ${top}`);
  if (tileName && !(await back.locator(`main [data-media-tile][aria-label="${tileName}"]`).isVisible()))
    problems.push(`${label}: the file's tile is not visible after Back`);
  void before;
  void hash;
  await back.close();
}

async function checkFilesSelection() {
  const marks = (page) =>
    page.evaluate(
      () =>
        [...document.querySelectorAll('main .mo-card--selectable > .mo-checkbox')].filter((m) => {
          const r = m.getBoundingClientRect();
          return getComputedStyle(m).opacity === '1' && r.width > 0;
        }).length,
    );
  const on = (page) => page.locator('main [data-media-tile][aria-checked=true]').count();
  for (const w of [375, 1280]) {
    const touch = w < 600;
    const label = `files selection ${w}`;
    const page = await browser.newPage({ viewport: { width: w, height: 800 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#files'));
    const some = await page
      .waitForSelector('main [data-media-tile]', { timeout: 8000 })
      .then(() => true)
      .catch(() => false);
    if (!some) {
      await page.close();
      continue;
    }
    await page.waitForTimeout(800);
    const tiles = page.locator('main [data-media-tile]');
    if ((await tiles.count()) < 3) {
      problems.push(`${label}: fewer than 3 files in the grid`);
      await page.close();
      continue;
    }
    const hash = () => page.evaluate(() => location.hash);
    const here = await hash();
    const centre = async (i) => {
      await tiles.nth(i).scrollIntoViewIfNeeded();
      const b = await tiles.nth(i).boundingBox();
      return [b.x + b.width / 2, b.y + b.height / 2];
    };
    const sheetOpen = () => page.evaluate(() => !!document.querySelector('dialog[open]'));
    const chip = page.getByRole('button', { name: /^Clear selection, \d+ selected$/ });
    if (await marks(page)) problems.push(`${label}: a tile's mark shows before anything is pointed at or selected`);
    if (touch) {
      await tiles.nth(0).focus();
      if (await marks(page)) problems.push(`${label}: a tile that has focus shows its mark on touch before one is selected`);
      const cdp = await page.context().newCDPSession(page);
      const hold = async (x, y, move = 0) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await page.waitForTimeout(250);
        if (move) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + move }] });
        await page.waitForTimeout(500);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await page.waitForTimeout(300);
      };
      const [x0, y0] = await centre(0);
      await hold(x0, y0, 20);
      if ((await on(page)) || (await sheetOpen())) problems.push(`${label}: a press and hold that moves 20 px selected or opened the tile`);
      await hold(x0, y0);
      if ((await on(page)) !== 1) problems.push(`${label}: a press and hold does not select the tile`);
      if (await sheetOpen()) problems.push(`${label}: a press and hold opened the file`);
      const [x1, y1] = await centre(1);
      await page.touchscreen.tap(x1, y1);
      await page.waitForTimeout(300);
      if ((await sheetOpen()) || (await hash()) !== here) problems.push(`${label}: a tap on a second tile opened it while selecting`);
      if ((await on(page)) !== 2) problems.push(`${label}: a tap on a second tile does not add it`);
      if ((await marks(page)) !== (await tiles.count())) problems.push(`${label}: every tile does not show its mark once one is selected`);
      if (!(await chip.count())) problems.push(`${label}: no count control above the grid`);
      await page.touchscreen.tap(x0, y0);
      await page.touchscreen.tap(x1, y1);
      await page.waitForTimeout(300);
      if (await chip.count()) problems.push(`${label}: unselecting all does not end selecting`);
      await hold(x0, y0);
      await chip.click();
      if (await on(page)) problems.push(`${label}: the count control does not unselect`);
      const t0 = await tiles.nth(0).boundingBox();
      await hold(t0.x + 40, t0.y + 60);
      if ((await on(page)) !== 1) problems.push(`${label}: letting go of a hold where the mark comes up unselects the tile`);
      await chip.click();
      const [x2, y2] = await centre(0);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x2, y: y2 }] });
      await page.waitForTimeout(750);
      const [x3, y3] = await centre(1);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x3, y: y3 }] });
      await page.waitForTimeout(100);
      const dragged = await on(page);
      const [x4, y4] = await centre(2);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.touchscreen.tap(x4, y4);
      await page.waitForTimeout(300);
      if (dragged !== 2) problems.push(`${label}: dragging after a hold selected ${dragged} tiles, not 2`);
      if ((await on(page)) !== dragged + 1) problems.push(`${label}: a tap right after a drag does not select the tile`);
    } else {
      const [x0, y0] = await centre(0);
      await page.mouse.move(x0, y0);
      await page.waitForTimeout(400);
      if ((await marks(page)) !== 1) problems.push(`${label}: pointing at a tile does not show exactly one mark (${await marks(page)})`);
      const mark = page.locator('main .mo-card--selectable > .mo-checkbox').first();
      const b = await mark.boundingBox();
      if (!b || b.width < 48 || b.height < 48)
        problems.push(`${label}: the mark's target is smaller than 48 x 48 (${b?.width}x${b?.height})`);
      const t0 = await tiles.nth(0).boundingBox();
      const circle = await mark.locator('.mo-checkbox__input').boundingBox();
      const shown = circle && { x: circle.x + circle.width / 2 - 12 - t0.x, y: circle.y + circle.height / 2 - 12 - t0.y };
      if (!shown || Math.abs(shown.x) > 1 || Math.abs(shown.y + 4) > 1)
        problems.push(`${label}: the round mark is not on the tile's top start corner (${shown?.x}, ${shown?.y})`);
      const shape = await mark
        .locator('.mo-checkbox__input')
        .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) >= el.offsetWidth / 2);
      if (!shape) problems.push(`${label}: the mark is not round`);
      await page.mouse.move(...(await centre(1)));
      await page.mouse.move(t0.x + 5, t0.y + t0.height - 5, { steps: 20 });
      if (!(await tiles.nth(0).evaluate((el, at) => el.contains(document.elementFromPoint(...at)), [t0.x + 5, t0.y + t0.height - 5])))
        problems.push(`${label}: the mark of the tile below takes a click on this one`);
      await mark.click();
      await page.waitForTimeout(400);
      if ((await on(page)) !== 1 || (await sheetOpen())) problems.push(`${label}: a click on the mark does not select the tile`);
      if ((await marks(page)) !== (await tiles.count())) problems.push(`${label}: every tile does not show its mark once one is selected`);
      const [x1, y1] = await centre(1);
      await page.mouse.click(x1, y1);
      await page.waitForTimeout(300);
      if ((await on(page)) !== 2) problems.push(`${label}: a click on a second tile does not add it while selecting`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      if (await on(page)) problems.push(`${label}: Escape does not end selecting`);
      await tiles.nth(2).focus();
      await page.keyboard.press('Space');
      await page.waitForTimeout(200);
      if ((await on(page)) !== 1) problems.push(`${label}: Space does not select the tile in focus`);
      await page.keyboard.press('Control+a');
      await page.waitForTimeout(200);
      if ((await on(page)) !== (await tiles.count())) problems.push(`${label}: Ctrl+A does not select all the tiles`);
      const del = page.getByRole('button', { name: /^Delete \d+ selected$/ });
      if (!(await del.count())) problems.push(`${label}: no Delete in the top bar while selecting`);
      else {
        await del.click();
        await page.waitForTimeout(500);
        const text = await page.evaluate(() => document.body.innerText);
        const asks = /Delete \d+ files?\? They can be restored under Deleted files\./.test(text);
        const kept = /\d+ of \d+ files are used on pages and were kept|used on pages and (wasn’t|weren’t) deleted/.test(text);
        if (!asks && !kept) problems.push(`${label}: Delete neither asks nor says which files a page uses`);
        await page.keyboard.press('Escape');
      }
    }
    await page.close();
  }
}

async function checkRedirectsSelection() {
  for (const w of [375, 1280]) {
    const touch = w < 600;
    const label = `redirects selection ${w}`;
    const page = await browser.newPage({ viewport: { width: w, height: 800 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#seo/redirects/all'));
    await page.waitForTimeout(1500);
    const rows = page.locator('main .mo-list__item-selectable');
    if ((await rows.count()) < 2) {
      await page.close();
      continue;
    }
    const checked = () =>
      page.locator('main [role=checkbox][aria-checked=true], main [aria-pressed=true].mo-list__item-selectable').count();
    await rows.nth(0).focus();
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    if ((await checked()) !== 1) problems.push(`${label}: Space does not select the redirect in focus`);
    for (const name of ['Close selection', /^Delete 1 selected$/]) {
      const b = await page.getByRole('button', { name }).first().boundingBox();
      if (!b || b.width < 44 || b.height < 44) problems.push(`${label}: "${name}" is missing or smaller than 44 px in the top bar`);
    }
    await rows.nth(1).click();
    await page.waitForTimeout(300);
    if ((await checked()) !== 2) problems.push(`${label}: a click on a second redirect does not add it while selecting`);
    if (await page.locator('dialog[open]').count()) problems.push(`${label}: a click while selecting opened the redirect's sheet`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    if (await checked()) problems.push(`${label}: Escape does not end selecting`);
    await page.close();
  }
}

async function checkFilesPane(width) {
  const phone = width < 600;
  const single = width < 840;
  const label = `${width}px file details`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#files'));
  const some = await page
    .waitForSelector('main [data-media-tile]', { timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  if (!some) return void (await page.close());
  await page.waitForTimeout(600);
  const before = await panesOf(page);
  if (single !== !before.pane) problems.push(`${label}: before a file is chosen, ${before.pane ? 2 : 1} panes show`);
  if (!single && !/Choose a file/.test(before.text)) problems.push(`${label}: the empty details side says "${before.text}"`);
  await page.locator('main [data-media-tile]').first().click();
  await page.waitForTimeout(900);
  const got = await page.evaluate(() => ({
    hash: location.hash,
    dialogs: document.querySelectorAll('dialog[open]').length,
    tiles: [...document.querySelectorAll('main [data-media-tile]')].filter((t) => t.getBoundingClientRect().width > 0).length,
  }));
  const both = await panesOf(page);
  if (single) {
    if (!got.hash.startsWith('#files/') || both.pane)
      problems.push(`${label}: in a single pane the details are not a subpage of Files (${JSON.stringify({ ...got, pane: both.pane })})`);
    const ring = await page.evaluate(() => {
      const details = document.querySelector('.mo-editor-split > section');
      details.focus({ focusVisible: true, preventScroll: true });
      return getComputedStyle(details).outlineStyle;
    });
    if (ring !== 'none') problems.push(`${label}: the whole details page has a focus ring (${ring})`);
  } else {
    if (got.hash !== '#files') problems.push(`${label}: the address changed to ${got.hash} (the details are beside the grid)`);
    if (!both.pane) problems.push(`${label}: the file's details are not beside the grid`);
    if (got.dialogs) problems.push(`${label}: a dialog is open over Files`);
    if (!got.tiles) problems.push(`${label}: the grid is not in view beside the details`);
    equalPanes(both, label);
    if (both.marked !== 1) problems.push(`${label}: ${both.marked} tiles are marked as the chosen file`);
    const overlap = await page.evaluate(() => {
      const fab = document.querySelector('.mo-editor-fab');
      const pane = document.querySelector('.mo-editor-split > section');
      if (!fab || !pane) return 'missing';
      const f = fab.getBoundingClientRect();
      const r = pane.getBoundingClientRect();
      const hit = f.left < r.right && f.right > r.left && f.top < r.bottom && f.bottom > r.top;
      return hit ? `button ${Math.round(f.left)}-${Math.round(f.right)}, details ${Math.round(r.left)}-${Math.round(r.right)}` : '';
    });
    if (overlap === 'missing') problems.push(`${label}: no create button or no details to compare`);
    else if (overlap) problems.push(`${label}: the create button is on the details (${overlap})`);
    const loose = await page.evaluate(() => {
      const pane = document.querySelector('.mo-editor-split > section');
      const close = pane.querySelector('button');
      const title = pane.querySelector('h2');
      const name = title.textContent;
      pane.style.maxBlockSize = '300px';
      const top = close.getBoundingClientRect().top;
      for (const e of [pane, ...pane.children]) e.scrollTop = e.scrollHeight;
      const moved = close.getBoundingClientRect().top !== top;
      title.textContent = 'IMG_20260114_123456789_HDR_PORTRAIT_COVER_123456789.webp';
      const wide = title.scrollWidth > title.clientWidth || pane.scrollWidth > pane.clientWidth;
      title.textContent = name;
      pane.style.maxBlockSize = '';
      for (const e of [pane, ...pane.children]) e.scrollTop = 0;
      const label = getComputedStyle(pane.querySelector('.mo-text-field__label')).backgroundColor;
      const patched = label !== getComputedStyle(pane).backgroundColor && label;
      return [
        moved && 'the title scrolls away',
        wide && 'a long name runs out of the title',
        patched && `a field’s label stands on ${patched}`,
      ];
    });
    for (const problem of loose.filter(Boolean)) problems.push(`${label}: ${problem} in the details`);
    await menuOverPanes(page, label);
    const alt = page.getByRole('textbox', { name: /^Alt text/ });
    await alt.pressSequentially('typed ');
    await page.setViewportSize({ width: 700, height: 900 });
    await page
      .waitForFunction(() => location.hash.startsWith('#files/'), null, { timeout: 5000 })
      .catch(() => problems.push(`${label}: a narrower window does not keep the chosen file's details`));
    if (!/typed /.test(await alt.inputValue()) || !(await alt.evaluate((e) => e === document.activeElement)))
      problems.push(`${label}: a narrower window drops the alt text being typed`);
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    if (!/typed /.test(await alt.inputValue())) problems.push(`${label}: a wider window drops the alt text being typed`);
    if ((await panesOf(page)).marked !== 1) problems.push(`${label}: a wider window again does not show both the list and the chosen file`);
    await page.locator('.mo-editor-split > section').getByRole('button', { name: 'Close' }).click();
    await page.waitForTimeout(300);
    const closed = await panesOf(page);
    if (!closed.pane || closed.marked || !/Choose a file/.test(closed.text))
      problems.push(`${label}: closing the details does not leave an empty side (${JSON.stringify(closed)})`);
    await page.setViewportSize({ width: 700, height: 900 });
    await page.waitForTimeout(500);
    const address = await page.evaluate(() => location.hash);
    if (address !== '#files') problems.push(`${label}: a narrower window after the details closed has the address ${address}`);
  }
  await page.close();
}

async function checkMessageOverToolbar() {
  const page = await browser.newPage({ viewport: { width: 375, height: 800 }, locale: 'en-US' });
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#assistants'));
  await page.locator('[data-fab]').waitFor({ state: 'detached' });
  const at = await page.evaluate(async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<div class="mo-toolbar mo-is-docked mo-is-standard" data-page-toolbar></div><div class="mo-snackbar__stack"><div class="mo-snackbar">Saved</div></div>',
    );
    await Promise.all(
      [...document.querySelectorAll('.mo-snackbar')]
        .at(-1)
        .getAnimations()
        .map((animation) => animation.finished),
    );
    const box = (selector) => [...document.querySelectorAll(selector)].at(-1).getBoundingClientRect();
    return { message: box('.mo-snackbar').bottom, toolbar: box('[data-page-toolbar]').top };
  });
  if (!(at.message <= at.toolbar)) problems.push(`message over the page's toolbar: it covers the toolbar (${JSON.stringify(at)})`);
  await page.close();
}

async function checkUsedOn(width) {
  const label = `${width}px used on`;
  const post = 'src/content/blog/switch-themes-without-losing-anything.md';
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const below = '---\ntitle: "Below the carousel"\n---\n\nText.\n';
  await openEditor(page, site, {
    'src/content/pages/blocks-carousel/below.md': below,
    'src/drafts/pages/blocks-carousel/below.md': below,
  });
  await page.evaluate(() => (location.hash = '#files/images/uploads/2026/10/saturn.webp'));
  const row = page.locator(`a.mo-list__item-container[href="#${post}"]`);
  await row.waitFor({ timeout: 8000 }).catch(() => problems.push(`${label}: the file does not list the post that uses it`));
  const got = await row.evaluate((link) => {
    const section = link.closest('.mo-stack');
    return {
      types: [...section.querySelectorAll('ul')].map((list) => [
        list.previousElementSibling?.textContent,
        [...list.querySelectorAll('.mo-list__item-headline')].map((e) => e.textContent),
      ]),
      whole: [...section.querySelectorAll('a.mo-list__item-container')].every(
        (a) =>
          a.querySelector('.mo-list__item-leading') &&
          a.querySelector('.mo-list__item-supporting') &&
          a.querySelector('.mo-list__item-trailing'),
      ),
      statuses: [...section.querySelectorAll('.mo-list__item-supporting')].map((e) => e.textContent),
      arrows: [...section.querySelectorAll('a.mo-list__item-container')].map((a) => {
        const middle = (e) => e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2;
        return middle(a.querySelector('.mo-list__item-trailing svg')) - middle(a);
      }),
      last: !section.nextElementSibling && !section.querySelector('input, textarea'),
      edges: [...new Set([...section.querySelectorAll('h2, ul')].map((e) => Math.round(e.getBoundingClientRect().left)))],
    };
  });
  const expected = [
    ['Blog posts', ['Switch themes without losing anything']],
    ['Pages', ['Carousel', 'Saturn']],
  ];
  if (JSON.stringify(got.types) !== JSON.stringify(expected))
    problems.push(`${label}: the uses are listed as ${JSON.stringify(got.types)}`);
  if (!got.whole) problems.push(`${label}: a row has no picture, no status or no arrow`);
  if (got.statuses.some((status) => status !== 'Published')) problems.push(`${label}: the statuses are ${got.statuses.join(', ')}`);
  if (got.arrows.some((off) => Math.abs(off) > 1)) problems.push(`${label}: the arrows are ${got.arrows.join(', ')} px from the middle`);
  if (!got.last) problems.push(`${label}: the list is not the last thing on the file`);
  if (got.edges.length !== 1) problems.push(`${label}: the headings and the lists start at ${got.edges.join(', ')} px`);
  await row.click();
  await page
    .waitForFunction((path) => location.hash === `#${path}`, post, { timeout: 5000 })
    .catch(() => problems.push(`${label}: a click on a row does not open it`));
  await page.close();
}

async function checkLibraryAlt() {
  const label = 'standard alt text';
  const standard = 'The Andromeda galaxy among thousands of stars';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const picker = page.locator('dialog[open][aria-label="Select an image"]');
  const choose = async (button) => {
    await button.click();
    await picker.getByRole('button', { name: /andromeda\.webp/ }).click();
    await picker.waitFor({ state: 'detached' });
  };
  const copied = async (place, field) => {
    await field.waitFor();
    const text = await field.inputValue();
    if (text !== standard) problems.push(`${label}: an image chosen for ${place} gets the alt text "${text}"`);
  };
  await page.evaluate(() => (location.hash = '#new/testimonials'));
  const form = page.locator('main');
  await choose(form.getByRole('button', { name: /image/i }).first());
  await copied('a testimonial', form.getByLabel('Alt text'));
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.locator('dialog[open]').getByRole('button', { name: 'Discard', exact: true }).click();
  const text = page.locator('main .ProseMirror').first();
  await text.click();
  await page.keyboard.type('# Space');
  await page.keyboard.press('Enter');
  await page.keyboard.type('## Stars');
  await page.getByRole('button', { name: 'More', exact: true }).first().click();
  await page.getByText('Section settings', { exact: true }).first().click();
  const section = page.locator('.mo-editor-side-sheet:not([hidden])');
  await choose(section.getByRole('button', { name: /image/i }).first());
  await copied('a section', section.getByLabel('Alt text'));
  await page.close();
}

async function checkUpload() {
  const label = 'upload in a post';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const answer = (r, status, body) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route(`${site}/api/content/head`, (r) => answer(r, 200, { token: '', uploads: true }));
  const src = '/media/2026/12/saturn-k3p9x.webp';
  const files = [
    { path: `public${src}`, oid: 'a'.repeat(40), text: '' },
    { path: 'src/data/files/k3p9x.json', oid: 'b'.repeat(40), text: JSON.stringify({ src, categories: [], removed: [] }) },
  ];
  let full = true;
  let sent;
  let held;
  await page.route(`${site}/api/content/upload`, async (r) => {
    if (full) return answer(r, 502, { error: 'The storage is full' });
    await held;
    sent = r.request().postDataBuffer().toString('latin1');
    return answer(r, 200, { files });
  });
  await page.evaluate(() => (location.hash = '#list/blog'));
  await page.reload();
  await page.locator('main a.mo-list__item-container').first().click();
  const text = page.locator('main .ProseMirror').first();
  await text.locator('p').first().click();
  const before = await text.innerText();
  await page.locator('main button[aria-label="Image"]').first().click();
  const image = { name: 'saturn.png', mimeType: 'image/png', buffer: await page.screenshot() };
  const pick = async (button = 'Upload a new image') => {
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: button }).first().click();
    await (await chooser).setFiles(image);
  };
  await pick();
  await page.getByText('Couldn’t upload: The storage is full').first().waitFor();
  if ((await text.innerText()) !== before) problems.push(`${label}: a failed upload changed the text`);
  for (const width of [390, 700, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await page.locator('dialog[open][aria-label="Select an image"]').boundingBox();
    const fits =
      box &&
      (width < 600
        ? box.x === 0 && box.y === 0 && box.width === width && box.height === 900
        : box.width <= 560 && Math.abs(2 * box.x + box.width - width) <= 1 && Math.abs(2 * box.y + box.height - 900) <= 1);
    if (!fits)
      problems.push(
        `${label}: at ${width}px the image picker is ${JSON.stringify(box)}, not ${width < 600 ? 'full screen' : 'a dialog in the middle'}`,
      );
  }
  await page.mouse.click(5, 450);
  await page.waitForTimeout(400);
  if (!(await page.locator('dialog[open][aria-label="Select an image"]').count()))
    problems.push(`${label}: a click outside the image picker closed it`);
  full = false;
  await pick();
  await text.locator('img[src^="blob:"]').first().waitFor();
  const parts = (name) => sent.split(`name="${name}"`).length - 1;
  if (parts('file') !== 1 || !parts('sizes')) problems.push(`${label}: sent ${parts('file')} files and ${parts('sizes')} smaller sizes`);

  await page.evaluate(() => {
    const { toBlob } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) {
      toBlob.call(this, done, type === 'image/webp' ? 'image/png' : type, quality);
    };
  });
  const openPicker = () => page.locator('main button[aria-label="Image"]').first().click();
  await openPicker();
  await pick();
  await text.locator('img[src^="blob:"]').nth(1).waitFor();
  const jpegs = sent.split('Content-Type: image/jpeg').length - 1;
  if (!parts('sizes') || jpegs !== 1 + parts('sizes'))
    problems.push(`${label}: a browser without WebP sent ${jpegs} JPEG images and ${parts('sizes')} smaller sizes`);

  let release;
  held = new Promise((resolve) => (release = resolve));
  const picker = page.locator('dialog[open][aria-label="Select an image"]');
  const images = await text.locator('img').count();
  await openPicker();
  await pick();
  await page.keyboard.press('Escape');
  await picker.waitFor({ state: 'detached' });
  await openPicker();
  const uploaded = page.waitForResponse(`${site}/api/content/upload`);
  release();
  await (await uploaded).finished();
  await page.waitForTimeout(500);
  if (!(await picker.count()) || (await text.locator('img').count()) !== images)
    problems.push(`${label}: an upload whose picker was closed answered the next one`);
  await page.keyboard.press('Escape');

  await page.evaluate(() => (location.hash = '#files'));
  await page.locator('dialog[open]').getByRole('button', { name: 'Discard', exact: true }).click();
  await page.waitForURL(/#files$/);
  await page.reload();
  await pick('Add a file');
  await page.locator('main img[src^="blob:"]').first().waitFor();
  sent = undefined;
  await page.evaluate(() => (location.hash = '#new/testimonials'));
  await page.locator('main').getByRole('button', { name: /image/i }).first().click();
  await (has('src/data/files') ? picker.locator('img[src]') : picker.getByRole('button', { name: 'Upload a new image' })).first().waitFor();
  const own = await picker.locator('img[src^="blob:"]').count();
  await pick();
  await page.locator('main img[src^="blob:"]').first().waitFor();
  if (sent || own) problems.push('upload in a testimonial: its image is not kept in git');
  await page.close();
}

async function checkBrandImages() {
  const label = 'logo and favicon';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const answer = (r, body) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route(`${site}/api/content/head`, (r) => answer(r, { token: '', uploads: true }));
  const sent = [];
  await page.route(`${site}/api/content/upload`, (r) => {
    sent.push(r.request().postDataBuffer().toString('latin1'));
    return answer(r, { files: [{ path: 'public/media/2026/12/brand-k3p9x.webp', oid: 'a'.repeat(40), text: '' }] });
  });
  await page.evaluate(() => (location.hash = '#company/logo'));
  await page.reload();
  const picker = page.locator('dialog[open][aria-label="Select an image"]');
  const logo = page.locator('[data-logo-preview] img');
  const change = async (button) => {
    await page.getByRole('button', { name: button }).click();
    await picker.locator('[data-media-tile]').first().waitFor();
  };
  const upload = async (file) => {
    const chooser = page.waitForEvent('filechooser');
    await picker.getByRole('button', { name: 'Upload a new image' }).click();
    await (await chooser).setFiles(file);
    await picker.waitFor({ state: 'detached' });
  };
  const logoText = () => logo.evaluate((img) => fetch(img.src).then((r) => r.text()));
  const changed = (was) => page.waitForFunction((src) => document.querySelector('[data-logo-preview] img').src !== src, was);
  const source = () => logo.evaluate((img) => img.src);

  let was = await source();
  await change('Change logo');
  let arrive;
  const arrived = new Promise((resolve) => (arrive = resolve));
  await page.route(/\/images\/uploads\//, (r) => arrived.then(() => r.continue()));
  await picker.locator('[data-media-tile]').first().click();
  await picker.waitFor({ state: 'detached' });
  for (const name of ['Change logo', 'Change favicon'])
    if (await page.getByRole('button', { name }).isEnabled())
      problems.push(`${label}: "${name}" can be pressed while the chosen image is on its way`);
  arrive();
  await changed(was);
  await page.unroute(/\/images\/uploads\//);

  was = await source();
  await change('Change logo');
  const photo = async (format) => {
    const bytes = await sharp({ create: { width: 20, height: 10, channels: 4, background: '#0c08' } })
      .withExif({ IFD0: { Artist: 'SECRETMARK' }, IFD3: { GPSLatitude: '55/1 40/1 0/1' } })
      .toFormat(format)
      .toBuffer();
    if (!bytes.includes('SECRETMARK')) problems.push(`${label}: the ${format} test photo has no personal information`);
    return `<image width="10" href="DATA:image/jpeg;base64,${bytes.toString('base64')}"/>`;
  };
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><script>alert(1)</script><path fill="#c00" d="M0 0h10v10z"/>' +
    `${await photo('jpeg')}${await photo('png')}${await photo('webp')}</svg>`;
  await upload({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svg) });
  await changed(was);
  const text = await logoText();
  if (!text.includes('<path') || text.includes('script')) problems.push(`${label}: an uploaded SVG became "${text.slice(0, 200)}"`);
  const inside = [...text.matchAll(/href="data:image\/(\w+);base64,([^"]+)"/g)].map(([, type, data]) => [
    type,
    Buffer.from(data, 'base64'),
  ]);
  if (inside.map(([type]) => type).join() !== 'jpeg,png,webp')
    problems.push(`${label}: the photos in an SVG became ${inside.map(([type]) => type)}`);
  for (const [type, bytes] of inside) {
    const { width, height, hasAlpha } = await sharp(bytes).metadata();
    if (width !== 20 || height !== 10 || hasAlpha !== (type !== 'jpeg')) problems.push(`${label}: the ${type} in an SVG looks different`);
    if (bytes.includes('SECRETMARK')) problems.push(`${label}: the ${type} in an SVG kept personal information`);
  }
  if (sent.length) problems.push(`${label}: an SVG was sent to the files`);

  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 40;
    const context = canvas.getContext('2d');
    context.fillStyle = '#c00';
    context.fillRect(10, 10, 20, 20);
    const { toBlob } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) {
      toBlob.call(this, done, type === 'image/webp' ? 'image/png' : type, quality);
    };
    return canvas.toDataURL().split(',')[1];
  });
  was = await source();
  await change('Change logo');
  await upload({ name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await changed(was);
  if (sent.length !== 1) problems.push(`${label}: an uploaded PNG was sent to the files ${sent.length} times, not once`);
  const cornerOf = (image) =>
    image.evaluate(async (img) => {
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 40;
      const context = canvas.getContext('2d');
      context.drawImage(img, 0, 0, 40, 40);
      return context.getImageData(1, 1, 1, 1).data[3];
    });
  if (await cornerOf(logo)) problems.push(`${label}: a transparent logo from a browser without WebP got a background`);

  const icon = page.locator('main .mo-list__item-leading-image img');
  const before = await icon.getAttribute('src');
  await change('Change favicon');
  await picker.locator('[data-media-tile]').first().click();
  await page
    .waitForFunction((src) => document.querySelector('main .mo-list__item-leading-image img')?.getAttribute('src') !== src, before)
    .catch(() => problems.push(`${label}: the favicon didn't change`));
  if ((await cornerOf(icon)) !== 255) problems.push(`${label}: the favicon has no background`);
  await page.close();
}

export function register(unit) {
  for (const width of [375, 768, 840, 1280]) unit(`checkFilesPane ${width}`, () => checkFilesPane(width));
  unit('checkFilesSelection', () => checkFilesSelection());
  unit('checkFilesDialog', () => checkFilesDialog());
  for (const width of [375, 1280]) unit(`checkUsedOn ${width}`, () => checkUsedOn(width));
  unit('checkRedirectsSelection', () => checkRedirectsSelection());
  unit('checkUpload', () => checkUpload());
  unit('checkBrandImages', () => checkBrandImages());
  unit('checkUnlistedPost', () => checkUnlistedPost());
  unit('checkMessageOverToolbar', () => checkMessageOverToolbar());
  unit('checkLibraryAlt', () => checkLibraryAlt());
}
