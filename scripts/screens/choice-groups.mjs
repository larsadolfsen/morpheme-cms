import { openEditor } from '../built-site.mjs';
import { block, browser, enApps, problems, site } from './support/context.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { pressTool, rowButton, toBlock } from './support/shared.mjs';

function choiceGroupsIn(root) {
  return [...root.querySelectorAll('.mo-choice-group')]
    .filter((g) => g.getClientRects().length > 0)
    .map((g) => {
      const form = g.dataset.form;
      const visible =
        form === 'buttons' ? g.querySelector(':scope > .mo-choice-group__buttons') : g.querySelector(':scope > .mo-choice-group__list');
      const items = form === 'buttons' ? [...visible.children] : [...visible.querySelectorAll('.mo-list__item-container')];
      const boxes = items.map((el) => el.getBoundingClientRect());
      const overlap = boxes.some((a, i) =>
        boxes.some((b, j) => j > i && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5),
      );
      const labels =
        form === 'buttons'
          ? items.map((b) => b.querySelector('.mo-choice-group__label'))
          : items.map((r) => r.querySelector('.mo-list__item-headline'));
      const clipped = labels
        .filter((l) => l && !l.classList.contains('mo-choice-group__label-hidden') && l.scrollWidth > l.clientWidth + 0.5)
        .map((l) => l.textContent);
      const measured = [...g.querySelectorAll(':scope > .mo-choice-group__measure > *')].map((b) => b.getBoundingClientRect().width);
      const row = g.querySelector(':scope > .mo-choice-group__measure');
      const room = row ? row.getBoundingClientRect().width : 0;
      const needed = measured.length
        ? Math.max(...measured) * measured.length + (measured.length - 1) * (parseFloat(getComputedStyle(row).columnGap) || 0)
        : 0;
      const targets =
        form === 'buttons'
          ? items.map((b) => Math.max(b.getBoundingClientRect().height, parseFloat(getComputedStyle(b, '::after').height) || 0))
          : [];
      const heights = form === 'list' ? boxes.map((b) => b.height) : [];
      const name =
        form === 'buttons'
          ? (visible.getAttribute('role') === 'group' && visible.getAttribute('aria-label')) || ''
          : (visible.querySelector(':scope > legend')?.textContent ?? '');
      const gr = g.getBoundingClientRect();
      const lis = form === 'list' ? [...visible.querySelectorAll('li')] : [];
      const circleOff = lis.map((li) => li.querySelector('input[type="radio"]').getBoundingClientRect().left - gr.left);
      const centreOff = lis.map((li) => {
        const c = li.querySelector('input[type="radio"]').getBoundingClientRect();
        const t = li.querySelector('.mo-list__item-headline').getBoundingClientRect();
        return (c.top + c.bottom) / 2 - (t.top + t.bottom) / 2;
      });
      const sampleOff = lis.flatMap((li) => {
        const slot = li.querySelector('.mo-choice-group__sample');
        const b =
          slot &&
          [...slot.querySelectorAll('.mo-button')].find(
            (x) => x.getClientRects().length && !x.closest('[aria-hidden="true"][style*="hidden"]'),
          );
        if (!b) return [];
        const pad = b.classList.contains('mo-is-text') ? parseFloat(getComputedStyle(b).paddingRight) : 0;
        return [b.getBoundingClientRect().right - pad - gr.right];
      });
      return {
        form,
        chosen: g.querySelector(':scope > .mo-choice-group__list input:checked')?.value,
        circleOff,
        centreOff,
        sampleOff,
        forced: g.hasAttribute('data-forced'),
        narrow: !!g.closest('[data-choice-narrow]'),
        n: items.length,
        samples: g.querySelectorAll(':scope > .mo-choice-group__list .mo-choice-group__sample').length,
        overlap,
        clipped,
        room,
        needed,
        targets,
        heights,
        name,
      };
    });
}

function checkChoiceGroups(label, groups) {
  groups.forEach((g, i) => {
    const at = `${label} group ${i + 1} "${g.name}" (${g.form})`;
    if (g.overlap) problems.push(`${at}: two choices overlap`);
    if (g.clipped.length) problems.push(`${at}: cut off: ${g.clipped.join(', ')}`);
    if (!g.name.trim()) problems.push(`${at}: the group has no name`);
    if (g.form === 'buttons' && !g.forced && g.needed > g.room + 0.5)
      problems.push(`${at}: buttons though they need ${g.needed} px of ${g.room}`);
    if (g.targets.some((t) => t < 47.5)) problems.push(`${at}: a button's target is below 48 px (${g.targets.join(', ')})`);
    if (g.heights.some((h) => h < 47.5)) problems.push(`${at}: a row is below 48 px (${g.heights.join(', ')})`);
    if (g.circleOff.some((x) => Math.abs(x - 16) > 1))
      problems.push(`${at}: a radio's circle is not 16 px from the group's left edge (${g.circleOff.map((x) => x.toFixed(1))} px)`);
    if (g.centreOff.some((x) => Math.abs(x) > 1))
      problems.push(`${at}: a label is not on its radio's middle line (${g.centreOff.map((x) => x.toFixed(1))} px)`);
    if (g.sampleOff.some((x) => Math.abs(x + 16) > 1))
      problems.push(`${at}: a sample does not end 16 px from the group's right edge (${g.sampleOff.map((x) => x.toFixed(1))} px)`);
  });
}

const CHOICE_PAGE = [
  '---\ntitle: "Choices"\ndescription: "d"\n---\n\n# Choices\n\nIntro.\n',
  block('posts', {}),
  block('cards', { design: 'filled', items: [{ title: 'One', text: 'First' }] }),
  block('segmented', { items: [{ title: 'Row', text: 'Text' }] }),
  block('buttons', { items: [{ label: 'Book a time', to: 'page', kind: 'filled' }] }),
].join('\n\n');

async function checkChoiceGroupFields(width, locale) {
  const label = `${width}px ${locale} choice group fields`;
  const touch = width < 600;
  const say = { block: 'Block settings', settings: 'Settings', style: 'Variant' };
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, locale });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const path = 'src/content/pages/zz-choices.md';
  await openEditor(page, site, { [path]: CHOICE_PAGE });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('.ProseMirror .mo-site-block-card', { timeout: 30_000 });
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--mo-comp-card-column-span', '3');
    document.documentElement.style.setProperty('--mo-comp-list-expand-item-column-span', '4');
  });
  const sheet = () =>
    page
      .locator('dialog[open], .mo-editor-side-sheet:not([hidden])')
      .filter({ has: page.locator('.mo-choice-group, .mo-button-group.mo-is-connected') })
      .last();
  const close = async () => {
    const cancel = page.locator('dialog[open] .mo-is-side .mo-sheet__actions button, dialog[open] [aria-label="Close"]');
    const named = cancel.filter({ hasText: /^Cancel$/ });
    const subpage = page.locator('dialog[open].mo-editor-block-page header button').first();
    if (await subpage.count()) await subpage.click();
    else if (await named.count()) await named.last().click();
    else if (await cancel.count()) await cancel.last().click();
    else await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]'), null, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(300);
  };
  const cards = page.locator('.ProseMirror > .mo-site-block > .mo-site-block-card');
  const count = await cards.count();
  const seen = [];
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const name = await card.evaluate((el) => (el.querySelector(':scope > .mo-site-block-card-button') ?? el).getAttribute('aria-label'));
    await card.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(200);
    await (touch ? card.tap({ timeout: 5000 }) : card.click({ timeout: 5000 })).catch(() =>
      problems.push(`${label}: the ${name} block could not be selected`),
    );
    await page.waitForTimeout(800);
    const opened = () =>
      sheet()
        .waitFor({ timeout: 6000 })
        .then(
          () => true,
          () => false,
        );
    let isOpen = await opened();
    if (!isOpen && touch && !(await rowButton(page, say.block).count())) {
      await card.tap({ timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(800);
      isOpen = await opened();
    }
    if (!(await sheet().count())) {
      await toBlock(page);
      const active = rowButton(page, say.block);
      let button = active;
      if (!(await button.count()) && !touch && (await card.locator('[data-field]').count())) {
        await card.locator('[data-field]').first().click();
        await page.waitForTimeout(800);
        await toBlock(page);
        button = rowButton(page, say.block);
      }
      if (!(await button.count()) && touch) {
        await card.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(800);
        button = page.locator(`.mo-site-block-row [data-row][aria-label="${say.block}"]:visible`);
      }
      if (!(await button.count()) && !(await sheet().count())) {
        if (/^(Buttons|Knapper)$/.test(name)) continue;
        problems.push(`${label}: ${name} has no ${say.block}`);
        if (process.env.CHOICE_DEBUG) await page.screenshot({ path: `${process.env.CHOICE_DEBUG}-${width}-${i}.png` });
        continue;
      }
      if (await button.count())
        if (
          !(await button
            .first()
            .click({ timeout: 5000 })
            .then(
              () => true,
              () => false,
            ))
        ) {
          problems.push(`${label}: ${say.block} of ${name} could not be pressed`);
          continue;
        }
    }
    const here = sheet();
    if (
      !(await here.waitFor({ timeout: 4000 }).then(
        () => true,
        () => false,
      ))
    ) {
      await close();
      continue;
    }
    await page.waitForTimeout(300);
    const groups = await here.evaluate(choiceGroupsIn);
    seen.push(...groups.map((g) => g.name));
    const expected = [1, 4, 3][i];
    if (groups.length !== expected)
      problems.push(
        `${label} ${name}: ${groups.length} choice groups in its settings, not ${expected} (${groups.map((g) => g.name).join(', ')})`,
      );
    checkChoiceGroups(`${label} ${name}`, groups);
    const perRow = groups.find((g) => g.name === 'Items per row');
    const themed = [undefined, '3', '4'][i];
    if (perRow?.chosen !== themed)
      problems.push(`${label} ${name}: Items per row shows ${perRow?.chosen}, not the theme's default ${themed}`);
    if (process.env.SHOTS_FULL) await here.screenshot({ path: `${process.env.SHOTS_FULL}-fields-${width}-${locale}-${i}.png` });
    await close();
  }
  if (seen.length < 5) problems.push(`${label}: ${seen.length} choice groups seen in the blocks' settings (${seen.join(', ')})`);
  await page.close();
}

async function checkButtonStyleSamples(width, locale) {
  const touch = width < 600;
  const word = 'Button';
  const say = { settings: 'Settings' };
  const cases = [
    { text: 'Book', shown: 'Book' },
    { text: 'Book an appointment with us today', shown: word },
  ];
  for (const { text, shown } of cases) {
    const label = `${width}px ${locale} button style samples (${text.length} characters)`;
    const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, locale });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site, {});
    await page.goto(`${site}/editor/#blocks/buttons`);
    await page.getByRole('button', { name: /^(button|knap) 1$/ }).click({ timeout: 30_000 });
    await page.waitForTimeout(500);
    await page.getByRole('textbox').first().fill(text);
    await page.waitForTimeout(500);
    const here = page.locator('body');
    const samples = await here
      .evaluate((root) =>
        [...root.querySelectorAll('.mo-choice-group__list .mo-choice-group__sample')]
          .filter((slot) => slot.getClientRects().length)
          .map((slot) => {
            const button = slot.querySelector('.mo-button:not([aria-hidden] .mo-button)') ?? slot.querySelector('.mo-button');
            const visible = [...slot.querySelectorAll('.mo-button')]
              .filter((b) => !b.closest('[aria-hidden="true"][style*="hidden"]'))
              .at(0);
            const b = (visible ?? button).getBoundingClientRect();
            const r = slot.getBoundingClientRect();
            const pad = (visible ?? button).classList.contains('mo-is-text')
              ? parseFloat(getComputedStyle(visible ?? button).paddingRight)
              : 0;
            return {
              text: (visible ?? button).textContent.trim(),
              inside: b.left >= r.left - 0.5 && b.right - pad <= r.right + 0.5,
              whole: slot.scrollWidth - pad <= slot.clientWidth + 0.5,
            };
          }),
      )
      .catch(() => []);
    if (samples.length !== 4) problems.push(`${label}: ${samples.length} samples in the list, not 4`);
    for (const x of samples) {
      if (x.text !== shown) problems.push(`${label}: a sample says "${x.text}", not "${shown}"`);
      if (!x.inside || !x.whole) problems.push(`${label}: the sample "${x.text}" is cut off`);
    }
    if (process.env.SHOTS_FULL) await here.screenshot({ path: `${process.env.SHOTS_FULL}-samples-${width}-${locale}-${text.length}.png` });
    await page.close();
  }
}

async function checkChoiceGroupParts(width, locale) {
  const label = `${width}px ${locale} choice group parts`;
  const touch = width < 600;
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, locale });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const part = page.locator('[data-part="ChoiceGroup"]');
  await part.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: the ChoiceGroup part is not on the page`));
  if (!(await part.count())) return page.close();
  await part.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const groups = await part.evaluate(choiceGroupsIn);
  if (groups.length !== 3) problems.push(`${label}: ${groups.length} choice groups, not 3`);
  checkChoiceGroups(label, groups);
  const [auto, forced, narrow] = groups;
  if (width >= 1280 && auto?.form !== 'buttons') problems.push(`${label}: three short choices are not side by side at ${width} px`);
  if (forced && (forced.form !== 'list' || forced.samples !== forced.n))
    problems.push(`${label}: the forced list has ${forced.samples} samples for ${forced.n} rows`);
  if (narrow && (!narrow.narrow || narrow.form !== 'list'))
    problems.push(`${label}: five styles in 320 px are not the list (${narrow.form})`);
  const list = part.locator('.mo-choice-group[data-forced] .mo-choice-group__list');
  await list.locator('input[type="radio"]:checked').focus();
  await page.keyboard.press('ArrowDown');
  const chosen = await list.evaluate((l) => [...l.querySelectorAll('input[type="radio"]')].findIndex((r) => r.checked));
  if (chosen !== 1) problems.push(`${label}: ArrowDown in the list did not choose the second choice (${chosen})`);
  if (auto?.form === 'buttons') {
    const buttons = part.locator('.mo-choice-group').first().locator(':scope > .mo-choice-group__buttons > button');
    if ((await buttons.evaluateAll((bs) => bs.filter((b) => b.tabIndex === 0).length)) !== 1)
      problems.push(`${label}: not exactly one button is in the Tab order`);
    await buttons.first().focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    const pressed = await buttons.evaluateAll((bs) => bs.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    if (pressed !== 1) problems.push(`${label}: ArrowRight then Enter in the buttons did not choose the second (${pressed})`);
  }
  if (process.env.SHOTS_FULL) await part.screenshot({ path: `${process.env.SHOTS_FULL}-choice-group-${width}-${locale}.png` });
  await page.close();
}

async function checkConnectedButtons(width) {
  const label = `${width}px connected buttons`;
  const touch = width < 600;
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const part = page.locator('[data-part="ButtonGroup"]');
  await part.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: the ButtonGroup part is not on the page`));
  if (!(await part.count())) return page.close();
  const group = part.locator('.mo-button-group.mo-is-connected[data-selection="required"]:has(> .mo-button)').first();
  await group.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const got = await group.evaluate((g) => {
    const px = (v) => parseFloat(v) || 0;
    const buttons = [...g.children].filter((b) => b.matches('.mo-button'));
    const boxes = buttons.map((b) => b.getBoundingClientRect());
    const style = buttons.map((b) => getComputedStyle(b));
    const on = buttons.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    return {
      n: buttons.length,
      on,
      gaps: boxes.slice(1).map((b, i) => Math.round((b.left - boxes[i].right) * 100) / 100),
      heights: boxes.map((b) => Math.round(b.height * 100) / 100),
      targets: buttons.map((b, i) => Math.max(boxes[i].height, px(getComputedStyle(b, '::after').height))),
      rtl: getComputedStyle(g).direction === 'rtl',
      inner: buttons.map((_, i) => [
        px(style[i].borderStartStartRadius),
        px(style[i].borderEndStartRadius),
        px(style[i].borderStartEndRadius),
        px(style[i].borderEndEndRadius),
      ]),
      tab: buttons.map((b) => b.tabIndex),
      names: g.getAttribute('aria-label') ?? '',
      role: g.getAttribute('role'),
    };
  });
  if (got.n < 2) problems.push(`${label}: the connected group has ${got.n} buttons`);
  for (const gap of got.gaps)
    if (isMaterialTheme() && Math.abs(gap - 2) > 0.5)
      problems.push(`${label}: the gap between buttons is ${gap} px, not 2 (M3: between-space 2 dp)`);
  for (const h of got.heights)
    if (Math.abs(h - got.heights[0]) > 0.5) problems.push(`${label}: the buttons are not equally high (${got.heights.join(', ')})`);
  for (const t of got.targets) if (t < (touch ? 48 : 44) - 0.5) problems.push(`${label}: a target is ${t} px, below ${touch ? 48 : 44}`);
  got.inner.forEach((c, i) => {
    const selected = i === got.on;
    const first = i === 0;
    const last = i === got.n - 1;
    const full = got.heights[i] / 2;
    if (selected) {
      if (c.some((r) => r < full - 0.5))
        problems.push(`${label}: the selected button's corners are ${c.join('/')} px, not fully round (${full})`);
      return;
    }
    const wantStart = first ? full : 8;
    const wantEnd = last ? full : 8;
    const [ss, es, se, ee] = c;
    if (Math.abs(ss - wantStart) > 0.5 || Math.abs(es - wantStart) > 0.5 || Math.abs(se - wantEnd) > 0.5 || Math.abs(ee - wantEnd) > 0.5)
      problems.push(`${label}: button ${i + 1} has corners ${c.join('/')} px, want start ${wantStart} and end ${wantEnd}`);
  });
  if (got.tab.filter((t) => t === 0).length > got.n) problems.push(`${label}: more buttons in the Tab order than buttons`);
  if (got.role !== 'group') problems.push(`${label}: the group has role ${got.role}, not group`);
  const buttons = group.locator(':scope > .mo-button');
  await buttons.first().focus();
  const key = got.rtl ? 'ArrowLeft' : 'ArrowRight';
  await page.keyboard.press(key);
  const second = await buttons.evaluateAll((bs) => bs.indexOf(document.activeElement));
  if (second !== 1) problems.push(`${label}: ${key} from the first button put focus on button ${second + 1}, not 2`);
  await page.keyboard.press('End');
  const end = await buttons.evaluateAll((bs) => bs.indexOf(document.activeElement));
  if (end !== got.n - 1) problems.push(`${label}: End put focus on button ${end + 1}, not ${got.n}`);
  await page.keyboard.press('Home');
  const home = await buttons.evaluateAll((bs) => bs.indexOf(document.activeElement));
  if (home !== 0) problems.push(`${label}: Home put focus on button ${home + 1}, not 1`);
  await page.close();
}

async function checkStandardPress() {
  const label = '1280px pressed standard group';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const group = page.locator('[data-part="ButtonGroup"] .mo-button-group.mo-is-standard:has(> .mo-button + .mo-button)').first();
  await group.waitFor({ timeout: 30_000 });
  await group.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const buttons = group.locator(':scope > .mo-button');
  const size = (button) =>
    button.evaluate(async (b) => {
      const g = b.parentElement;
      await Promise.all(g.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {})));
      const { width, height } = g.getBoundingClientRect();
      return { width, height, button: b.getBoundingClientRect().width };
    });
  const press = async (what) => {
    for (const button of await buttons.all()) {
      const rest = await size(button);
      await button.hover();
      await page.mouse.down();
      const held = await size(button);
      await page.mouse.move(0, 0);
      await page.mouse.up();
      if (held.button - rest.button < 1)
        problems.push(`${label}, ${what}: the pressed button is ${held.button} px wide, not wider than ${rest.button}`);
      if (Math.abs(held.width - rest.width) > 0.5 || Math.abs(held.height - rest.height) > 0.5)
        problems.push(
          `${label}, ${what}: the group is ${held.width} x ${held.height} px while a button is pressed, not ${rest.width} x ${rest.height}`,
        );
    }
  };
  await press('one line');
  await group.evaluate((g) => {
    g.append(g.querySelector('.mo-button').cloneNode(true));
    const [first, second] = [...g.querySelectorAll('.mo-button')].map((b) => b.getBoundingClientRect());
    g.style.maxWidth = `${second.right - first.left}px`;
  });
  await press('wrapped');
  await page.close();
}

async function checkButtonStyleOptions(width) {
  const label = `${width}px button style options`;
  const touch = width < 600;
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const path = 'src/content/pages/zz-elevated.md';
  const md = `---\ntitle: "Elevated"\ndescription: "d"\n---\n\n# Elevated\n\nIntro.\n\n${block('buttons', { items: [{ label: 'Old one', to: 'page', kind: 'elevated' }] })}\n`;
  await openEditor(page, site, { [path]: md });
  await page.goto(`${site}/editor/#${path}`);
  await page.waitForSelector('.ProseMirror .mo-site-block-card, .ProseMirror .mo-editor-inline-buttons', { timeout: 30_000 });
  await page.locator('.ProseMirror [data-field="label"]').last().click();
  await page.waitForTimeout(300);
  if (!(await page.locator('.ProseMirror .mo-button.mo-is-tonal').count()))
    problems.push(`${label}: a saved elevated button is not drawn as tonal in the editor`);
  if (await page.locator('.ProseMirror .mo-button.mo-is-elevated').count())
    problems.push(`${label}: a saved elevated button is still drawn elevated`);
  await page
    .locator('.ProseMirror [aria-label="Button options"]')
    .first()
    .click({ timeout: 4000 })
    .catch(() => problems.push(`${label}: the button has no menu`));
  const menu = page.locator('[role=menu][aria-label="Button"]');
  if (
    !(await menu.waitFor({ timeout: 4000 }).then(
      () => true,
      () => false,
    ))
  )
    problems.push(`${label}: the button's menu does not open`);
  else {
    const styles = (await menu.locator('[role^=menuitem]').allTextContents()).map((n) => n.trim()).filter((n) => n.startsWith('Style: '));
    if (styles.map((n) => n.slice(7)).join() !== 'Filled,Tonal,Outlined,Text')
      problems.push(`${label}: the styles are "${styles}", not "Filled,Tonal,Outlined,Text"`);
    const chosen = await menu.locator('[role^=menuitem][aria-checked="true"], [role^=menuitem][aria-current="true"]').allTextContents();
    if (chosen.filter((n) => n.startsWith('Style: ')).join() !== 'Style: Tonal')
      problems.push(`${label}: a saved elevated button does not show Tonal as chosen (${chosen})`);
  }
  await page.close();
}

export function register(unit) {
  for (const width of [375, 1280]) unit(`connected buttons ${width}`, () => checkConnectedButtons(width));
  unit('pressed standard group 1280', () => checkStandardPress());
  for (const width of [375, 1280]) unit(`choice-group button style options ${width}`, () => checkButtonStyleOptions(width));
  for (const width of [375, 1280])
    for (const locale of ['en-US']) unit(`choice-group parts ${width} ${locale}`, () => checkChoiceGroupParts(width, locale));
  for (const width of [375, 1280])
    for (const locale of ['en-US']) unit(`choice-group fields ${width} ${locale}`, () => checkChoiceGroupFields(width, locale));
  for (const width of [375, 1280])
    for (const locale of ['en-US']) unit(`choice-group button samples ${width} ${locale}`, () => checkButtonStyleSamples(width, locale));
}
