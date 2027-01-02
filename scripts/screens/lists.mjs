import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { rehypeChecklist } from '../../lib/rehype-checklist.mjs';
import { clickPreview, openEditor, virtualFile } from '../built-site.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { BUILT_PAGE, LIST_PAGE, ROOT, block, browser, problems, shots, site } from './support/context.mjs';
import {
  animationsSettled,
  barTools,
  liveLists,
  onTestPage,
  openStyleMenu,
  pressInsert,
  pressMore,
  pressTool,
  ratioOf,
  saveOrClose,
  leaveBlock,
} from './support/shared.mjs';

async function openChoices(page, scope) {
  const field = scope.locator('button.mo-text-field__input, select.mo-select__select').first();
  await field.waitFor({ timeout: 30000 });
  if ((await field.evaluate((e) => e.tagName)) === 'SELECT')
    return {
      texts: () => field.locator('option').allTextContents(),
      has: async (text) => (await field.locator('option').allTextContents()).includes(text),
      pick: (text) => field.selectOption({ label: text }),
      close: async () => {},
    };
  await field.click();
  const item = (text) => page.getByText(text, { exact: true }).locator('visible=true').last();
  return {
    texts: (label) =>
      page.evaluate(
        (name) =>
          [...document.querySelectorAll(`[aria-label="${name}"]`)].flatMap((m) =>
            [...m.querySelectorAll('[role="menuitem"], [role="option"], [role="menuitemradio"], li')].map((o) => o.textContent.trim()),
          ),
        label,
      ),
    has: (text) =>
      item(text)
        .waitFor({ timeout: 5000 })
        .then(
          () => true,
          () => false,
        ),
    pick: (text) => item(text).click(),
    close: () => page.keyboard.press('Escape'),
  };
}

async function checkListMarkers(width) {
  const path = BUILT_PAGE;
  const markers = () =>
    [...document.querySelectorAll('ul.mo-list')].flatMap((ul) =>
      [ul, ...ul.children].flatMap((el) => {
        const s = getComputedStyle(el);
        const m = getComputedStyle(el, '::marker');
        const bad = [];
        if (s.listStyleType !== 'none') bad.push(`list-style-type ${s.listStyleType}`);
        if (el !== ul && s.display === 'list-item' && m.content !== 'normal' && m.content !== 'none' && m.content !== '""')
          bad.push(`marker ${m.content}`);
        if (el === ul && !ul.matches('.mo-search-view__results') && parseFloat(s.paddingInlineStart) !== 0)
          bad.push(`indent ${s.paddingInlineStart}`);
        return bad.map((b) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 2).join('.')}: ${b}`);
      }),
    );
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`List markers: ${e.message}`));
  await openEditor(page, site, { [path]: LIST_PAGE });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('ul.mo-list', { timeout: 30_000 });
  const inEditor = await page.evaluate(markers);
  if (inEditor.length) problems.push(`${width}px editor: a List row has a list marker (${[...new Set(inEditor)].join('; ')})`);
  await clickPreview(page);
  await page.waitForFunction(() => document.querySelector('[data-preview-page] iframe'), null, { timeout: 30_000 });
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.waitForSelector('ul.mo-block-list', { timeout: 30_000 });
  const inPreview = await frame.evaluate(markers);
  if (inPreview.length) problems.push(`${width}px Preview: a List row has a list marker (${[...new Set(inPreview)].join('; ')})`);
  await page.close();
}

async function checkListLeftEdge(width) {
  const label = `${width}px list left edge`;
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 800 : 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const measure = (rootSelector) => {
    const root = document.querySelector(rootSelector);
    const text = root.querySelector('p').getBoundingClientRect().left;
    const out = { text, wide: document.documentElement.scrollWidth - window.innerWidth, view: window.innerWidth, rows: [], cards: [] };
    for (const el of root.querySelectorAll('.mo-block-cards__card')) {
      const box = el.getBoundingClientRect();
      if (box.left >= window.innerWidth - 1 || el.closest('.mo-carousel')) continue;
      out.cards.push({ name: el.className.split(' ')[0], left: box.left, right: box.right });
    }
    for (const ul of root.querySelectorAll('ul.mo-block-list')) {
      const row = ul.querySelector('.mo-list__item-container');
      if (!row) continue;
      const lead = row.querySelector('.mo-list__item-leading-icon, .mo-list__item-leading') ?? row.querySelector('.mo-list__item-content');
      const filled = ul.classList.contains('mo-is-segmented');
      out.rows.push({
        kind: filled ? 'segmented' : 'plain',
        container: (filled ? ul.querySelector('li') : row).getBoundingClientRect().left,
        right: (filled ? ul.querySelector('li') : row).getBoundingClientRect().right,
        content: lead.getBoundingClientRect().left,
        pad: parseFloat(getComputedStyle(row).paddingLeft),
      });
    }
    return out;
  };
  const verify = (where, got) => {
    if (!got.rows.some((r) => r.kind === 'plain')) problems.push(`${label}: ${where} has no List without a container to measure`);
    if (got.wide > 0.5) problems.push(`${label}: ${where} the page scrolls sideways by ${got.wide}px`);
    for (const c of got.cards)
      if (c.left < got.text - 0.5 || c.right > got.view - (got.text - 0.5))
        problems.push(`${label}: ${where} a ${c.name} reaches ${c.left} to ${c.right}, outside the side margin of ${got.text}`);
    if (width < 600 && where === 'on the site')
      for (const r of got.rows)
        if (r.kind === 'plain' && (Math.abs(r.container) > 0.5 || Math.abs(r.right - got.view) > 0.5))
          problems.push(
            `${label}: ${where} a Default list's row is from ${r.container} to ${r.right}, not the whole window of ${got.view}px`,
          );
    for (const r of got.rows) {
      if (!isMaterialTheme()) continue;
      const want = r.kind === 'plain' ? got.text - 16 : got.text;
      if (Math.abs(r.container - want) > 0.5)
        problems.push(
          `${label}: ${where} a ${r.kind} list's ${r.kind === 'plain' ? 'row layer' : 'container'} starts at ${r.container}, not at ${want} (the text's edge is ${got.text})`,
        );
      if (r.kind === 'plain' && Math.abs(r.content - got.text) > 0.5)
        problems.push(
          `${label}: ${where} a List's row content starts at ${r.content}, ${r.content - got.text} px in from the text's edge ${got.text}`,
        );
      if (r.kind === 'segmented' && Math.abs(r.content - got.text - 16) > 0.5)
        problems.push(
          `${label}: ${where} a Segmented list's row content starts ${r.content - got.text} px in from its container, not the 16 dp padding`,
        );
    }
  };
  if (await onTestPage(page, label)) {
    await page.waitForSelector('main .mo-prose ul.mo-block-list');
    await animationsSettled(page);
    verify('on the site', await page.evaluate(measure, 'main .mo-prose'));
    if (width < 600) {
      const row = page.locator('main .mo-prose ul.mo-block-list:not(.mo-is-segmented) a.mo-list__item-container').first();
      await row.hover();
      await page.waitForTimeout(400);
      const radius = await row.evaluate(
        (el) => getComputedStyle(el).borderTopLeftRadius + ' ' + getComputedStyle(el).borderBottomRightRadius,
      );
      if (radius !== '12px 12px')
        problems.push(
          `${label}: a Default list's row pointed at has the corners ${radius}, not M3's hover shape of 12px, when it is full width`,
        );
    }
  }
  await openEditor(page, site, { [BUILT_PAGE]: LIST_PAGE });
  await page.goto(`${site}/editor/#${BUILT_PAGE}`);
  await page.waitForSelector('.ProseMirror ul.mo-block-list', { timeout: 30_000 });
  await animationsSettled(page);
  verify('in the editor', await page.evaluate(measure, '.ProseMirror'));
  for (const route of ['style/color', 'block-settings']) {
    await page.goto(`${site}/editor/#${route}`);
    await page.waitForSelector('main h2 + ul.mo-is-segmented > li', { timeout: 30_000 });
    await animationsSettled(page);
    const groups = await page.evaluate(() =>
      [...document.querySelectorAll('main h2 + ul.mo-is-segmented')].map((ul) => {
        const title = ul.previousElementSibling;
        const text = document.createRange();
        text.selectNodeContents(title);
        const row = ul.querySelector('li');
        return {
          name: title.textContent,
          title: text.getBoundingClientRect().left,
          row: row.getBoundingClientRect().left,
          fill: getComputedStyle(row).backgroundColor,
          page: getComputedStyle(document.body).backgroundColor,
        };
      }),
    );
    for (const g of groups) {
      if (Math.abs(g.title - g.row) > 0.5)
        problems.push(`${label}: #${route} the heading "${g.name}" starts at ${g.title}, not at its list's edge ${g.row}`);
      if (g.fill === g.page) problems.push(`${label}: #${route} the rows under "${g.name}" have the page's color ${g.page}`);
    }
  }
  await page.close();
}

async function checkListColumns(width) {
  const label = `${width}px list columns`;
  const rows = [
    { title: 'One', text: 'First' },
    { title: 'Two', text: 'Second' },
    { title: 'Three', text: 'Third' },
  ];
  const spans = [undefined, 4, 2];
  const lists = [
    ['list', {}],
    ['list', { design: 'segmented' }],
    ['expand', {}],
    ['expand', { design: 'segmented', faq: true }],
  ];
  const src = [
    '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n',
    ...lists.flatMap(([type, props]) => spans.map((columnSpan) => block(type, { ...props, columnSpan, items: rows }))),
    '<div data-section="primary-container"></div>\n\n## A section with a color',
    block('list', { columnSpan: 4, items: rows }),
    block('expand', { from: 'posts', howMany: 2 }),
    ...[undefined, 4].map((columnSpan) => block('cards', { columnSpan, items: rows })),
  ].join('\n\n');
  const measure = () =>
    [...document.querySelectorAll('ul.mo-block-list, ul.mo-block-accordion')]
      .filter((ul) => !ul.closest('footer'))
      .map((ul) => {
        const tops = [...ul.children].map((li) => Math.round(li.getBoundingClientRect().top));
        return {
          name: ul.className,
          grid: Number(getComputedStyle(ul).getPropertyValue('--mo-comp-grid-columns') || 4),
          perRow: tops.filter((top) => top === tops[0]).length,
          full: Math.round(ul.getBoundingClientRect().width - ul.children[0].getBoundingClientRect().width) <= 1,
        };
      });
  const verify = (where, found) => {
    if (found.length !== lists.length * spans.length + 2)
      return problems.push(`${label} ${where}: expected ${lists.length * spans.length + 2} lists, found ${found.length}`);
    const [inSection] = found.splice(-2);
    if (inSection.grid !== 4 || !inSection.full)
      problems.push(`${label} ${where}: a list in a section with a color counts ${inSection.grid} columns, not the 4 the section covers`);
    found.forEach((b, i) => {
      const span = spans[i % spans.length];
      const wanted = span ? Math.min(rows.length, Math.floor(b.grid / Math.min(span, b.grid))) : 1;
      if (b.perRow !== wanted || (!span && !b.full))
        problems.push(
          `${label} ${where}: ${b.name} with columnSpan ${span ?? 'unset'} has ${b.perRow} items per row of ${b.grid} columns${span ? '' : b.full ? '' : ', not at full width'}, not ${wanted}`,
        );
    });
  };
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, { [BUILT_PAGE]: src });
  await page.goto(`${site}/editor/#${BUILT_PAGE}`);
  await page.waitForSelector('ul.mo-block-list', { timeout: 30_000 });
  verify('in the editor', await page.evaluate(measure));
  await clickPreview(page);
  await page.waitForFunction(() => document.querySelector('[data-preview-page] iframe'), null, { timeout: 30_000 });
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.waitForSelector('ul.mo-block-list', { timeout: 30_000 });
  verify('in the Preview', await frame.evaluate(measure));
  for (const [where, target] of [
    ['in the editor', page],
    ['in the Preview', frame],
  ]) {
    const found = await target.evaluate(() => {
      const theme = { card: 2, 'list-item': 2, 'list-expand-item': 4 };
      for (const [component, span] of Object.entries(theme))
        document.documentElement.style.setProperty(`--mo-comp-${component}-column-span`, span);
      return [...document.querySelectorAll('ul:is(.mo-block-list, .mo-block-accordion, .mo-block-cards)')]
        .filter((ul) => !ul.closest('footer'))
        .map((ul) => ({
          name: ul.className,
          item: getComputedStyle(ul.children[0]).gridColumn.match(/span (\d+)/)?.[1] ?? 'auto',
          own: ul.children[0].style.gridColumn.match(/min\((\d+)/)?.[1],
        }));
    });
    const following = found.filter((b) => !b.own).map((b) => b.item);
    if (following.join() !== '2,2,4,4,4,2')
      problems.push(
        `${label} ${where}: blocks without columnSpan span ${following}, not the theme's 2 for lists, 4 for expandable lists, 2 for cards`,
      );
    for (const b of found.filter((b) => b.own && b.item !== b.own))
      problems.push(`${label} ${where}: ${b.name} spans ${b.item}, not its own columnSpan ${b.own}`);
  }
  await page.close();
  const home = 'src/content/pages/home.md';
  if (!existsSync(join(ROOT, home))) return;
  const front = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  front.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(front, site, {
    [home]: [
      '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.',
      '<div data-section="primary-container"></div>\n\n## A section with a color',
      block('list', { columnSpan: 4, items: rows }),
    ].join('\n\n'),
  });
  await front.goto(`${site}/editor/#${home}`);
  await front.waitForSelector('ul.mo-block-list', { timeout: 30_000 });
  const [onFront] = await front.evaluate(measure);
  const boxed = await front.locator('[data-section-box] ul.mo-block-list').count();
  const all = width < 600 ? 4 : 8;
  if (!boxed || onFront.grid !== all)
    problems.push(
      `${label} on the front page: a list in a section with a color counts ${onFront.grid} columns (${boxed} boxed), not the page's ${all}`,
    );
  await front.close();
  const footer = 'src/data/footer.json';
  if (!existsSync(join(ROOT, footer))) return;
  const foot = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  foot.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(foot, site, {
    [footer]: JSON.stringify({ text: `Text.\n\n## Explore\n\n${block('list', { columnSpan: 4, items: rows })}` }),
  });
  await foot.goto(`${site}/editor/#global/footer`);
  await foot.waitForSelector('.ProseMirror ul.mo-block-list', { timeout: 30_000 });
  const [inFooter] = await foot.evaluate(measure);
  if (inFooter.grid !== 4 || !inFooter.full)
    problems.push(`${label} in the footer's text: a list counts ${inFooter.grid} columns, not the 4 the site's footer counts`);
  await foot.close();
}

async function checkChevronUnderHoverRow(width) {
  const label = `${width}px chevron under the hover row`;
  const src = [
    '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n',
    block('expand', {
      items: [
        { title: 'One', text: 'First' },
        { title: 'Two', text: 'Second' },
      ],
    }),
  ].join('\n\n');
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, { [BUILT_PAGE]: src });
  await page.goto(`${site}/editor/#${BUILT_PAGE}`);
  await page.waitForSelector('.mo-editor-inline-list-host div.mo-list__item-expand', { timeout: 30_000 });
  await leaveBlock(page);
  await page.waitForFunction(() => !document.querySelector('.mo-editor-inline-list-row-active'), null, { timeout: 8000 });
  const first = page.locator('.mo-editor-inline-list-host div.mo-list__item-expand').first();
  const icon = await first.locator('.mo-list__item-expand-icon').boundingBox();
  await page.mouse.move(icon.x + icon.width / 2, icon.y + icon.height / 2);
  await page.waitForTimeout(500);
  const over = await page.evaluate((i) => {
    const row = document.querySelector('.mo-site-block-row-hover .mo-site-block-row-inner')?.getBoundingClientRect();
    return !!row && row.left < i.x + i.width && row.right > i.x && row.top < i.y + i.height && row.bottom > i.y;
  }, icon);
  if (over) problems.push(`${label}: the hover row lies over the first row's chevron`);
  const handle = await page.evaluate((i) => {
    const el = document.querySelector('.ProseMirror .mo-site-block > .mo-site-block-handle');
    const under = document.elementFromPoint(i.x + i.width / 2, i.y + i.height / 2);
    return { hits: el ? getComputedStyle(el).pointerEvents : 'none', covers: !!under?.closest('.mo-site-block-handle') };
  }, icon);
  if (handle.hits !== 'none')
    problems.push(`${label}: the drag handle takes the pointer while the block is only pointed at (${handle.hits})`);
  if (handle.covers) problems.push(`${label}: the drag handle lies over the first row's chevron`);
  await first.locator('.mo-list__item-expand-icon').click();
  await page
    .waitForFunction(() => document.querySelector('.mo-editor-inline-list-host div.mo-list__item-expand')?.hasAttribute('open'), null, {
      timeout: 4000,
    })
    .catch(() => {});
  if (!(await first.evaluate((d) => d.hasAttribute('open'))))
    problems.push(`${label}: a click on the first row's chevron does not open it`);
  await page.close();
}

async function checkChevronRows(width) {
  const label = `${width}px rows that fold`;
  const phone = width < 600;
  const src = [
    '---\ntitle: "T"\ndescription: "d"\n---\n\n# T\n\nIntro.\n',
    block('expand', {
      design: 'segmented',
      items: [
        { title: 'One', text: 'First' },
        { title: 'Two', text: 'Second' },
        { title: 'Three', text: 'Third' },
      ],
    }),
    block('expand', {
      design: 'segmented',
      faq: true,
      items: [
        { title: 'Why?', text: 'Because.' },
        { title: 'Who?', text: 'Me.' },
        { title: 'How?', text: 'Well.' },
      ],
    }),
  ].join('\n\n');
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, { [BUILT_PAGE]: src });
  await page.goto(`${site}/editor/#${BUILT_PAGE}`);
  await page.waitForSelector('.mo-editor-inline-list-host div.mo-list__item-expand', { timeout: 30_000 });
  const undoOff = () => page.locator('.mo-editor-tools button[aria-label="Undo"]').first().isDisabled();
  for (const [at, name] of [
    [0, 'Expandable list'],
    [1, 'Questions and answers'],
  ]) {
    await leaveBlock(page);
    await page.waitForFunction(
      () =>
        !document.querySelector('.mo-editor-side-sheet:not([hidden]), dialog[open]') &&
        !document.querySelector('.mo-editor-inline-list-row-active'),
      null,
      { timeout: 8000 },
    );
    const host = page.locator('.mo-editor-inline-list-host').nth(at);
    const row = host.locator('div.mo-list__item-expand').nth(1);
    const head = row.locator('.mo-list__item-expand-summary');
    const toggle = row.locator('.mo-list__item-expand-button');
    const state = () => toggle.getAttribute('aria-expanded');
    const shown = () =>
      page.waitForFunction(
        ([h, r]) => {
          const d = document.querySelectorAll('.mo-editor-inline-list-host')[h].querySelectorAll('div.mo-list__item-expand')[r];
          const a = d.querySelector('.mo-block-accordion__answer');
          return d.hasAttribute('open') && !!a && a.getBoundingClientRect().height > 0;
        },
        [at, 1],
        { timeout: 8000 },
      );
    const shut = () =>
      page.waitForFunction(
        ([h, r]) =>
          !document.querySelectorAll('.mo-editor-inline-list-host')[h].querySelectorAll('div.mo-list__item-expand')[r].hasAttribute('open'),
        [at, 1],
        { timeout: 8000 },
      );
    if ((await state()) !== 'false')
      problems.push(`${label} ${name}: a row that is not active has aria-expanded ${await state()}, not false`);
    const box = await head.boundingBox();
    if (box && box.height < 48) problems.push(`${label} ${name}: the row's head is ${box.height} px high, under 48`);
    await row.locator('.mo-list__item-expand-icon').click();
    await shown().catch(() => problems.push(`${label} ${name}: a tap on the chevron does not open the row and show its text`));
    if ((await state()) !== 'true') problems.push(`${label} ${name}: the open row has aria-expanded ${await state()}`);
    await leaveBlock(page);
    await page.waitForFunction(
      () =>
        !document.querySelector('.mo-editor-side-sheet:not([hidden]), dialog[open]') &&
        !document.querySelector('.mo-editor-inline-list-row-active'),
      null,
      { timeout: 8000 },
    );
    const corners = await page
      .waitForFunction(
        ([h]) => {
          const lis = [...document.querySelectorAll('.mo-editor-inline-list-host')[h].querySelectorAll('.mo-is-expand > li')];
          const r = (li) => {
            const c = getComputedStyle(li);
            return [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(parseFloat);
          };
          const open = r(lis[1]);
          if (!open.every((x) => x >= 15.5)) return null;
          const d = lis[1].querySelector('.mo-list__item-expand');
          return {
            open,
            first: r(lis[0]),
            last: r(lis[2]),
            title: d.querySelector('.mo-list__item-expand-summary [data-field]').getBoundingClientRect().left,
            body: d.querySelector('.mo-block-accordion__answer').getBoundingClientRect().left,
          };
        },
        [at],
        { timeout: 8000 },
      )
      .then((x) => x.jsonValue())
      .catch(() => null);
    if (!corners) problems.push(`${label} ${name}: the open row is not round on all four corners`);
    else {
      if (corners.first[2] >= corners.open[0] || corners.first[3] >= corners.open[0])
        problems.push(
          `${label} ${name}: the closed row above the open one has ${corners.first} corners, not smaller than the open row's ${corners.open}`,
        );
      if (corners.last[0] >= corners.open[0] || corners.last[1] >= corners.open[0])
        problems.push(
          `${label} ${name}: the closed row below the open one has ${corners.last} corners, not smaller than the open row's ${corners.open}`,
        );
      if (Math.abs(corners.title - corners.body) > 1)
        problems.push(`${label} ${name}: the open row's text starts at ${corners.body}, its title at ${corners.title}`);
    }
    const icon = await row.locator('.mo-list__item-expand-icon').boundingBox();
    const top = await head.boundingBox();
    await page.mouse.click(icon.x + icon.width / 2, top.y + 3);
    await shut().catch(() => problems.push(`${label} ${name}: a second tap on the chevron does not close the row`));
    await toggle.focus();
    await page.keyboard.press('Enter');
    await shown().catch(() => problems.push(`${label} ${name}: Enter on the focused row does not open it`));
    await page.keyboard.press('Space');
    await page.waitForTimeout(500);
    await shut().catch(() => problems.push(`${label} ${name}: Space on the focused row does not close it`));
    await row.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    const edge = await head.boundingBox();
    await page.mouse.click(edge.x + 2, edge.y + edge.height / 2);
    await shown().catch(() => problems.push(`${label} ${name}: a tap on the row's surface does not open it`));
    await page.mouse.click(edge.x + 2, edge.y + edge.height / 2);
    await shut().catch(() => problems.push(`${label} ${name}: a second tap on the row's surface does not close it`));
    await row.locator('.mo-list__item-expand-icon').click();
    await shown();
    await leaveBlock(page);
    await page.keyboard.type('abc');
    await page.waitForTimeout(400);
    if ((await state()) !== 'true') problems.push(`${label} ${name}: typing in the page's text collapsed the open row`);
    await row.locator('.mo-list__item-expand-icon').click();
    await shut();
    await row.locator('textarea').first().click();
    await shown().catch(() => problems.push(`${label} ${name}: a tap on the title of a closed row does not open it`));
    await row.locator('.mo-list__item-expand-icon').click();
    await shut();
  }
  const fresh = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  fresh.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(fresh, site, { [BUILT_PAGE]: src });
  await fresh.goto(`${site}/editor/#${BUILT_PAGE}`);
  await fresh.waitForSelector('.mo-editor-inline-list-host div.mo-list__item-expand', { timeout: 30_000 });
  const undoBefore = await fresh.locator('.mo-editor-tools button[aria-label="Undo"]').first().isDisabled();
  for (let h = 0; h < 2; h++) {
    await leaveBlock(fresh);
    await fresh.waitForFunction(
      () =>
        !document.querySelector('.mo-editor-side-sheet:not([hidden]), dialog[open]') &&
        !document.querySelector('.mo-editor-inline-list-row-active'),
      null,
      { timeout: 8000 },
    );
    const icon = fresh.locator('.mo-editor-inline-list-host').nth(h).locator('.mo-list__item-expand-icon').nth(1);
    await icon.click();
    await fresh.waitForFunction(
      (n) => document.querySelectorAll('.mo-editor-inline-list-host')[n].querySelectorAll('.mo-list__item-expand')[1].hasAttribute('open'),
      h,
    );
    await icon.click();
  }
  await fresh.waitForTimeout(300);
  if ((await fresh.locator('.mo-editor-tools button[aria-label="Undo"]').first().isDisabled()) !== undoBefore)
    problems.push(`${label}: folding a row is an edit of the page (Undo changed)`);
  await fresh.close();
  await page.close();
}

async function checkListsAndBlocks(width) {
  const label = `${width}px text lists`;
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('- one');
  await page.keyboard.press('Enter');
  await page.keyboard.type('two');
  await page.keyboard.press('Enter');
  await page.keyboard.type('three');
  await page.waitForTimeout(300);
  const tops = () =>
    page.evaluate(() =>
      [...document.querySelector('.ProseMirror').children].map(
        (c) =>
          c.tagName.toLowerCase() + (c.matches('.mo-site-block, [data-site-block]') || c.querySelector('.mo-site-block') ? ':block' : ''),
      ),
    );
  if ((await tops()).join() !== 'ul') {
    problems.push(`${label}: typing "- " does not start a list (${await tops()})`);
    return page.close();
  }
  await page.locator('.ProseMirror li > p').nth(1).click();
  await page.keyboard.press('Home');
  await page.waitForTimeout(150);
  await page.keyboard.press('Backspace');
  const left = (await tops()).join();
  if (left !== 'ul,p,ul') problems.push(`${label}: Backspace at the start of a list item gives ${left}, not ul,p,ul`);
  await page.keyboard.press('Control+z');
  await page.locator('.ProseMirror li > p').nth(0).click();
  await openStyleMenu(page);
  const offered = await page
    .locator('[role=menu] [role^=menuitem]:visible')
    .evaluateAll((rows) => rows.map((x) => x.textContent.trim()).filter((n) => /^(Main heading|Heading|Subheading|Quote)\b/.test(n ?? '')));
  if (offered.length) problems.push(`${label}: the Text style menu offers ${offered.join(', ')} in a list item`);
  await page.keyboard.press('Escape');
  await page.locator('.ProseMirror li > p').nth(0).click();
  const pick = async (name) => {
    const direct = page.locator(`.mo-editor-tools [aria-label="${name}"]:visible`);
    if (await direct.count()) await direct.first().click();
    else {
      await openStyleMenu(page);
      await page.locator('[role=menu] button, [role=menuitem], [role=menuitemradio]').filter({ hasText: name }).first().click();
    }
  };
  await pick('Body small');
  const sized = await page.locator('.ProseMirror ul li span.mo-typescale-body-small').count();
  if (sized !== 1 || (await tops()).join() !== 'ul')
    problems.push(`${label}: Body small in a list item gives ${sized} sized items and ${await tops()}, not 1 and ul`);
  await pick('Body medium');
  if (await page.locator('.ProseMirror ul li span.mo-typescale-body-small').count())
    problems.push(`${label}: Body medium in a list item leaves its size`);
  await page.locator('.ProseMirror li > p').nth(0).click();
  await page.keyboard.press('End');
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Show the steps in order.' }).first().click();
  await page.waitForSelector('.ProseMirror .mo-site-block, .ProseMirror [data-site-block]', { timeout: 8000 }).catch(() => {});
  const shape = await page.evaluate(() =>
    [...document.querySelector('.ProseMirror').children].map((c) =>
      c.tagName === 'UL'
        ? `ul${c.querySelectorAll(':scope > li').length}`
        : c.className.includes('mo-site-block') || c.querySelector('.mo-site-block')
          ? 'block'
          : c.tagName.toLowerCase(),
    ),
  );
  const joined = shape.join();
  if (!/^ul1,block(,p)?,ul\d$/.test(joined))
    problems.push(`${label}: a block inserted in a list item is not at the top level of the page (${joined})`);
  if (await page.locator('.ProseMirror li .mo-site-block').count()) problems.push(`${label}: a block is drawn inside a list item`);
  await page.close();
}

async function checkLiveList(width, height, { name, hint, items }) {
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
    await page.waitForSelector(`.mo-site-block-inline ${items}`, { timeout: 8000 });
  } catch {
    problems.push(`${label}: the block was not drawn in place`);
    return page.close();
  }
  if (await page.locator('.mo-site-block-inline [data-field="heading"], .mo-site-block-inline [data-field="intro"]').count())
    problems.push(`${label}: the block has a heading or subheading field`);
  if (await page.locator('dialog[open]').count()) problems.push(`${label}: Insert opened a sheet`);
  if (!(await page.locator(`.mo-site-block-inline ${items}`).count())) problems.push(`${label}: the block shows none of the demo's items`);
  if (phone) await pressTool(page, 'Edit');
  else await pressMore(page, 'Edit');
  await page.waitForTimeout(500);
  const settings = await page.evaluate(() =>
    [
      ...document.querySelectorAll('dialog[open] :is(label, legend, [data-field-label]), [data-side-sheet-container] :is(label, legend)'),
    ].map((e) => e.textContent.trim()),
  );
  if (settings.some((x) => /^(heading|subheading)$/i.test(x)))
    problems.push(`${label}: the settings show Heading or Subheading (${settings.join(', ')})`);
  if (!settings.length) problems.push(`${label}: the settings show no field`);
  await page.screenshot({ path: join(shots, `live-list-settings-${name}-${width}.png`) });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  await leaveBlock(page);
  await page.waitForTimeout(300);
  const drawn = await page.evaluate(
    (sel) => ({
      items: document.querySelectorAll(`.mo-site-block-inline ${sel}`).length,
    }),
    items,
  );
  if (!drawn.items) problems.push(`${label}: the items are gone after the cursor left`);
  await page.close();
}

async function checkDynamicList(width, height) {
  const label = `${width}px dynamic list`;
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
  await page.keyboard.type('Typed row');
  await page.waitForTimeout(300);
  const bar = async () => {
    const { bar: buttons, more, names } = await barTools(page);
    const box = await page.evaluate(() => {
      const el = document.querySelector('.mo-editor-tools');
      return { scrolls: el.scrollWidth > el.clientWidth + 2 };
    });
    return {
      labels: names,
      inside: !box.scrolls,
      small: [...buttons, ...more].some((b) => b.height < 39.4 || (b.width !== undefined && b.width < 39.4)),
    };
  };
  const typed = await bar();
  if (!typed.labels.includes('Fill from a list')) problems.push(`${label}: the toolbar has no dynamic icon`);
  if (!typed.inside) problems.push(`${label}: the toolbar reaches outside the screen`);
  if (typed.small) problems.push(`${label}: a toolbar button is under 40 dp`);
  await pressTool(page, 'Fill from a list');
  const panel = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Dynamic list' }).first();
  await panel.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the dynamic settings did not open`));
  await panel.getByRole('switch', { name: 'Dynamic list' }).click();
  await (await openChoices(page, panel)).pick('Testimonials');
  await page.waitForTimeout(500);
  if (phone) await page.locator('dialog[open] [aria-label="Close"]').first().click();
  await page.waitForTimeout(400);
  const text = await page.locator('.mo-site-block-preview').first().textContent();
  if (!/From Testimonials · \d+ items?/.test(text ?? ''))
    problems.push(`${label}: no state line "From Testimonials · n items" (${text?.slice(0, 80)})`);
  if (!(await page.getByRole('button', { name: 'Edit list' }).count())) problems.push(`${label}: no "Edit list" button`);
  if (!(await page.getByRole('button', { name: 'Undo', exact: true }).last().count()))
    problems.push(`${label}: no Undo after the typed rows were set aside`);
  const dynamic = await bar();
  if (dynamic.labels.some((l) => /^Add (above|below)$/.test(l ?? ''))) problems.push(`${label}: a dynamic list has Add above or Add below`);
  if (!dynamic.inside) problems.push(`${label}: the dynamic toolbar reaches outside the screen`);
  await page.locator('.mo-site-block-preview button', { hasText: 'Undo' }).click();
  await page.waitForTimeout(400);
  if (!(await page.locator('.mo-editor-inline-list-row[data-row]').count()))
    problems.push(`${label}: Undo did not bring the typed rows back`);
  await page.close();
}

async function checkDynamicSwitch(width, height) {
  const label = `${width}px dynamic list switch`;
  const phone = width < 600;
  for (const [block, tip] of [
    ['List', 'Show text and images in a list.'],
    ['Expandable list', null],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label} (${block}): ${e.message}`));
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#new/pages'));
    await page.waitForSelector('.ProseMirror');
    await page.click('.ProseMirror');
    await page.keyboard.type('Hello');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await pressInsert(page, 'click');
    const entry = tip
      ? page.locator('dialog[open] button', { hasText: tip }).first()
      : page.locator('dialog[open] button', { hasText: block }).first();
    await entry.click();
    await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"], .mo-editor-inline-list-row [data-field="title"]');
    await page.keyboard.type('Typed row');
    await pressTool(page, 'Fill from a list');
    const panel = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Dynamic list' }).first();
    await panel.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label} (${block}): the dynamic settings did not open`));
    const toggle = panel.getByRole('switch', { name: 'Dynamic list' });
    if (await toggle.isChecked()) problems.push(`${label} (${block}): Dynamic list is not Off for typed rows`);
    if (await panel.getByText('Rows from', { exact: true }).count())
      problems.push(`${label} (${block}): Rows from shows with Dynamic list Off`);
    await toggle.click();
    await page.waitForTimeout(400);
    if (!(await toggle.isChecked())) problems.push(`${label} (${block}): the switch is not On after a tap`);
    if (!(await panel.getByText('Rows from', { exact: true }).count()))
      problems.push(`${label} (${block}): Rows from is missing with Dynamic list On`);
    const rows = await openChoices(page, panel);
    if ((await rows.texts('Rows from')).includes('None')) problems.push(`${label} (${block}): Rows from offers "None"`);
    await rows.close();
    await toggle.click();
    await page.waitForTimeout(400);
    if (await toggle.isChecked()) problems.push(`${label} (${block}): the switch is not Off again`);
    if (await panel.getByText('Rows from', { exact: true }).count())
      problems.push(`${label} (${block}): Rows from stays with Dynamic list Off`);
    await page.keyboard.press('Escape').catch(() => {});
    const back = await page.evaluate(() =>
      [...document.querySelectorAll('.mo-site-block [data-field="title"]')].map((x) => (x.value ?? x.textContent ?? '').trim()),
    );
    if (!back.includes('Typed row')) problems.push(`${label} (${block}): the typed row is gone after On and Off (${JSON.stringify(back)})`);
    await page.close();
  }
}

async function checkDynamicSwitchStored(width, height) {
  const label = `${width}px dynamic list switch on a stored list`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-lists.md')))
    return void console.log(`${label}: skipped, the site has no Lists page, which the demo has.`);
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#src/content/pages/blocks-lists.md'));
  const title = page.locator('.mo-site-block [data-field="title"]', { hasText: 'Scheduled' }).first();
  await page.waitForSelector('.ProseMirror .mo-site-block');
  const titles = () =>
    page.evaluate(() =>
      [...(document.querySelector('.ProseMirror .mo-site-block')?.querySelectorAll('[data-field="title"]') ?? [])].map((x) =>
        (x.value ?? x.textContent ?? '').trim(),
      ),
    );
  const before = await titles();
  if (!before.includes('Scheduled'))
    return void problems.push(`${label}: the stored rows did not show (${JSON.stringify(before)})`) || page.close();
  await title.scrollIntoViewIfNeeded();
  await animationsSettled(page);
  await title.focus();
  await animationsSettled(page);
  for (const way of ['Fill from a list', 'Edit']) {
    await (way === 'Edit' ? pressMore(page, 'Edit') : pressTool(page, way));
    const sheet = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Dynamic list' }).first();
    await sheet.waitFor({ timeout: 5000 });
    const toggle = sheet.getByRole('switch', { name: 'Dynamic list' });
    await toggle.click();
    if (way === 'Edit')
      await page
        .locator('dialog[open]', { hasText: 'Show entries from the site?' })
        .getByRole('button', { name: 'OK', exact: true })
        .click({ timeout: 4000 })
        .catch(() => problems.push(`${label}: a list hides the rows a person wrote without asking in ${way}`));
    await page.waitForTimeout(400);
    await toggle.click();
    await page.waitForTimeout(400);
    const live = await titles();
    if (live.join() !== before.join())
      problems.push(`${label}: the stored rows are gone after On and Off in ${way} (${JSON.stringify(live)})`);
    await saveOrClose(page, 'last');
    const after = await titles();
    if (after.join() !== before.join())
      problems.push(`${label}: the stored rows are gone after On, Off and closing ${way} (${JSON.stringify(after)})`);
    await title.focus();
    await animationsSettled(page);
  }
  await page.close();
}

async function checkDynamicPicker(width, height) {
  const label = `${width}px dynamic list field picker`;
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
  await pressTool(page, 'Fill from a list');
  const panel = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Dynamic list' }).first();
  await panel.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the dynamic settings did not open`));
  await panel.getByRole('switch', { name: 'Dynamic list' }).click();
  await (await openChoices(page, panel)).pick('Highlights');
  await page.waitForTimeout(500);
  if (phone) await page.locator('dialog[open] [aria-label="Close"]').first().click();
  await page.waitForTimeout(400);
  const block = page.locator('.mo-site-block-preview').first();
  const lines = () => block.locator('.mo-list__item-supporting').allTextContents();
  const buttons = () => block.locator('.mo-editor-inline-list-parts button').allTextContents();
  if ((await block.locator('.mo-list__item-headline').count()) !== 3)
    problems.push(`${label}: the block does not show the 3 items of the list`);
  const before = await buttons();
  if (before.join('|') !== 'Label text: Title|Supporting text: Body text|Icon: Icon|Link: Link')
    problems.push(`${label}: the part buttons are "${before.join('|')}", not the list's own fields`);
  await block.locator('.mo-editor-inline-list-parts button', { hasText: 'Supporting text' }).click();
  const choice = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Field shown' }).first();
  await choice.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the choice of fields did not open`));
  await (await openChoices(page, choice)).pick('Title');
  await page.waitForTimeout(500);
  if (phone && (await page.locator('dialog[open]').count())) await page.locator('dialog[open] [aria-label="Close"]').first().click();
  await page.waitForTimeout(400);
  const after = await buttons();
  if (!after.includes('Supporting text: Title'))
    problems.push(`${label}: the button does not say "Supporting text: Title" after the pick (${after.join('|')})`);
  if ((await lines())[0] !== 'Edit on your phone')
    problems.push(`${label}: the bottom line of the first row is "${(await lines())[0]}", not its title`);
  await block.locator('.mo-list__item-supporting').first().click();
  await page
    .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
    .filter({ hasText: 'Field shown' })
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: a tap on a row's bottom line did not open the choice of fields`));
  await page.close();
}

async function checkListMenuOpens(width, height, touch) {
  const label = `${width}px list menu${touch ? ' (touch)' : ''}`;
  virtualFile('src/data/dishes/_list.json', JSON.stringify({ version: 1, label: 'Dishes', fields: ['title'] }));
  virtualFile('src/data/dishes/one.json', JSON.stringify({ order: 1, title: 'One' }));
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#list/dishes'));
  const button = page.getByRole('button', { name: 'List menu' }).locator('visible=true').first();
  await button.waitFor({ timeout: 15000 }).catch(() => problems.push(`${label}: no visible List menu button`));
  await (touch ? button.tap() : button.click());
  await page.waitForTimeout(700);
  const opened = await page
    .getByRole('menuitem', { name: 'Edit list' })
    .first()
    .isVisible()
    .catch(() => false);
  if (!opened) problems.push(`${label}: List menu did not open its menu`);
  else if (!(await page.getByRole('menuitem', { name: 'Delete list' }).first().isVisible()))
    problems.push(`${label}: the menu has no Delete list`);
  else if (!touch && width >= 600) {
    const at = await page.evaluate(() => {
      const menu = document.querySelector('.mo-menu[popover="manual"]');
      const button = [...document.querySelectorAll('button[aria-label="List menu"]')].find((b) => b.getClientRects().length);
      if (!menu || !button) return null;
      const m = menu.getBoundingClientRect();
      const b = button.getBoundingClientRect();
      return { m, b, popover: menu.matches(':popover-open'), w: innerWidth, h: innerHeight };
    });
    if (!at) problems.push(`${label}: no menu or button to measure`);
    else {
      if (!at.popover) problems.push(`${label}: the menu is not a popover`);
      if (at.m.left < 7.5 || at.m.top < 7.5 || at.m.right > at.w - 7.5 || at.m.bottom > at.h - 7.5)
        problems.push(`${label}: the menu is not inside the screen (${JSON.stringify(at.m)})`);
      const gapBelow = at.m.top - at.b.bottom;
      const gapAbove = at.b.top - at.m.bottom;
      if (!((gapBelow >= -1 && gapBelow <= 12) || (gapAbove >= -1 && gapAbove <= 12)))
        problems.push(`${label}: the menu is not next to its button (below ${gapBelow}, above ${gapAbove})`);
      if (at.m.left > at.b.right || at.m.right < at.b.left) problems.push(`${label}: the menu is not over its button's column`);
    }
  }
  await page.close();
}

const ownListState = async (page) => {
  try {
    const seen = await page.evaluate(() => ({
      hash: location.hash,
      dialogs: [...document.querySelectorAll('dialog[open]')].map((d) => d.textContent.slice(0, 40)),
      sideSheets: [...document.querySelectorAll('.mo-editor-side-sheet:not([hidden])')].map((e) => ({
        visible: e.checkVisibility(),
        text: e.textContent.slice(0, 40),
      })),
    }));
    return JSON.stringify({ ...seen, removeButtons: await page.getByRole('button', { name: 'Remove field' }).count() });
  } catch {
    return 'state not readable';
  }
};

async function checkOwnList(width, height) {
  const label = `${width}px own list`;
  const phone = width < 600;
  const list = 'src/data/services';
  virtualFile(`${list}/_list.json`, JSON.stringify({ version: 1, label: 'Services', fields: ['title', 'text', 'href', 'image', 'tags'] }));
  virtualFile(`${list}/web-design.json`, JSON.stringify({ order: 1, title: 'Web design', text: 'Sites that last' }));
  const picture = '/images/uploads/2026/10/zz-hosting.webp';
  virtualFile(`public${picture}`, '');
  virtualFile(`${list}/hosting.json`, JSON.stringify({ order: 2, title: 'Hosting', image: picture }));
  virtualFile(
    'src/content/pages/zz-reads-services.md',
    '---\ntitle: "Reads services"\n---\n\n# Reads services\n\n<div data-block="list" data-props="{&quot;from&quot;:&quot;services&quot;}"></div>\n',
  );
  {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site);
    const commits = [];
    await page.route('**/api/github/commit', (r) => {
      commits.push(JSON.parse(r.request().postData() || '{}'));
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ commit: 'head', blobs: {} }) });
    });
    await page.evaluate(() => (location.hash = '#list/services'));
    await page
      .getByText('Web design', { exact: true })
      .first()
      .waitFor({ timeout: 15000 })
      .catch(() => problems.push(`${label}: the list page has no rows`));
    if (await page.locator('.mo-editor-inline-list-row').count()) problems.push(`${label}: the list page still has typed-in-place rows`);
    for (const row of ['Web design', 'Hosting'])
      if (!(await page.getByText(row, { exact: true }).count())) problems.push(`${label}: no row "${row}"`);
    if ((await page.getByRole('button', { name: /^Move .+ down$/ }).count()) < 2) problems.push(`${label}: the rows have no Move down`);
    if (!(await page.getByLabel('Add item').count())) problems.push(`${label}: no Add item button`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      problems.push(`${label}: the list page scrolls sideways`);
    await page.getByText('Web design', { exact: true }).first().click();
    await page
      .getByLabel('Title', { exact: true })
      .first()
      .waitFor({ timeout: 15000 })
      .catch(() => problems.push(`${label}: a row did not open its page with a Title field`));
    for (const field of ['Title', 'Body text', 'Link'])
      if (!(await page.getByLabel(field, { exact: true }).count())) problems.push(`${label}: the row page has no ${field} field`);
    for (const text of ['Image', 'Tags'])
      if (!(await page.getByText(text, { exact: true }).count())) problems.push(`${label}: the row page has no ${text}`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      problems.push(`${label}: the row page scrolls sideways`);
    const own = await page
      .getByLabel('Title', { exact: true })
      .first()
      .evaluate((el) => el.closest('label, div')?.className ?? '');
    await page.evaluate(() => (location.hash = '#list/testimonials'));
    await page.locator('main a[href^="#src/data/testimonials"], main a[href*="testimonials/"]').first().click();
    const theirs = await page
      .getByLabel('Name', { exact: true })
      .first()
      .evaluate((el) => el.closest('label, div')?.className ?? '');
    if (!own || own !== theirs) problems.push(`${label}: a list's text field is not the testimonials' (${own} / ${theirs})`);
    const codeImages = page.waitForResponse('**/editor/code-images.json');
    await page.evaluate((src) => (location.hash = `#files${src}`), picture);
    await page
      .locator('main a', { hasText: 'Hosting' })
      .waitFor({ timeout: 15000 })
      .catch(() => problems.push(`${label}: a picture's details do not say that the list's row uses it`));
    await codeImages;
    if (await page.getByRole('button', { name: 'Delete image', exact: true }).count())
      problems.push(`${label}: a picture that the list's row uses can be deleted`);
    await page.evaluate(() => (location.hash = '#list/services'));
    await page.getByText('Hosting', { exact: true }).first().waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
    const sheet = (phone ? page.locator('dialog[open]') : page.locator('.mo-editor-side-sheet').locator('visible=true')).filter({
      hasText: 'Fields',
    });
    await sheet
      .waitFor({ timeout: 5000 })
      .catch(async () => problems.push(`${label}: Edit list did not open its sheet (${await ownListState(page)})`));
    const switches = await sheet.locator('input[type="checkbox"]').count();
    if (switches !== 5) problems.push(`${label}: Edit list has ${switches} switches, not 5`);
    const removes = await sheet.getByRole('button', { name: 'Remove field' }).count();
    if (removes !== 5) problems.push(`${label}: Edit list has ${removes} Remove field buttons, not 5`);
    if (!(await sheet.getByRole('button', { name: 'Add field' }).count())) problems.push(`${label}: Edit list has no Add field`);
    if (!(await sheet.getByRole('button', { name: 'Delete list' }).count())) problems.push(`${label}: Edit list has no Delete list`);
    if (!(await sheet.getByLabel('Name').count())) problems.push(`${label}: Edit list has no name field`);
    const removeBody = async () => {
      await sheet
        .getByRole('button', { name: 'Remove field' })
        .nth(1)
        .click()
        .catch(async (e) => {
          throw new Error(`${label}: no second Remove field button to press (${await ownListState(page)})\n${e.message}`, { cause: e });
        });
      await page
        .locator('dialog[open]')
        .last()
        .getByRole('button', { name: 'Remove field' })
        .click()
        .catch(() => problems.push(`${label}: Remove field did not ask`));
      await page.waitForTimeout(500);
    };
    await removeBody();
    if ((await sheet.getByRole('button', { name: 'Remove field' }).count()) !== 4)
      problems.push(`${label}: Remove field did not take the field out of Edit list`);
    if (commits.length) problems.push(`${label}: Remove field committed before the Save (${commits.length} commits)`);
    await sheet.locator('[aria-label="Close"]').first().click();
    await page.waitForTimeout(300);
    await page.evaluate(() => (location.hash = '#lists'));
    await page
      .getByRole('button', { name: 'Discard' })
      .waitFor({ timeout: 5000 })
      .catch(() => {});
    await checkPinned(page, width, height, `${label} discard`);
    await page
      .getByRole('button', { name: 'Discard' })
      .click({ timeout: 5000 })
      .catch(() => problems.push(`${label}: leaving with a field removed did not ask`));
    await page.waitForFunction(() => location.hash === '#lists', null, { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => (location.hash = '#list/services'));
    await page.getByText('Hosting', { exact: true }).first().waitFor({ timeout: 10000 });
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
    await sheet
      .getByRole('button', { name: 'Remove field' })
      .nth(4)
      .waitFor({ timeout: 5000 })
      .catch(() => {});
    if ((await sheet.getByRole('button', { name: 'Remove field' }).count()) !== 5)
      problems.push(`${label}: the removed field did not come back after Discard (${await ownListState(page)})`);
    if (commits.length) problems.push(`${label}: Discard committed (${commits.length} commits)`);
    await removeBody();
    await sheet.locator('[aria-label="Close"]').first().click();
    await page.locator('.mo-editor-save-bar').getByRole('button', { name: /^Save/ }).click();
    await page
      .getByRole('button', { name: 'Cancel' })
      .click({ timeout: 3000 })
      .catch(() => {});
    await page.waitForTimeout(1500);
    const removed = commits.flatMap((c) => c.changes);
    const def = removed.find((x) => x.path.endsWith('services/_list.json'));
    const item = removed.find((x) => x.path.endsWith('services/web-design.json'));
    if (commits.length !== 1 || JSON.parse(decoded(def?.content) || '{}').fields?.length !== 4)
      problems.push(`${label}: Save did not make one commit with the list without the field (${commits.length} commits)`);
    if ('text' in JSON.parse(decoded(item?.content) || '{}'))
      problems.push(`${label}: the removed field's data is still in an item (${item?.content})`);
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
    await sheet.locator('[aria-label="Close"]').first().click();
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Delete list' }).first().click();
    await page
      .getByText('The list is used on 1 page. Remove it from there first.')
      .first()
      .waitFor({ timeout: 5000 })
      .catch(() => problems.push(`${label}: Delete list was not refused while a page reads the list`));
    await page.close();
    await checkNewList(width, height, label);
  }
}

const decoded = (content) => Buffer.from(content ?? '', 'base64').toString() || '{}';

async function checkPinned(page, width, height, label) {
  await page.setViewportSize({ width, height: 215 });
  const at = await page.evaluate(() => {
    const dialog = document.querySelector('dialog.mo-is-modal[open]');
    const bottom = (part) => dialog?.querySelector(part)?.getBoundingClientRect().bottom;
    return { whole: dialog && dialog.scrollHeight > dialog.clientHeight, room: bottom('.mo-dialog') - bottom('.mo-dialog__actions') };
  });
  if (at.whole !== false || !(at.room >= 23.5))
    problems.push(`${label}: a dialog taller than the window does not keep its buttons in view (${JSON.stringify(at)})`);
  await page.setViewportSize({ width, height });
}

async function checkNewList(width, height, label) {
  label = `${label} new`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  try {
    await openEditor(page, site);
    const commits = [];
    await page.route('**/api/github/commit', (r) => {
      commits.push(JSON.parse(r.request().postData() || '{}'));
      return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ commit: 'head', blobs: {} }) });
    });
    await page.evaluate(() => (location.hash = '#lists'));
    const button = page.getByRole('button', { name: 'New list' }).first();
    await button.waitFor({ timeout: 15000 }).catch(() => problems.push(`${label}: no New list button on Lists`));
    await button.click();
    const dialog = phone
      ? page.locator('dialog[open][aria-label="New list"]')
      : page.locator('.mo-editor-side-sheet:not([hidden])').locator('visible=true').filter({ hasText: 'New list' });
    await dialog.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: New list did not open its dialog`));
    if ((await dialog.locator('input[type="checkbox"]').count()) !== 0) problems.push(`${label}: the dialog still has field switches`);
    const state = await page.evaluate(() => {
      const d =
        innerWidth < 600
          ? document.querySelector('dialog[open]')
          : [...document.querySelectorAll('.mo-editor-side-sheet:not([hidden])')].find((x) => x.getClientRects().length > 0);
      const kind = (name) =>
        d.querySelector(`button:is([type="button"],[type="submit"])`) &&
        [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === name);
      const cancel = kind('Cancel');
      const create = kind('Create');
      return {
        focusedInside: !!d.contains(document.activeElement) && document.activeElement !== d,
        cancelBg: cancel && getComputedStyle(cancel).backgroundColor,
        createBg: create && getComputedStyle(create).backgroundColor,
      };
    });
    if (phone) {
      const inside = await page
        .waitForFunction(() => !!document.activeElement?.closest('dialog[open]'), null, { timeout: 3000 })
        .then(
          () => true,
          () => false,
        );
      if (!inside) problems.push(`${label}: the focus is not in the dialog`);
      await checkPinned(page, width, height, label);
    } else if (state.focusedInside) problems.push(`${label}: the side sheet puts the focus on a field or button to begin with`);
    if (!state.cancelBg || !state.createBg) problems.push(`${label}: the dialog lacks Cancel or Create`);
    else if (width >= 600 && state.cancelBg === state.createBg) problems.push(`${label}: Cancel and Create look alike (${state.cancelBg})`);
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      problems.push(`${label}: the dialog scrolls sideways`);
    await dialog.getByLabel('Name').fill('Blog');
    await dialog.getByRole('button', { name: 'Create' }).click();
    await dialog
      .getByText('A list with this name exists. Choose another name.')
      .waitFor({ timeout: 5000 })
      .catch(() => problems.push(`${label}: a taken name was not refused`));
    await dialog.getByLabel('Name').fill('ZZ Fresh list');
    await dialog.getByRole('button', { name: 'Create' }).click();
    await page
      .waitForFunction(() => location.hash === '#list/zz-fresh-list', null, { timeout: 15000 })
      .catch(() => problems.push(`${label}: Create did not open the new list (${'#' + new URL(page.url()).hash})`));
    await page
      .getByText('This list has no fields yet. Add the first one.')
      .waitFor({ timeout: 15000 })
      .catch(() => problems.push(`${label}: the new list's page does not say it has no fields`));
    if (await page.locator('.mo-editor-inline-list-row').locator('visible=true').count())
      problems.push(`${label}: an empty list shows a row`);
    if (commits.length) problems.push(`${label}: Create committed (${commits.length} commits) before the final Save`);
    const pick = async (n, name = 'Body text') => {
      await page
        .getByRole('menuitem', { name })
        .locator('visible=true')
        .first()
        .click()
        .catch(() => problems.push(`${label}: Add field has no ${name} (${n})`));
      await page.waitForTimeout(700);
    };
    await page
      .getByRole('button', { name: 'Add field' })
      .first()
      .click()
      .catch(() => problems.push(`${label}: no Add field on the empty list`));
    await pick(0);
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
    const edit = (
      phone ? page.locator('dialog[open]') : page.locator('.mo-editor-side-sheet:not([hidden])').locator('visible=true')
    ).filter({
      hasText: 'Fields',
    });
    await edit.getByRole('button', { name: 'Add field' }).click();
    await pick(1);
    if ((await edit.locator('input[type="checkbox"]').count()) !== 2)
      problems.push(`${label}: Edit list does not show two fields with a switch each`);
    await edit.locator('[aria-label="Close"]').first().click();
    await page.waitForTimeout(300);
    if (commits.length) problems.push(`${label}: a field was committed before the Save (${commits.length} commits)`);
    const line = await page.evaluate(() => document.body.innerText);
    if (!/Saving…|Saved|Not saved/.test(line)) problems.push(`${label}: no line says whether the waiting version is kept`);
    await page.evaluate(() => (location.hash = '#lists'));
    await page
      .getByRole('button', { name: 'Discard' })
      .waitFor({ timeout: 5000 })
      .catch(() => problems.push(`${label}: leaving the unsaved list did not ask`));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    if (await page.evaluate(() => location.hash !== '#list/zz-fresh-list')) problems.push(`${label}: Esc did not stay on the unsaved list`);
    const save = async () => {
      await page.locator('.mo-editor-save-bar').getByRole('button', { name: /^Save/ }).click();
      await page
        .getByRole('button', { name: 'Cancel' })
        .click({ timeout: 3000 })
        .catch(() => {});
    };
    await save();
    await page
      .waitForFunction(() => !document.querySelector('.mo-editor-save-bar button'), null, { timeout: 15000 })
      .catch(() => problems.push(`${label}: the save bar did not go after Save`));
    if (commits.length !== 1) problems.push(`${label}: the Save made ${commits.length} commits, not one`);
    const made = commits[0]?.changes.find((x) => x.path.endsWith('_list.json'));
    const definition = JSON.parse(decoded(made?.content) || '{}');
    if (definition.fields?.length !== 2 || definition.fields.some((f) => f.kind !== 'text'))
      problems.push(`${label}: the commit does not have the list with both fields (${made?.content})`);
    await page.getByLabel('Add item').first().click();
    await page
      .getByLabel('Body text 2', { exact: true })
      .first()
      .waitFor({ timeout: 15000 })
      .catch(() => problems.push(`${label}: the item page has no second body text`));
    await page.getByLabel('Body text', { exact: true }).first().fill('First line');
    await page.getByLabel('Body text 2', { exact: true }).first().fill('Second line');
    await page.getByRole('button', { name: /^Save/ }).last().click();
    await page.waitForTimeout(1500);
    const entry = commits.flatMap((c) => c.changes).find((x) => /src\/data\/zz-fresh-list\/(?!_)[^/]+\.json$/.test(x.path));
    const saved = JSON.parse(decoded(entry?.content));
    if (saved.text !== 'First line' || saved['text-2'] !== 'Second line')
      problems.push(`${label}: the item was not saved with both body texts (${entry?.content})`);
    await page.evaluate(() => (location.hash = '#list/zz-fresh-list'));
    await page
      .getByText('First line')
      .first()
      .waitFor({ timeout: 10000 })
      .catch(() => problems.push(`${label}: the item does not show in the list`));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      problems.push(`${label}: the list page scrolls sideways with two fields`);
    await page.evaluate(() => (location.hash = '#lists'));
    await page
      .getByText('ZZ Fresh list')
      .first()
      .waitFor({ timeout: 10000 })
      .catch(() => problems.push(`${label}: the new list does not show under Lists`));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) problems.push(`${label}: Lists scrolls sideways`);
    const allPaths = commits.flatMap((c) => c.changes.map((x) => x.path));
    if (!allPaths.some((p) => p.endsWith('src/data/zz-fresh-list/_list.json')))
      problems.push(`${label}: the Save did not commit the definition (${allPaths})`);
    await page.evaluate(() => (location.hash = '#new/pages'));
    await page.waitForSelector('.ProseMirror');
    await page.click('.ProseMirror');
    await page.keyboard.type('Hello');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await pressInsert(page, 'click');
    await page.locator('dialog[open] button', { hasText: 'Show text and images in a list.' }).first().click();
    await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
    await page.keyboard.type('Typed row');
    await pressTool(page, 'Fill from a list');
    const panel = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Dynamic list' }).first();
    await panel.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the dynamic settings did not open`));
    await panel.getByRole('switch', { name: 'Dynamic list' }).click();
    const rows = await openChoices(page, panel);
    if (!(await rows.has('ZZ Fresh list'))) problems.push(`${label}: the new list is not offered under Rows from`);
    await rows.pick('ZZ Fresh list');
    const part = (name) => page.getByRole('button', { name: new RegExp(`^${name}:`) }).first();
    if (phone)
      await page
        .locator('dialog[open] [aria-label="Close"]')
        .first()
        .click()
        .catch(() => {});
    await page.waitForTimeout(400);
    await part('Supporting text')
      .waitFor({ timeout: 8000 })
      .catch(() => problems.push(`${label}: the picked list shows no Supporting text part`));
    const parts = await page.evaluate(() =>
      [...document.querySelectorAll('.mo-editor-inline-list-parts button')].map((b) => b.textContent.trim()),
    );
    if (parts[0] !== 'Label text: Body text' || parts[1] !== 'Supporting text: Body text 2')
      problems.push(`${label}: the parts do not name the list's fields (${parts})`);
    await part('Supporting text').click();
    const field = page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').filter({ hasText: 'Field shown' }).first();
    await field.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the Supporting text choice did not open`));
    const offered = await (await openChoices(page, field)).texts('Field shown');
    if (!offered.includes('Body text') || !offered.includes('Body text 2') || offered.includes('Image'))
      problems.push(`${label}: the Supporting text offers the wrong fields (${offered})`);
    await page.evaluate(() => (location.hash = '#list/zz-fresh-list'));
    await page
      .getByRole('button', { name: 'Discard' })
      .click({ timeout: 3000 })
      .catch(() => {});
    await page.getByRole('button', { name: 'List menu' }).first().waitFor({ timeout: 10000 });
    const before = commits.length;
    await page.getByRole('button', { name: 'List menu' }).first().click();
    await page.getByRole('menuitem', { name: 'Edit list' }).first().click();
    const again = (
      phone ? page.locator('dialog[open]') : page.locator('.mo-editor-side-sheet:not([hidden])').locator('visible=true')
    ).filter({
      hasText: 'Fields',
    });
    await again.getByRole('button', { name: 'Add field' }).click();
    await pick(2, 'Title');
    await again.locator('[aria-label="Close"]').first().click();
    if (commits.length !== before) problems.push(`${label}: adding a field to a saved list committed`);
    await page.getByLabel('Add item').first().click();
    await page.getByLabel('Title', { exact: true }).first().fill('A title');
    await page.getByRole('button', { name: /^Save/ }).last().click();
    await page.waitForTimeout(1500);
    const last = commits.slice(before);
    const paths = last.flatMap((c) => c.changes.map((x) => x.path));
    if (last.length !== 1 || !paths.some((x) => x.endsWith('_list.json')) || !paths.some((x) => /zz-fresh-list\/(?!_)/.test(x)))
      problems.push(`${label}: saving an item did not commit the waiting field with it (${last.length} commits: ${paths})`);
  } finally {
    await page.close();
  }
}

async function checkListRowColors() {
  for (const scheme of ['light', 'dark']) {
    for (const width of [375, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 740 }, colorScheme: scheme, locale: 'en-US' });
      page.on('pageerror', (e) => problems.push(`${width}px list row colours: ${e.message}`));
      await page.goto(`${site}/`);
      const got = await page.evaluate(() => {
        const out = {};
        for (const color of ['surface', 'primary-container', 'secondary-container', 'tertiary-container']) {
          const section = document.createElement('section');
          section.className = 'mo-text-section mo-is-' + color + (color === 'surface' ? '' : ' mo-is-colored');
          section.innerHTML =
            '<div class="mo-prose"><h1>H1</h1><p>Text</p></div><div class="mo-list mo-block-list"><a class="mo-list__item-container" href="#"><span class="mo-list__item-leading mo-list__item-leading-icon"><svg viewBox="0 0 10 10"></svg></span><span class="mo-list__item-content"><span class="mo-list__item-headline">Heading</span><span class="mo-list__item-supporting">Text</span></span><span class="mo-list__item-trailing"><svg viewBox="0 0 10 10"></svg></span></a></div>';
          document.querySelector('main').append(section);
          const c = (sel) => getComputedStyle(section.querySelector(sel)).color;
          out[color] = {
            h1: c('h1'),
            text: c('p'),
            heading: c('.mo-list__item-headline'),
            supporting: c('.mo-list__item-supporting'),
            icon: c('.mo-list__item-leading'),
            chevron: c('.mo-list__item-trailing'),
          };
          section.remove();
        }
        return out;
      });
      const segmented = await page.evaluate(() => {
        const out = {};
        for (const look of [
          'mo-text-section mo-is-surface',
          'mo-text-section mo-is-primary mo-is-colored',
          'mo-text-section mo-is-inverse-surface mo-is-colored',
          'mo-text-section mo-is-surface-container mo-is-colored',
          'mo-footer',
        ]) {
          const area = document.createElement('section');
          area.className = look;
          area.innerHTML =
            '<div class="mo-prose"><ul class="mo-list mo-is-segmented mo-block-list"><li><div class="mo-list__item-container"><span class="mo-list__item-leading mo-list__item-leading-icon"></span><span class="mo-list__item-content"><span class="mo-list__item-headline">Heading</span><span class="mo-list__item-supporting">Text</span><span class="mo-skeleton"></span></span><span class="mo-list__item-leading mo-list__item-leading-icon" data-icon-color="primary"></span><span class="mo-block-accordion__lead" data-icon-color="primary"></span></div></li></ul></div>';
          document.querySelector('main').append(area);
          const style = (sel) => getComputedStyle(area.querySelector(sel));
          out[look] = {
            area: getComputedStyle(area).backgroundColor,
            row: style('li').backgroundColor,
            skeleton: style('.mo-skeleton').backgroundColor,
            text: [
              '.mo-list__item-headline',
              '.mo-list__item-supporting',
              '.mo-list__item-leading',
              '.mo-list__item-leading[data-icon-color]',
              '.mo-block-accordion__lead',
            ]
              .map((sel) => style(sel).color)
              .join(' '),
          };
          area.remove();
        }
        return out;
      });
      const { text } = Object.values(segmented)[0];
      for (const [look, c] of Object.entries(segmented)) {
        if (c.text !== text)
          problems.push(`${width}px ${scheme} segmented row in ${look}: the text and icons are ${c.text}, not the page's ${text}`);
        if ([c.area, c.skeleton].includes(c.row))
          problems.push(`${width}px ${scheme} segmented row in ${look}: the row ${c.row} has the color of its area or of its loading part`);
      }
      for (const [color, c] of Object.entries(got)) {
        if (c.heading !== c.h1 || c.heading !== c.text)
          problems.push(
            `${width}px ${scheme} list row on a ${color} section: the heading is ${c.heading}, the section's heading ${c.h1} and text ${c.text}`,
          );
        if (c.icon !== c.heading || c.chevron !== c.heading || (color !== 'surface' && c.supporting !== c.heading))
          problems.push(
            `${width}px ${scheme} list row on a ${color} section: the icon ${c.icon}, arrow ${c.chevron} or (not on Surface) text ${c.supporting} is not the heading's ${c.heading}`,
          );
      }
      await page.close();
    }
  }
}

async function checkChecklistMarks() {
  const processor = await createMarkdownProcessor({ rehypePlugins: [rehypeChecklist] });
  const list = (await processor.render('- [x] Photos are resized\n- [ ] Pages load fast')).code;
  for (const scheme of ['light', 'dark']) {
    for (const width of [375, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 740 }, colorScheme: scheme, locale: 'en-US' });
      page.on('pageerror', (e) => problems.push(`${width}px ${scheme} check list: ${e.message}`));
      const path = 'src/content/pages/check-list-marks.md';
      const text = ['surface', 'primary-container', 'secondary-container', 'tertiary-container']
        .map(
          (c) =>
            `<div data-section="${c}"></div>\n\n## ${c} section\n\n- [x] Photos are resized for every screen\n- [x] Every page has a Content Security Policy`,
        )
        .join('\n\n');
      await openEditor(page, site, { [path]: `---\ntitle: "Check list marks"\n---\n\n# Check list marks\n\n${text}\n` });
      await page.goto(`${site}/editor/#${path}`);
      await page.waitForSelector('.ProseMirror li[data-item-type="task"]', { timeout: 30_000 });
      const inEditor = await page.evaluate(`(() => { ${ratioOf}
        const out = {};
        for (const list of document.querySelectorAll('.ProseMirror > ul')) {
          const color = list.getAttribute('data-section-color') ?? 'surface';
          out[color] = ratio(getComputedStyle(list.querySelector('li svg')).color, list);
        }
        return out; })()`);
      await page.locator('.ProseMirror > ul').nth(1).scrollIntoViewIfNeeded();
      await page.screenshot({ path: join(shots, `checklist-editor-${scheme}-${width}.png`) });
      if (Object.keys(inEditor).length < 4)
        problems.push(`${width}px ${scheme} check list in the editor: expected 4 section colours, got ${Object.keys(inEditor)}`);
      for (const [color, ratio] of Object.entries(inEditor))
        if (ratio < 3)
          problems.push(
            `${width}px ${scheme} check list in the editor: the check mark on a ${color} section has contrast ${ratio.toFixed(2)}:1, below 3`,
          );
      await page.goto(`${site}/`);
      await page.evaluate((html) => {
        window.checkList = html;
      }, list);
      const onSite = await page.evaluate(`(() => { ${ratioOf}
        const out = {};
        for (const color of ['surface', 'primary-container', 'secondary-container', 'tertiary-container']) {
          const section = document.createElement('section');
          section.className = 'mo-text-section mo-is-' + color + (color === 'surface' ? '' : ' mo-is-colored');
          section.innerHTML = '<div class="mo-prose">' + window.checkList + '</div>';
          document.querySelector('main').append(section);
          out[color] = ratio(getComputedStyle(section.querySelector('li svg')).color, section);
          if (color === 'primary') section.scrollIntoView();
        }
        return out; })()`);
      await page.screenshot({ path: join(shots, `checklist-site-${scheme}-${width}.png`) });
      for (const [color, ratio] of Object.entries(onSite))
        if (ratio < 3)
          problems.push(
            `${width}px ${scheme} check list on the site: the check mark on a ${color} section has contrast ${ratio.toFixed(2)}:1, below 3`,
          );
      const places = await page.evaluate(() => {
        const middle = (box) => box.top + box.height / 2;
        return ['mo-prose', 'mo-footer__text', 'mo-block-accordion__answer'].map((place) => {
          const text = document.createElement('div');
          text.className = place;
          text.innerHTML = window.checkList;
          document.querySelector('main').append(text);
          const mark = text.querySelector('li svg').getBoundingClientRect();
          const words = document.createRange();
          words.selectNodeContents(text.querySelector('li'));
          const line = [...words.getClientRects()].at(-1);
          return {
            place,
            off: Math.abs(middle(mark) - middle(line)),
            beside: mark.right <= line.left && mark.left >= text.getBoundingClientRect().left,
          };
        });
      });
      for (const { place, off, beside } of places)
        if (off > 1 || !beside)
          problems.push(
            `${width}px ${scheme} check list in .${place}: the check mark is ${off.toFixed(1)}px off the middle of its text, before it and inside the text's edge: ${beside}`,
          );
      await page.close();
    }
  }
}

async function checkExpandList(width, height) {
  const label = `${width}px List expand`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const list = page.locator('ul.mo-list.mo-is-expand.mo-is-segmented:has(> li:nth-child(2))').first();
  if (!(await list.count())) {
    problems.push(`${label}: no segmented List with expand and two items on the Blocks pages`);
    return page.close();
  }
  await list.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const items = list.locator(':scope > li > details.mo-list__item-expand');
  const first = items.nth(0);
  const second = items.nth(1);
  const look = (item) =>
    item.evaluate((d) => {
      const sum = d.querySelector(':scope > summary.mo-list__item-container');
      const icon = sum?.querySelector('.mo-list__item-expand-icon');
      const head = sum?.querySelector('.mo-list__item-headline');
      const box = sum?.getBoundingClientRect();
      return {
        summary: !!sum,
        height: box?.height ?? 0,
        iconBg: icon ? getComputedStyle(icon).backgroundColor : '',
        iconRotate: icon ? getComputedStyle(icon.querySelector('svg')).rotate : '',
        headColor: head ? getComputedStyle(head).color : '',
        hasBody: !!d.querySelector(':scope > .mo-list__item-expand-body'),
        open: d.open,
      };
    });
  const closed = await look(first);
  if (!closed.summary || !closed.hasBody) problems.push(`${label}: an item has no summary or no body`);
  if (closed.height < 48) problems.push(`${label}: an item is ${closed.height}px tall, should be 48px or more`);
  if (closed.iconBg !== 'rgba(0, 0, 0, 0)') problems.push(`${label}: the closed caret has a container (${closed.iconBg})`);
  const radius = await list.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  if (radius !== '16px') problems.push(`${label}: the list's corner is ${radius}, should be 16px`);
  await first.locator('summary').click();
  await page.waitForTimeout(700);
  const open = await look(first);
  if (!open.open) problems.push(`${label}: a tap on the item does not open it`);
  if (open.iconBg === 'rgba(0, 0, 0, 0)') problems.push(`${label}: the open caret has no container`);
  if (open.iconRotate === 'none' || !/180|3\.14/.test(open.iconRotate))
    problems.push(`${label}: the open caret has not turned over (${open.iconRotate})`);
  if (open.headColor !== closed.headColor)
    problems.push(`${label}: the headline changes colour when open (${closed.headColor} to ${open.headColor})`);
  await second.locator('summary').focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(700);
  if (!(await look(second)).open || (await look(first)).open)
    problems.push(`${label}: Space on the second item does not open it and close the first`);
  const ring = await second.locator('summary').evaluate((el) => getComputedStyle(el).outlineWidth);
  if (ring !== '3px') problems.push(`${label}: the focus ring is ${ring}, should be 3px`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) problems.push(`${label}: the page scrolls sideways`);
  console.log(`${label}: ${JSON.stringify({ closed, open })}`);
  await page.close();
}

async function checkSectionsOnLoad(width, height) {
  const saved = ['pages', 'blog'].flatMap((list) => {
    const dir = `src/content/${list}`;
    const first = existsSync(dir)
      ? readdirSync(dir)
          .filter((f) => f.endsWith('.md'))
          .sort()[0]
      : undefined;
    return first ? [`#${dir}/${first}`] : [];
  });
  for (const hash of ['#new/pages', '#new/blog', ...saved]) {
    const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${width}px ${hash} sections on load: ${e.message}`));
    await openEditor(page, site);
    await page.evaluate((h) => (location.hash = h), hash);
    await page.waitForSelector('.ProseMirror', { timeout: 15000 });
    await page.waitForTimeout(300);
    const sections = await page.$$eval('section[data-fold-section]', (els) =>
      els.map((el) => {
        const head = document.getElementById(el.getAttribute('aria-labelledby') ?? '');
        const button = el.querySelector(':scope > ul.mo-is-expand button[aria-expanded]');
        return {
          title: head?.textContent.trim() ?? '',
          button: !!button,
          open: button ? button.getAttribute('aria-expanded') === 'true' : true,
        };
      }),
    );
    const content = sections.find((s) => s.title === 'Content');
    if (!content) problems.push(`${width}px ${hash} sections on load: no "Content" section`);
    else {
      if (content.button) problems.push(`${width}px ${hash} sections on load: "Content" can be folded`);
      if (!content.open) problems.push(`${width}px ${hash} sections on load: "Content" is not open`);
    }
    const others = sections.filter((s) => s.title !== 'Content');
    if (!others.length) problems.push(`${width}px ${hash} sections on load: no other sections`);
    for (const s of others) if (s.open) problems.push(`${width}px ${hash} sections on load: "${s.title}" is open, should be folded`);
    console.log(`${width}px ${hash} sections on load: ${JSON.stringify(sections.map((s) => [s.title, s.open]))}`);
    await page.close();
  }
}

async function checkListButtonsRow(width) {
  const label = `${width}px list buttons row`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-lists.md')))
    return void console.log(`${label}: skipped, the site has no Lists page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 800 : 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const response = await page.goto(`${site}/blocks/lists/`).catch(() => null);
  if (!response || response.status() >= 400) {
    problems.push(`${label}: the demo's Lists page (/blocks/lists/) did not open`);
    return page.close();
  }
  const row = page.locator('.mo-list__more-actions:has(.mo-list__more-button ~ .mo-block-list__button)').first();
  if (!(await row.count())) {
    problems.push(`${label}: no list with a row limit has both Show more and a text button under it`);
    return page.close();
  }
  await row.scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.mo-list__more[data-cut]'), null, { timeout: 10_000 }).catch(() => {});
  const got = await row.evaluate((el) => {
    const [a, b] = [...el.children].map((c) => {
      const box = c.getBoundingClientRect();
      const css = getComputedStyle(c);
      return { top: box.top, left: box.left, right: box.right, mt: css.marginTop, mb: css.marginBottom, shown: css.display !== 'none' };
    });
    const css = getComputedStyle(el);
    const narrow = el.cloneNode(true);
    narrow.style.width = '120px';
    narrow.style.position = 'absolute';
    el.parentElement.append(narrow);
    const [na, nb] = [...narrow.children].map((c) => c.getBoundingClientRect().top);
    narrow.remove();
    return { a, b, display: css.display, wrap: css.flexWrap, na, nb };
  });
  if (got.display !== 'flex') problems.push(`${label}: the buttons' row is ${got.display}, not a flex row`);
  if (!got.a.shown || !got.b) problems.push(`${label}: Show more or the text button is not shown while the list is cut`);
  else {
    if (Math.abs(got.a.top - got.b.top) > 1) problems.push(`${label}: the buttons are not on one row (tops ${got.a.top} and ${got.b.top})`);
    if (got.b.left < got.a.right - 0.5) problems.push(`${label}: the buttons overlap (${got.a.right} and ${got.b.left})`);
    for (const [name, c] of [
      ['Show more', got.a],
      ['the text button', got.b],
    ])
      if (c.mt !== '0px' || c.mb !== '0px') problems.push(`${label}: ${name} has its own space around it (${c.mt} above, ${c.mb} below)`);
  }
  if (got.wrap !== 'wrap') problems.push(`${label}: the buttons' row is ${got.wrap}, so a narrow screen cannot wrap it`);
  if (!(got.nb > got.na + 1)) problems.push(`${label}: in 120 px the second button stays on the first one's row (${got.na}, ${got.nb})`);
  const more = page.locator('.mo-list__more:has([data-list-extra] > .mo-list__item-container)').first();
  if (!(await more.count())) problems.push(`${label}: no plain list with a row limit`);
  else {
    await more.locator('[data-list-extra] > .mo-list__item-container').evaluateAll((rows) =>
      rows.forEach((row) => {
        const link = Object.assign(document.createElement('a'), { href: '#', className: row.className });
        link.append(...row.childNodes);
        row.replaceWith(link);
      }),
    );
    await more.locator('.mo-list__more-button button').focus();
    await page.keyboard.press('Enter');
    const on = await more.evaluate((el) => el.querySelector('[data-list-extra] > a') === document.activeElement);
    if (!on) problems.push(`${label}: Show more does not move the keyboard to the first new row, a link`);
  }
  await page.close();
}

async function checkOpenPlainExpand(width) {
  const label = `${width}px open plain expand item`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-lists.md')))
    return void console.log(`${label}: skipped, the site has no Lists page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 800 : 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const response = await page.goto(`${site}/blocks/lists/`).catch(() => null);
  if (!response || response.status() >= 400) {
    problems.push(`${label}: the demo's Lists page (/blocks/lists/) did not open`);
    return page.close();
  }
  const plain = page.locator('.mo-block-accordion:not(.mo-is-segmented):has(> li:nth-child(3))').first();
  if (!(await plain.count())) {
    problems.push(`${label}: no plain Expandable list with three items on the Lists page`);
    return page.close();
  }
  await animationsSettled(page);
  const segmentedSurface = await page.evaluate(() => {
    const li = document.querySelector('.mo-is-expand.mo-is-segmented > li');
    return li ? getComputedStyle(li).backgroundColor : null;
  });
  const items = plain.locator(':scope > li > details.mo-list__item-expand');
  await items.nth(1).scrollIntoViewIfNeeded();
  await items.nth(1).locator('summary').click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(700);
  const got = await plain.evaluate((el) => {
    const css = (e) => getComputedStyle(e);
    return [...el.children].map((li) => ({
      open: li.firstElementChild.open,
      bg: css(li).backgroundColor,
      line: css(li).borderTopColor,
      shadow: css(li).boxShadow,
    }));
  });
  const clear = 'rgba(0, 0, 0, 0)';
  got.forEach((li, i) => {
    if (li.open && li.bg !== segmentedSurface)
      problems.push(`${label}: the open item's surface is ${li.bg}, not the segmented design's ${segmentedSurface}`);
    if (!li.open && li.bg !== clear) problems.push(`${label}: closed item ${i + 1} has a surface (${li.bg})`);
    if (li.open && li.line !== clear) problems.push(`${label}: the open item has a line above it (${li.line})`);
    if (li.open && !li.shadow.includes(segmentedSurface.replace('rgb(', '').replace(')', '')))
      problems.push(`${label}: the open item does not cover the line of the item under it (${li.shadow})`);
  });
  if (!got.some((li) => li.open)) problems.push(`${label}: a tap on an item does not open it`);
  await page.close();
}

async function checkListColumnsLook(width) {
  const label = `${width}px lists in columns`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-lists.md')))
    return void console.log(`${label}: skipped, the site has no Lists page, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const response = await page.goto(`${site}/blocks/lists/`).catch(() => null);
  if (!response || response.status() >= 400) {
    problems.push(`${label}: the demo's Lists page (/blocks/lists/) did not open`);
    return page.close();
  }
  await animationsSettled(page);
  const columns = await page.evaluate(() => {
    const list = document.querySelector('.mo-is-segmented.mo-block-list:has(> li:nth-child(3)[style*="grid-column"])');
    if (!list) return null;
    const css = getComputedStyle(list);
    const radii = (li) => {
      const {
        borderTopLeftRadius: a,
        borderTopRightRadius: b,
        borderBottomRightRadius: c,
        borderBottomLeftRadius: d,
      } = getComputedStyle(li);
      return [a, b, c, d];
    };
    const wide = document.querySelector('.mo-block-list:not(.mo-list__more *, .mo-footer *)').parentElement.clientWidth;
    const uneven = [...document.querySelectorAll('.mo-is-segmented:is(.mo-block-list, .mo-block-accordion)')].some((ul) => {
      const boxes = [...ul.children].map((li) => li.getBoundingClientRect());
      return boxes.some((a) => boxes.some((b) => a.top === b.top && Math.abs(a.bottom - b.bottom) > 0.5));
    });
    const low = [
      ...document.querySelectorAll(
        '.mo-is-segmented.mo-block-list .mo-list__item-leading:not(.mo-list__item-leading-image, .mo-list__item-leading-video)',
      ),
    ].some((el) => Math.abs(el.getBoundingClientRect().top - el.nextElementSibling.getBoundingClientRect().top) > 2);
    return {
      list: [css.borderRadius, css.overflow],
      first: radii(list.firstElementChild),
      last: radii(list.lastElementChild),
      wide,
      cut: [...document.querySelectorAll('.mo-list__more')].map((el) => el.clientWidth),
      uneven,
      low,
    };
  });
  if (!columns) problems.push(`${label}: no segmented List with three rows and a columnSpan`);
  else {
    if (`${columns.list}` !== '16px,clip')
      problems.push(`${label}: the segmented List's own corners are ${columns.list}, not 16px and clipped`);
    if (`${columns.first}` !== '16px,4px,4px,4px') problems.push(`${label}: the first item's corners are ${columns.first}`);
    if (`${columns.last}` !== '4px,4px,16px,4px') problems.push(`${label}: the last item's corners are ${columns.last}`);
    if (!columns.cut.length || columns.cut.some((w) => w !== columns.wide))
      problems.push(`${label}: a list with Show more is ${columns.cut.join(', ')}px wide, not the page's ${columns.wide}px`);
    if (columns.uneven) problems.push(`${label}: the items in a row of a segmented list end at different heights`);
    if (columns.low) problems.push(`${label}: a text does not start beside its icon in a segmented list`);
  }
  const plain = page.locator('.mo-block-accordion:not(.mo-is-segmented):has(> li:nth-child(3))').first();
  if (!(await plain.count())) problems.push(`${label}: no plain Expandable list with three items`);
  else {
    await plain.scrollIntoViewIfNeeded();
    await plain.locator(':scope > li > details > summary').nth(0).click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(700);
    const got = await plain.evaluate((el) => {
      const items = [...el.children];
      const tops = items.map((li) => Math.round(li.getBoundingClientRect().top));
      const first = tops.filter((t) => t === tops[0]).length;
      const css = (li) => getComputedStyle(li);
      return {
        clip: css(el).clipPath,
        firstRow: items.slice(0, first).map((li) => css(li).borderTopWidth),
        openLine: css(items[0]).borderTopColor,
        openShadow: css(items[0]).boxShadow,
      };
    });
    if (!got.clip || got.clip === 'none') problems.push(`${label}: the plain Expandable list does not hide the dividers of its first row`);
    if (got.openLine !== 'rgba(0, 0, 0, 0)') problems.push(`${label}: the open item has a line above it (${got.openLine})`);
    if (!got.openShadow || got.openShadow === 'none') problems.push(`${label}: the open item does not cover the line of the item under it`);
  }
  await page.close();
}

async function checkListItemLines(width, height) {
  const label = `${width}px list item lines`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const measure = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('main .mo-list__item-container, main li > .mo-list__item-container')].flatMap((el) => {
        const box = el.getBoundingClientRect();
        if (!box.height || !box.width) return [];
        const name = (el.querySelector('.mo-list__item-headline')?.textContent || el.textContent || '').trim().slice(0, 30);
        const supporting = el.querySelector('.mo-list__item-supporting');
        const mid = (n) => {
          const r = n?.getBoundingClientRect();
          return r && r.height ? r.top + r.height / 2 - box.top : null;
        };
        const headline = el.querySelector('.mo-list__item-headline');
        const lead = [...el.querySelectorAll(':scope > .mo-list__item-trailing, :scope > .mo-list__item-trailing-supporting')][0];
        const icon = lead?.querySelector('svg, [data-icon]') || lead;
        const oneLineBox = parseFloat(getComputedStyle(el).minHeight);
        return [
          {
            name,
            height: box.height,
            oneLineBox,
            supporting: supporting ? supporting.innerText : null,
            twoLineClass: el.classList.contains('mo-list__item-two-line'),
            headline: mid(headline),
            trailing: mid(icon),
          },
        ];
      }),
    );
  for (const hash of ['#settings', '#list/pages', '#list/blog']) {
    await page.evaluate((h) => (location.hash = h), hash);
    await page.waitForSelector('main .mo-list__item-container', { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const rows = await measure();
    if (!rows.length) {
      problems.push(`${label}: ${hash} has no list items to measure`);
      continue;
    }
    for (const r of rows) {
      const where = `${label}, ${hash}, "${r.name}"`;
      const blank = r.supporting !== null && r.supporting.replace(/\s/g, '') === '';
      if (blank) problems.push(`${where}: has an empty supporting text (${JSON.stringify(r.supporting)}): an empty second line`);
      const two = r.supporting !== null && !blank;
      if (!two) {
        if (Math.abs(r.height - 56) > 0.5) problems.push(`${where}: a one-line item is ${r.height} dp, not 56`);
        if (r.headline != null && Math.abs(r.headline - r.height / 2) > 1)
          problems.push(`${where}: its headline is ${r.headline - r.height / 2} dp from the middle`);
        if (r.trailing != null && Math.abs(r.trailing - r.height / 2) > 1)
          problems.push(`${where}: its trailing icon or count is ${r.trailing - r.height / 2} dp from the middle`);
      } else {
        if (r.height < 72 - 0.5) problems.push(`${where}: a two-line item is ${r.height} dp, not at least 72`);
        if (r.trailing != null && Math.abs(r.trailing - r.height / 2) > 1)
          problems.push(`${where}: its trailing icon or count is ${r.trailing - r.height / 2} dp from the middle`);
      }
    }
  }
  await page.close();
}

async function checkPageRowsList(width, height) {
  const label = `${width}px pages and posts rows`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const child = { name: 'Check child', url: '/privacy-policy/' };
  const links = {
    main: 'menu',
    menus: { menu: { name: 'Main menu', items: [{ name: 'Check parent', url: '/contact/', hasPart: [child] }] } },
  };
  await page.route(`${site}/api/content/documents`, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(links) }));
  await page.reload();
  for (const hash of ['#list/pages', '#list/blog']) {
    await page.evaluate((h) => (location.hash = h), hash);
    await page.waitForSelector('main .mo-editor-section .mo-list__item-container', { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(1000);
    const { lists, rows } = await page.evaluate(() => ({
      lists: [...document.querySelectorAll('main .mo-editor-section > ul')].map((ul) => {
        const s = getComputedStyle(ul);
        const items = [...ul.children];
        const first = items[0] && getComputedStyle(items[0]);
        const last = items.at(-1) && getComputedStyle(items.at(-1));
        return {
          segmented: ul.classList.contains('mo-is-segmented'),
          divided: ul.classList.contains('mo-list__dividers-middle-inset'),
          gap: parseFloat(s.rowGap) || 0,
          count: items.length,
          topOuter: first ? parseFloat(first.borderTopLeftRadius) : null,
          topInner: first && items.length > 1 ? parseFloat(first.borderBottomLeftRadius) : null,
          bottomOuter: last ? parseFloat(last.borderBottomLeftRadius) : null,
          bottomInner: last && items.length > 1 ? parseFloat(last.borderTopLeftRadius) : null,
        };
      }),
      rows: [...document.querySelectorAll('main .mo-editor-section .mo-list__item-container')].map((el) => {
        const img = el.querySelector('.mo-list__item-leading-image .mo-list__item-image');
        const box = img?.getBoundingClientRect();
        const li = el.closest('li');
        const lead = el.querySelector('.mo-list__item-leading-icon');
        return {
          icon: !!lead?.querySelector('svg'),
          letters: (() => {
            const a = el.querySelector('.mo-avatar-placeholder');
            const b = a?.getBoundingClientRect();
            const c = a && getComputedStyle(a);
            return a
              ? { w: Math.round(b.width), h: Math.round(b.height), text: (a.textContent || '').trim(), bg: c.backgroundColor, ink: c.color }
              : null;
          })(),
          tile: !!el.querySelector('.mo-list__item-image-placeholder'),
          name: (el.querySelector('.mo-list__item-headline')?.textContent || '').trim(),
          href: el.getAttribute('href') || '',
          img: box ? { w: Math.round(box.width), h: Math.round(box.height), radius: getComputedStyle(img).borderTopLeftRadius } : null,
          supporting:
            (el.querySelector('.mo-editor-library-under-status') ?? el.querySelector('.mo-list__item-supporting'))?.textContent?.trim() ??
            '',
          icons: [...el.querySelectorAll('[role="img"][aria-label]')].map((i) => i.getAttribute('aria-label')),
          divider:
            li && li.previousElementSibling
              ? (() => {
                  const b = getComputedStyle(li, '::before');
                  return b.content !== 'none' && b.borderTopWidth !== '0px' && b.borderTopColor !== 'rgba(0, 0, 0, 0)';
                })()
              : false,
        };
      }),
    }));
    if (!rows.length) {
      problems.push(`${label}: ${hash} has no rows`);
      continue;
    }
    for (const ul of lists) {
      if (!ul.segmented || ul.divided)
        problems.push(`${label}, ${hash}: list is not segmented (segmented=${ul.segmented}, divided=${ul.divided})`);
      if (Math.abs(ul.gap - 2) > 0.5) problems.push(`${label}, ${hash}: segmented list gap is ${ul.gap} px, not 2`);
      if (ul.topOuter != null && Math.abs(ul.topOuter - 16) > 0.5)
        problems.push(`${label}, ${hash}: segmented list top outer radius is ${ul.topOuter} px, not 16`);
      if (ul.bottomOuter != null && Math.abs(ul.bottomOuter - 16) > 0.5)
        problems.push(`${label}, ${hash}: segmented list bottom outer radius is ${ul.bottomOuter} px, not 16`);
      if (ul.topInner != null && Math.abs(ul.topInner - 4) > 0.5)
        problems.push(`${label}, ${hash}: segmented list inner radius is ${ul.topInner} px, not 4`);
      if (ul.bottomInner != null && Math.abs(ul.bottomInner - 4) > 0.5)
        problems.push(`${label}, ${hash}: segmented list bottom inner radius is ${ul.bottomInner} px, not 4`);
    }
    const looks = new Set(rows.filter((r) => r.letters).map((r) => `${r.letters.bg} / ${r.letters.ink}`));
    if (looks.size > 1) problems.push(`${label}: ${hash} letters avatars have ${looks.size} different colours (${[...looks].join('; ')})`);
    const links = rows.map((r) => r.href).filter(Boolean);
    if (new Set(links).size !== links.length) problems.push(`${label}: ${hash} lists a page or post twice (${links.join(', ')})`);
    for (const r of rows) {
      const where = `${label}, ${hash}, "${r.name}"`;
      if (r.tile) problems.push(`${where}: has a grey placeholder tile`);
      if (!r.img && !r.icon && !r.letters) problems.push(`${where}: has neither a square image nor the kind icon nor its first letters`);
      if (r.letters && (r.letters.w !== 56 || r.letters.h !== 56))
        problems.push(`${where}: its letters are ${r.letters.w} x ${r.letters.h}, not 56 x 56`);
      if (r.letters && !/^\S{1,2}$/u.test(r.letters.text))
        problems.push(`${where}: its letters are "${r.letters.text}", not one or two characters`);
      if (r.img) {
        if (r.img.w !== r.img.h) problems.push(`${where}: its image is ${r.img.w} x ${r.img.h}, not square`);
        if (r.img.radius !== '8px') problems.push(`${where}: its image corner is ${r.img.radius}, not 8px`);
      }
      if (!/^(Published|Draft|Scheduled)/.test(r.supporting))
        problems.push(`${where}: the line under it names no version (${JSON.stringify(r.supporting)})`);
      if (r.icons.some((n) => n !== 'Hidden')) problems.push(`${where}: has a trailing icon that is not Hidden (${r.icons.join(', ')})`);
      if (r.divider) problems.push(`${where}: draws a divider above it in a segmented list`);
    }
  }
  await page.evaluate(() => (location.hash = '#list/pages'));
  await page.waitForTimeout(1000);
  for (const toggle of await page.$$('main button[aria-expanded]')) {
    const name = (await toggle.getAttribute('aria-label')) || '';
    if (!/^Show subpages of /.test(name)) continue;
    await toggle.click();
    const now = await toggle.getAttribute('aria-expanded');
    const after = (await toggle.getAttribute('aria-label')) || '';
    if (now !== 'true' || !/^Hide subpages of /.test(after))
      problems.push(`${label}: "${name}" does not open to "Hide subpages of …" (${now}, ${after})`);
    break;
  }
  const asMenu = page.getByRole('button', { name: 'Show as menu' });
  if (await asMenu.count()) await asMenu.first().click();
  await page.waitForTimeout(500);
  const parentToggle = await page.$('main button[aria-expanded="false"][aria-label^="Show subpages of "]');
  if (!parentToggle) problems.push(`${label}: the menu tree has no page with subpages to open`);
  else {
    await parentToggle.click();
    await page.waitForTimeout(500);
    const edges = await page.evaluate(() => {
      const left = (el) => el.querySelector('.mo-list__item-leading')?.getBoundingClientRect().left ?? null;
      const open = document.querySelector('main button[aria-expanded="true"][aria-label^="Hide subpages of "]');
      const parent = open?.closest('li')?.querySelector('.mo-list__item-container');
      const kids = [...(open?.closest('li')?.parentElement?.children ?? [])]
        .map((li) => li.querySelector('.mo-list__item-container'))
        .filter((c) => c && c !== parent && left(c) > left(parent) - 1 && left(c) !== null);
      const plainLists = [...document.querySelectorAll('main .mo-editor-section > ul')].filter(
        (ul) => !ul.classList.contains('mo-is-segmented') || ul.classList.contains('mo-list__dividers-middle-inset'),
      ).length;
      return parent ? { parent: left(parent), child: kids.length ? left(kids[0]) : null, plainLists } : null;
    });
    if (edges?.plainLists) problems.push(`${label}: in the menu tree ${edges.plainLists} list(s) are not segmented`);
    if (!edges || edges.child == null) problems.push(`${label}: no subpage row shows under the opened page`);
    else if (Math.abs(edges.child - edges.parent - 20) > 1)
      problems.push(`${label}: a subpage's leading edge is ${edges.child - edges.parent} dp right of its parent's, not 20`);
  }
  await page.evaluate(() => (location.hash = '#list/pages'));
  await page.waitForSelector('main .mo-editor-section .mo-list__item-container', { state: 'attached', timeout: 30_000 }).catch(() => {});
  await page
    .getByRole('button', { name: 'Show as a list' })
    .click({ timeout: 3000 })
    .catch(() => {});
  await page
    .getByRole('button', { name: /show seo rating|google/i })
    .first()
    .click()
    .catch(() => problems.push(`${label}: no Google button in the pages list`));
  const ring = page.locator('main .mo-editor-score-ring').first();
  if (
    await ring.waitFor({ state: 'attached', timeout: 10_000 }).then(
      () => true,
      () => false,
    )
  ) {
    await ring.click();
    await page.waitForTimeout(2000);
    const top = await page.evaluate(() => {
      const h = [...document.querySelectorAll('main h2, main summary, main button')].find((e) =>
        /^Search engines/.test(e.textContent.trim()),
      );
      return h ? h.getBoundingClientRect().top : null;
    });
    if (top == null || top < 0 || top > height / 2)
      problems.push(
        `${label}: a tap on a score ring does not open the page at "Search engines" (its heading is at ${top == null ? 'nowhere' : Math.round(top)} px of ${height})`,
      );
  } else problems.push(`${label}: no score ring shows with the Google button on`);
  await page.close();
}

async function checkStoreGalleryRing(width, height, scheme) {
  const label = `${width}px ${scheme} store gallery ring`;
  const phone = width < 600;
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    colorScheme: scheme,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#appearance/theme-store'));
  const row = (name) => page.locator('main .mo-list__item-container', { hasText: name }).first();
  try {
    await row('Scored theme').waitFor({ timeout: 30_000 });
  } catch {
    problems.push(`${label}: the fixture's scored theme is not in the gallery`);
    return void (await context.close());
  }
  const ringOf = (name) =>
    row(name).evaluate((el) => {
      const ring = el.querySelector('.mo-editor-score-ring');
      if (!ring) return null;
      const bar = ring.querySelector('[role=progressbar]');
      const svg = ring.querySelector('svg');
      const box = svg.getBoundingClientRect();
      const view = svg.viewBox.baseVal;
      const scale = view && view.width ? box.width / view.width : 1;
      const stroke = (part) => {
        const circle = svg.querySelector(`.mo-circular-progress-indicator__${part}`);
        return circle ? parseFloat(getComputedStyle(circle).strokeWidth) * scale : null;
      };
      return {
        now: bar?.getAttribute('aria-valuenow'),
        shown: ring.querySelector('.mo-editor-score-ring-value')?.textContent?.trim(),
        size: box.width,
        active: stroke('active'),
        track: stroke('track'),
      };
    });
  const scored = await ringOf('Scored theme');
  if (!scored) problems.push(`${label}: the theme with a score shows no ring`);
  else {
    if (scored.now !== '87' || scored.shown !== '87')
      problems.push(`${label}: the ring shows ${scored.shown} (value ${scored.now}), not its score 87`);
    for (const part of ['active', 'track'])
      if (scored[part] == null || Math.abs(scored[part] - 4) > 0.5)
        problems.push(
          `${label}: the ring's ${part} stroke is ${scored[part]?.toFixed(2)} px at a size of ${scored.size} px, not 4 px (M3: 4dp)`,
        );
  }
  if (await ringOf('Unscored theme').catch(() => 'missing'))
    problems.push(`${label}: the theme without a score shows a ring (or is missing)`);
  await context.close();
}

export function register(unit) {
  for (const [w, h] of [
    [390, 844],
    [1280, 900],
  ])
    unit(`checkPageRowsList ${w}`, () => checkPageRowsList(w, h));
  for (const [w, h] of [
    [390, 844],
    [1280, 900],
  ])
    unit(`checkListItemLines ${w}`, () => checkListItemLines(w, h));
  for (const block of liveLists)
    for (const w of [375, 1280]) unit(`checkLiveList ${w} ${block.name}`, () => checkLiveList(w, w < 600 ? 740 : 900, block));
  for (const w of [375, 768, 1280]) unit(`checkListLeftEdge ${w}`, () => checkListLeftEdge(w));
  for (const w of [900, 1280]) unit(`checkListColumnsLook ${w}`, () => checkListColumnsLook(w));
  for (const w of [375, 768, 1280]) unit(`checkListButtonsRow ${w}`, () => checkListButtonsRow(w));
  for (const w of [375, 768, 1280]) unit(`checkOpenPlainExpand ${w}`, () => checkOpenPlainExpand(w));
  for (const w of [375, 768, 1280]) unit(`checkChevronRows ${w}`, () => checkChevronRows(w));
  for (const w of [768, 1280]) unit(`checkChevronUnderHoverRow ${w}`, () => checkChevronUnderHoverRow(w));
  for (const [w, h] of [
    [390, 844],
    [1280, 900],
  ])
    for (const scheme of ['light', 'dark']) unit(`checkStoreGalleryRing ${w} ${scheme}`, () => checkStoreGalleryRing(w, h, scheme));
  unit('checkListRowColors', () => checkListRowColors());
  unit('checkDynamicList 375', () => checkDynamicList(375, 740));
  unit('checkDynamicList 1280', () => checkDynamicList(1280, 900));
  unit('checkDynamicSwitch 375', () => checkDynamicSwitch(375, 740));
  unit('checkDynamicSwitch 1280', () => checkDynamicSwitch(1280, 900));
  unit('checkDynamicSwitchStored 1280', () => checkDynamicSwitchStored(1280, 900));
  unit('checkDynamicPicker 375', () => checkDynamicPicker(375, 740));
  unit('checkDynamicPicker 1280', () => checkDynamicPicker(1280, 900));
  unit('checkOwnList 375', () => checkOwnList(375, 740));
  unit('checkListMenuOpens 375 touch', () => checkListMenuOpens(375, 740, true));
  unit('checkListMenuOpens 768', () => checkListMenuOpens(768, 900, false));
  unit('checkListMenuOpens 1280', () => checkListMenuOpens(1280, 900, false));
  unit('checkOwnList 1280', () => checkOwnList(1280, 900));
  unit('checkChecklistMarks', () => checkChecklistMarks());
  for (const [width, height] of [
    [375, 800],
    [1280, 900],
  ]) {
    unit(`checkExpandList ${width}`, () => checkExpandList(width, height));
    unit(`checkSectionsOnLoad ${width}`, () => checkSectionsOnLoad(width, height));
  }
  for (const w of [375, 1280]) unit(`checkListMarkers ${w}`, () => checkListMarkers(w));
  for (const w of [390, 1280]) unit(`checkListDividerInset ${w}`, () => checkListDividerInset(w));
  for (const w of [375, 768, 1280]) unit(`checkListColumns ${w}`, () => checkListColumns(w));
  for (const w of [375, 1280]) unit(`checkListsAndBlocks ${w}`, () => checkListsAndBlocks(w));
}

async function checkListDividerInset(width) {
  const touch = width < 600;
  for (const dir of ['ltr', 'rtl']) {
    for (const scheme of ['light', 'dark']) {
      const label = `${width}px ${dir} ${scheme} list divider inset`;
      const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, colorScheme: scheme });
      page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
      await openEditor(page, site);
      await page.evaluate((d) => {
        document.documentElement.dir = d;
        location.hash = '#developer/parts/ui';
      }, dir);
      await page
        .waitForSelector('ul.mo-list__dividers-inset', { timeout: 30_000 })
        .catch(() => problems.push(`${label}: no inset list on the parts page`));
      await page.waitForTimeout(300);
      const lists = await page.evaluate(() =>
        ['inset', 'middle-inset'].map((kind) => {
          const ul = document.querySelector(`ul.mo-list__dividers-${kind}`);
          const li = ul?.querySelectorAll(':scope > li')[1];
          if (!li) return { kind, missing: true };
          const line = getComputedStyle(li, '::before');
          const rtl = getComputedStyle(ul).direction === 'rtl';
          const box = li.getBoundingClientRect();
          const left = parseFloat(rtl ? line.marginRight : line.marginLeft);
          const right = parseFloat(rtl ? line.marginLeft : line.marginRight);
          return { kind, rtl, start: left, end: right, width: box.width };
        }),
      );
      for (const l of lists) {
        if (l.missing) problems.push(`${label}: no ${l.kind} list item to measure`);
        else if (l.rtl !== (dir === 'rtl')) problems.push(`${label}: the ${l.kind} list does not read ${dir}`);
        else if (Math.abs(l.start - 16) > 1 || Math.abs(l.end - 24) > 1)
          problems.push(`${label}: the ${l.kind} divider is ${l.start} px from the start and ${l.end} px from the end, not 16 and 24`);
      }
      await page.close();
    }
  }
}
