import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { clickPreview, openEditor, serveBuilt } from '../../built-site.mjs';
import { CORE_PAGE_ID, coreTestSite } from '../../core-blocks-page.mjs';
import { buildTestSite } from '../../test-site.mjs';
import { BUILT_PAGE, ROOT, problems, site } from './context.mjs';

export async function pickChoice(page, current, next, listed) {
  const selects = page.locator('dialog[open] select.mo-select__select, .mo-editor-side-sheet:not([hidden]) select.mo-select__select');
  for (let i = 0, n = await selects.count(); i < n; i++) {
    const one = selects.nth(i);
    if ((await one.evaluate((e) => e.selectedOptions[0]?.textContent.trim())) !== current) continue;
    if (listed) listed.push(...(await one.locator('option').allTextContents()));
    await one.selectOption({ label: next });
    return;
  }
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: new RegExp(`^${current}$`) })
    .first()
    .click();
  await page.waitForTimeout(300);
  if (listed)
    listed.push(
      ...(await page.evaluate(() =>
        [...document.querySelectorAll('dialog[open]:last-of-type button, .mo-menu[popover="manual"] button, [role="listbox"] *')].map((o) =>
          o.textContent.trim(),
        ),
      )),
    );
  await page
    .locator('dialog[open] *, .mo-menu[popover="manual"] *, [role="listbox"] *', { hasText: new RegExp(`^${next}$`) })
    .last()
    .click();
}

export const rowButton = (page, name) =>
  page.locator(`.mo-site-block-row:not(.mo-site-block-row-hover) [data-row][aria-label="${name}"]:visible`);

const BLOCK_TOOLS = ['Move up', 'Move down', 'Hide', 'Show', 'Block settings', 'Duplicate', 'Delete'];

export async function toBlock(page) {
  const up = rowButton(page, 'Select block');
  if (!(await up.count())) return;
  await up.first().click();
  await page.waitForTimeout(250);
}

export async function toItem(page) {
  const field = page.locator('.mo-editor-inline-list-row [data-field], .mo-editor-inline-table-cell-active textarea').first();
  const box = await field.boundingBox();
  await field.click({ position: { x: Math.min(8, box.width / 2), y: box.height - 4 } });
  await page.mouse.move(0, 0);
  await page.waitForTimeout(250);
}

async function inBlockRow(page, name, blockLevel = BLOCK_TOOLS.includes(name)) {
  const inRow = rowButton(page, name);
  if (await inRow.count()) return inRow;
  if (blockLevel) await toBlock(page);
  else if (
    !(await page.locator(`.mo-editor-tools button[aria-label="${name}"]:visible`).count()) &&
    (await page.locator('.mo-site-block-row:not(.mo-site-block-row-hover):not(.mo-site-block-row-item)').count()) &&
    (await page.locator('.mo-editor-inline-list-row [data-field], .mo-editor-inline-table-cell-active textarea').count())
  )
    await toItem(page);
  return inRow;
}

export async function leaveBlock(page, how = 'click', selector = '.ProseMirror > p') {
  const text = page.locator(selector).first();
  const box = await text.boundingBox();
  const right = { x: box.width - 4, y: box.height / 2 };
  const covered = await page.evaluate(
    ([x, y]) => !!document.elementFromPoint(x, y)?.closest('.mo-site-block-row'),
    [box.x + right.x, box.y + right.y],
  );
  await text[how]({ position: covered ? { x: 4, y: right.y } : right });
}

export async function pressTool(page, name, how = 'click') {
  const inRow = await inBlockRow(page, name, BLOCK_TOOLS.includes(name));
  if (await inRow.count()) return void (await inRow.first()[how]());
  const direct = page.locator(`.mo-editor-tools button[aria-label="${name}"]:visible`);
  if (await direct.count()) return void (await direct.first()[how]());
  const settings = name === 'Edit' ? rowButton(page, 'Block settings') : null;
  if (settings && (await settings.count())) return void (await settings.first()[how]());
  await pressMore(page, name, how, 'first');
}

export async function pressMore(page, name, how = 'click', which = 'last') {
  const inRow = await inBlockRow(page, name, BLOCK_TOOLS.includes(name) || (name === 'Edit' && which === 'last'));
  if (await inRow.count()) return void (await inRow.first()[how]());
  const settings = name === 'Edit' && which === 'last' ? rowButton(page, 'Block settings') : null;
  if (settings && (await settings.count())) return void (await settings.first()[how]());
  await page.locator('.mo-editor-tools [aria-label="More"]:visible').first()[how]();
  const row = page.locator('[role=menu][aria-label="More"] [role^=menuitem]').filter({ hasText: new RegExp(`^${name}$`) });
  await row[which]()[how]();
}

export const cancelOf = (scope) => scope.getByRole('button', { name: /^(Cancel|Back to .+)$/ }).first();

export async function saveOrClose(page, which = 'first') {
  const save = page
    .getByRole('button', { name: 'Save', exact: true })
    .locator('visible=true')
    .and(page.locator(':not(.mo-editor-save-bar *, .mo-editor-screen-bar-actions *)'));
  if (await save.count()) return void (await save[which]().click());
  await page.locator('.mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]').last().click();
}

export async function pressInsert(page, how = 'click') {
  await page.locator('.mo-editor-tools button[aria-label="Insert block"]:visible').first()[how]();
}

export async function openStyleMenu(page) {
  const direct = page.locator('.mo-editor-tools [aria-label^="Text style"]:visible');
  if (await direct.count()) return void (await direct.first().click());
  await page.locator('.mo-editor-tools [aria-label="More"]:visible').first().click();
  await page
    .locator('[role=menu][aria-label="More"] [role^=menuitem]')
    .filter({ hasText: /^Text style/ })
    .first()
    .click();
}

export async function barSmallTargets(page, phone) {
  const need = 47.4;
  return page.evaluate((min) => {
    const target = (b) => {
      const a = getComputedStyle(b, '::after');
      const own = b.getBoundingClientRect();
      return { w: Math.max(own.width, parseFloat(a.width) || 0), h: Math.max(own.height, parseFloat(a.height) || 0) };
    };
    return [...document.querySelectorAll('.mo-editor-tools button:not([hidden])')]
      .map((b) => ({ label: b.getAttribute('aria-label'), ...target(b) }))
      .filter((t) => t.w < min || t.h < min)
      .map((t) => `${t.label} ${t.w}x${t.h}`);
  }, need);
}

export function barOrMore(page, name) {
  const bar = page.locator('.mo-editor-tools, .mo-site-block-row-item:not(.mo-site-block-row-hover)').getByRole('button', { name });
  const more = page.locator('.mo-editor-tools [aria-label="More"]:visible');
  const item = page.locator('[role=menu][aria-label="More"]').getByRole('menuitem', { name });
  const close = async () => {
    if (await item.count()) {
      await more.first().click();
      await page.waitForTimeout(150);
    }
  };
  const target = async () => {
    if (await bar.count()) return { el: bar.first(), menu: false };
    if (!(await more.count())) return null;
    if (!(await item.count())) {
      await more.first().click();
      await menusSettled(page);
    }
    return (await item.count()) ? { el: item.first(), menu: true } : null;
  };
  return {
    async count() {
      const t = await target();
      if (t?.menu) await close();
      return t ? 1 : 0;
    },
    first: () => ({
      isDisabled: async () => {
        const t = await target();
        if (!t) return true;
        const off = (await t.el.isDisabled()) || (await t.el.getAttribute('aria-disabled')) === 'true';
        if (t.menu) await close();
        return off;
      },
      getAttribute: async (attribute) => {
        const t = await target();
        const value = t ? await t.el.getAttribute(attribute) : null;
        if (t?.menu) await close();
        return value;
      },
      click: async () => (await target()).el.click(),
    }),
  };
}

export async function barTools(page) {
  const bar = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        '.mo-editor-tools button:not([hidden]), .mo-site-block-row-item:not(.mo-site-block-row-hover) button:not([data-row="select-block"])',
      ),
    ].map((b) => {
      const r = b.getBoundingClientRect();
      return {
        label: b.getAttribute('aria-label'),
        floating: !!b.closest('.mo-site-block-row'),
        title: b.title,
        svg: !!b.querySelector('svg path'),
        icon: [...b.querySelectorAll('svg path')].map((p) => p.getAttribute('d')).join('|'),
        pressed: b.getAttribute('aria-pressed'),
        width: r.width,
        height: r.height,
        text: b.textContent.trim(),
        chevron: !!b.querySelector('svg[width="12"]'),
      };
    }),
  );
  let more = [];
  const button = page.locator('.mo-editor-tools [aria-label="More"]:visible');
  if (await button.count()) {
    await button.first().click();
    await menusSettled(page);
    more = await page.evaluate(() =>
      [...document.querySelectorAll('[role=menu][aria-label="More"]:popover-open [role^=menuitem]')]
        .filter((x) => x.getClientRects().length)
        .map((x) => ({
          label: x.textContent.trim(),
          pressed: x.getAttribute('aria-checked'),
          height: x.getBoundingClientRect().height,
        })),
    );
    const menu = page.locator('[role=menu][aria-label="More"]');
    await button.first().click();
    await menusSettled(page);
    if (await menu.isVisible().catch(() => false)) await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden', timeout: 5000 });
    await menusSettled(page);
  }
  return { bar, more, names: [...bar.map((b) => b.label), ...more.map((m) => m.label)] };
}

export function menusSettled(page) {
  return page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.target?.closest('[role=menu]'))
        .filter((a) => !(typeof ScrollTimeline === 'function' && a.timeline instanceof ScrollTimeline))
        .map((a) => a.finished.catch(() => {})),
    ),
  );
}

export async function hintContrasts(page, selector, pseudo) {
  await page.waitForSelector(selector, { state: 'attached', timeout: 5000 });
  return page.evaluate(
    ([selector, pseudo]) => {
      const el = document.querySelector(selector);
      const pixel = (css, over) => {
        const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        c.fillStyle = over;
        c.fillRect(0, 0, 1, 1);
        c.fillStyle = css;
        c.fillRect(0, 0, 1, 1);
        return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)];
      };
      const lum = (rgb) => {
        const [R, G, B] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * R + 0.7152 * G + 0.0722 * B;
      };
      const out = {};
      for (const color of ['surface', 'primary', 'secondary', 'tertiary']) {
        el.setAttribute('data-section-color', color);
        el.setAttribute('data-section-box', 'only');
        const [style, hint] = [getComputedStyle(el), getComputedStyle(el, pseudo)];
        const solid =
          style.backgroundColor === 'rgba(0, 0, 0, 0)' ? getComputedStyle(document.body).backgroundColor : style.backgroundColor;
        const back = pixel(solid, '#fff');
        const front = pixel(hint.color, `rgb(${back})`);
        out[color] = (Math.max(lum(front), lum(back)) + 0.05) / (Math.min(lum(front), lum(back)) + 0.05);
      }
      el.removeAttribute('data-section-color');
      el.removeAttribute('data-section-box');
      return out;
    },
    [selector, pseudo],
  );
}

export async function newLineUnder(page, text) {
  const line = page.locator('.ProseMirror p', { hasText: text }).first();
  const underNow = () =>
    page.waitForFunction(
      (t) => {
        const p = [...document.querySelectorAll('.ProseMirror > p')].find((e) => e.textContent.includes(t));
        const next = p?.nextElementSibling;
        const at = getSelection()?.anchorNode;
        return !!next && next.tagName === 'P' && next.textContent === '' && !!at && next.contains(at);
      },
      text,
      { timeout: 3000 },
    );
  await page.evaluate(() => {
    if (window.__newLineLog) return;
    const log = (window.__newLineLog = { start: performance.now(), entries: [] });
    const name = (node) => {
      const el = node && (node.nodeType === 1 ? node : node.parentElement);
      return el
        ? `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.split(' ')[0]}` : ''}`
        : 'none';
    };
    const where = () => {
      const at = getSelection()?.anchorNode;
      if (!at) return 'none';
      const top = (at.nodeType === 1 ? at : at.parentElement)?.closest('.ProseMirror > *');
      return top ? `child ${[...document.querySelector('.ProseMirror').children].indexOf(top)}` : name(at);
    };
    const add = (what) =>
      log.entries.length < 80 && log.entries.push(`${Math.round(performance.now() - log.start)}ms ${what} sel=${where()}`);
    for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'focusin', 'selectionchange', 'keydown', 'beforeinput'])
      document.addEventListener(
        type,
        (e) => add(`${type}${e.key ? ` ${e.key}` : ''}${e.inputType ? ` ${e.inputType}` : ''} on ${name(e.target)}`),
        true,
      );
    const text = document.querySelector('.ProseMirror');
    if (text)
      new MutationObserver((records) =>
        add(`text changed x${records.length} first ${records[0].type} on ${name(records[0].target)}`),
      ).observe(text, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['class', 'data-row', 'data-section-focus', 'data-section-bottom', 'data-section-focus-below'],
      });
  });
  for (let tries = 0; ; tries++) {
    await page.evaluate(() => {
      if (window.__newLineLog) {
        window.__newLineLog.start = performance.now();
        window.__newLineLog.entries = [];
      }
    });
    const box = await line.boundingBox();
    await line.click({ position: { x: box.width - 4, y: box.height / 2 } });
    await page.waitForFunction(
      (t) => {
        const at = getSelection()?.anchorNode;
        const p = at && (at.nodeType === 1 ? at : at.parentElement)?.closest('.ProseMirror > p');
        return !!p && p.textContent.includes(t) && document.activeElement?.classList.contains('ProseMirror');
      },
      text,
      { timeout: 5000 },
    );
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    try {
      return await underNow();
    } catch (e) {
      if (tries < 2) continue;
      const state = await page
        .evaluate(() => {
          const root = document.querySelector('.ProseMirror');
          const top = (node) => (node && (node.nodeType === 1 ? node : node.parentElement))?.closest('.ProseMirror > *') ?? null;
          const children = [...(root?.children ?? [])];
          const at = getSelection()?.anchorNode;
          const inside = top(at);
          const active = document.activeElement;
          const view = window.visualViewport;
          return {
            children: children.map((el) => `${el.tagName.toLowerCase()}:${(el.textContent ?? '').slice(0, 20)}`),
            selection: !at ? 'none' : inside ? `child ${children.indexOf(inside)} (${inside.tagName.toLowerCase()})` : 'outside the text',
            activeElement: active ? `${active.tagName.toLowerCase()}.${String(active.className).split(' ')[0]}` : 'none',
            visualViewport: view ? { scale: view.scale, offsetTop: view.offsetTop, height: Math.round(view.height) } : null,
            zoomed: document.documentElement.getAttribute('data-zoomed'),
          };
        })
        .catch((error) => ({ unreadable: String(error.message).split('\n')[0] }));
      const timeline = await page.evaluate(() => window.__newLineLog?.entries ?? []).catch(() => []);
      const message = `new line under "${text}": no empty line with the cursor under it after 3 tries (${JSON.stringify(state)}); the last try, from its click: ${JSON.stringify(timeline)}`;
      console.error(message);
      problems.push(message);
      return;
    }
  }
}

export async function insertBlock(page, hint, count, at) {
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: hint }).first().click();
  await page
    .waitForFunction(
      ([n, i]) => {
        const blocks = [...document.querySelectorAll('.ProseMirror .mo-site-block')];
        const open = blocks.filter((b) => b.classList.contains('mo-site-block-has-row'));
        return (
          blocks.length === n &&
          open.length === 1 &&
          open[0] === blocks[i] &&
          !!open[0].querySelector('.mo-editor-inline-list-row-active') &&
          !document.querySelector('.ProseMirror .mo-site-block-row-moving')
        );
      },
      [count, at],
      { timeout: 10000 },
    )
    .catch(async (e) => {
      const found = await page
        .evaluate(() => ({
          dialogOpen: !!document.querySelector('dialog[open]'),
          blocks: [...document.querySelectorAll('.ProseMirror .mo-site-block')].map((b) => ({
            row: b.classList.contains('mo-site-block-has-row'),
            active: !!b.querySelector('.mo-editor-inline-list-row-active'),
          })),
          moving: !!document.querySelector('.ProseMirror .mo-site-block-row-moving'),
          focus: document.activeElement ? `${document.activeElement.tagName}.${document.activeElement.className}` : null,
        }))
        .catch(() => null);
      throw new Error(`insertBlock(${hint}, ${count}, ${at}) found ${JSON.stringify(found)}\n${e.message}`, { cause: e });
    });
}

export async function checkSavedLabel(page, width) {
  const label = `${width}px label on any line (saved page)`;
  const labelNow = () =>
    page.evaluate(() => {
      const el = document.querySelector('.ProseMirror p.mo-typescale-label-medium');
      return el ? { text: el.textContent, size: getComputedStyle(el).fontSize } : null;
    });
  const path = BUILT_PAGE;
  const text =
    '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n\n<p class="mo-typescale-label-medium">Opening hours</p>\n\nMonday to Friday.\n';
  await openEditor(page, site, { [path]: text });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('.ProseMirror p.mo-typescale-label-medium', { timeout: 30_000 });
  const inEditor = await labelNow();
  if (!inEditor || inEditor.size !== '12px')
    problems.push(`${label}: a saved lone label is not a label in the editor (${JSON.stringify(inEditor)})`);
  await clickPreview(page);
  await page.waitForFunction(() => document.querySelector('[data-preview-page] iframe'), null, { timeout: 30_000 });
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.waitForSelector('[data-editor="text"] .mo-typescale-label-medium', { timeout: 30_000 });
  const drawn = await frame.evaluate(() => {
    const el = document.querySelector('[data-editor="text"] .mo-typescale-label-medium');
    const next = el.nextElementSibling;
    return { size: getComputedStyle(el).fontSize, gap: next ? next.getBoundingClientRect().top - el.getBoundingClientRect().bottom : -1 };
  });
  if (drawn.size !== '12px') problems.push(`${label}: a lone label is drawn at ${drawn.size} on the site, not 12px`);
  if (drawn.gap < 0 || drawn.gap > 16) problems.push(`${label}: the text under a lone label is ${drawn.gap}px below it, not close`);
  await page.close();
}

export const inlineBlocks = [
  { name: 'list', hint: 'Show text and images in a list.', add: 'Add list row', rowLink: true },
  { name: 'steps', hint: 'Show the steps in order.', add: 'Add step', noEdit: true },
  { name: 'expand', hint: 'Show list items that expand and collapse.', add: 'Add list row', noRowLink: true, surface: true },
  { name: 'cards', hint: 'Show content and actions in cards.', add: 'Add card', surface: true, start: 3 },
  { name: 'imageandtext', hint: 'Show an image beside its text.', add: 'Add item' },
  { name: 'buttons', hint: 'Prompt actions with buttons.', add: 'Add button', surface: true, field: 'label', noEdit: true },
  {
    name: 'inline-example/tickets',
    hint: 'Rows with a heading and a text, typed where they stand.',
    add: 'Add ticket',
    field: 'item.name',
  },
].filter((b) => b.name !== 'inline-example/tickets' || existsSync(join(ROOT, 'src/apps/inline-example')));

export const liveLists = [{ name: 'posts', hint: 'Help people find a blog post.', items: '.mo-block-posts__in-text li' }];

export const inlineSingles = [{ name: 'video', hint: 'Play a video from YouTube or Vimeo.', field: 'title', text: 'My film', slot: false }];

export async function animationsSettled(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let round = 0; round < 10; round++) {
      const running = document
        .getAnimations()
        .filter(
          (a) =>
            a.effect?.getComputedTiming().iterations !== Infinity &&
            !(typeof ScrollTimeline === 'function' && a.timeline instanceof ScrollTimeline),
        );
      if (!running.length) break;
      await Promise.all(running.map((a) => a.finished.catch(() => {})));
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));
    }
  });
}

export async function onTestPage(page, label) {
  const { site: testSite } = await serveCoreTestSite();
  const response = await page.goto(new URL(`/${CORE_PAGE_ID}/`, testSite).href).catch(() => null);
  if (response && response.status() < 400) return true;
  problems.push(`${label}: the system's test page (/${CORE_PAGE_ID}/) did not open on the temporary copy of the site`);
  return false;
}

export let coreSite = null;
async function serveCoreTestSite() {
  coreSite ??= (async () => {
    const { files, copies } = coreTestSite(ROOT);
    const built = buildTestSite(ROOT, files, copies);
    process.on('exit', built.remove);
    return serveBuilt(built.dist);
  })();
  return coreSite;
}

export const ratioOf = `
    const pixel = (css, over, opacity = 1) => {
      const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      c.fillStyle = over; c.fillRect(0, 0, 1, 1); c.globalAlpha = opacity; c.fillStyle = css; c.fillRect(0, 0, 1, 1);
      return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    };
    const lum = (rgb) => { const [R, G, B] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * R + 0.7152 * G + 0.0722 * B; };
    const ratio = (markCss, sectionEl, opacity = 1, fromEl = sectionEl) => {
      // The background is what is painted behind the part: the backgrounds from the section down to the part's own item, over the page's.
      const stack = [];
      for (let el = fromEl; el; el = el.parentElement) {
        stack.unshift(getComputedStyle(el).backgroundColor);
        if (el === sectionEl) break;
      }
      let back = pixel(getComputedStyle(document.body).backgroundColor, '#fff');
      for (const bg of stack) if (bg !== 'rgba(0, 0, 0, 0)') back = pixel(bg, 'rgb(' + back + ')');
      const front = pixel(markCss, 'rgb(' + back + ')', opacity);
      return (Math.max(lum(front), lum(back)) + 0.05) / (Math.min(lum(front), lum(back)) + 0.05);
    };`;

export async function chooseKind(page, name) {
  const radio = page.getByRole('radio', { name, exact: true }).last();
  if (
    await radio.waitFor({ timeout: 2000 }).then(
      () => true,
      () => false,
    )
  )
    await radio.click();
}

const MIN_LIST = 240;

export function equalPanes(panes, label) {
  if (panes.list < MIN_LIST) problems.push(`${label}: the list is squeezed to ${panes.list} px beside the details`);
  if (Math.abs(panes.list - panes.detail) > 1)
    problems.push(`${label}: the list is ${panes.list} px wide and the details ${panes.detail} px`);
  if (panes.spacer !== 24) problems.push(`${label}: ${panes.spacer} px between the list and the details`);
}

export async function menuOverPanes(page, label) {
  const menu = page.locator('.mo-editor-main-rail-frame button').first();
  if (!(await menu.isVisible())) return;
  const before = (await panesOf(page)).list;
  await menu.click();
  await page.waitForTimeout(500);
  if (!(await page.locator('dialog[open]').count())) problems.push(`${label}: the main menu does not open over the two panes`);
  const after = (await panesOf(page)).list;
  if (after !== before) problems.push(`${label}: the open main menu changes the list from ${before} to ${after} px`);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
}

export const panesOf = (page) =>
  page.evaluate(() => {
    const pane = document.querySelector('.mo-editor-split > :first-child:not([hidden]) + section');
    const list = document.querySelector('.mo-editor-split > :first-child');
    const at = (e) => e?.getBoundingClientRect();
    return {
      pane: !!pane,
      text: pane?.textContent ?? '',
      list: Math.round(at(list)?.width ?? 0),
      detail: Math.round(at(pane)?.width ?? 0),
      spacer: Math.round((at(pane)?.left ?? 0) - (at(list)?.right ?? 0)),
      marked: list?.querySelectorAll('[data-media-tile][aria-pressed=true], li > .mo-list__item-selected[aria-haspopup]').length ?? 0,
    };
  });
