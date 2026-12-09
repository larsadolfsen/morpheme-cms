import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STORE_VERSION } from '../../src/startView.mjs';
import { openEditor } from '../built-site.mjs';
import { browser, problems, site } from './support/context.mjs';

/** Density on "Account": Medium and Small (no Large since 0.19.5) set data-density on <html> and are kept on the account (PUT /api/settings) and in this browser (editor-density), the head script sets it again before the page is drawn, the account's step replaces the browser's copy, and a stored Large is read as Medium. */
async function checkDensitySetting(width, height) {
  const sent = [];
  let kept = null;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density setting: ${e.message}`));
  await page.route(`${site}/api/settings`, (r) => {
    if (r.request().method() === 'PUT') {
      sent.push(JSON.parse(r.request().postData() || 'null'));
      return r.fulfill({ status: 204 });
    }
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ settings: kept ? { density: kept } : null }) });
  });
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#account'));
  const attribute = () => page.evaluate(() => document.documentElement.dataset.density ?? null);
  const stored = () => page.evaluate(() => localStorage.getItem('editor-density'));
  if (await page.getByRole('button', { name: 'Large', exact: true }).count())
    problems.push(`${width}px density setting: Large is still offered`);
  for (const [label, want, store] of [
    ['Small', '-1', 'small'],
    ['Medium', '0', null],
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    if ((await attribute()) !== want || (await stored()) !== store)
      problems.push(`${width}px density setting: ${label} gave data-density ${await attribute()} and ${await stored()} in the browser`);
  }
  if (sent.map((b) => b.density).join() !== 'small,medium')
    problems.push(`${width}px density setting: the account got ${JSON.stringify(sent)}, not small, medium`);
  // The head script, before the page is drawn: a copy in the browser is on <html> at once.
  await page.evaluate(() => localStorage.setItem('editor-density', 'small'));
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => document.documentElement.dataset.density, null, { timeout: 5000 }).catch(() => {});
  if ((await attribute()) !== '-1')
    problems.push(`${width}px density setting: after a reload the copy in the browser did not give data-density -1`);
  // The account's step replaces the copy.
  kept = 'medium';
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.density === '0', null, { timeout: 10000 }).catch(() => {});
  if ((await attribute()) !== '0' || (await stored()) !== null)
    problems.push(`${width}px density setting: the account's Medium did not replace the copy (${await attribute()}, ${await stored()})`);
  // A Large kept before 0.19.5 (on the account or in this browser) is Medium, and the editor loads.
  kept = 'large';
  await page.evaluate(() => localStorage.setItem('editor-density', 'large'));
  await page.reload();
  await page.waitForFunction(() => document.documentElement.dataset.density === '0', null, { timeout: 10000 }).catch(() => {});
  if ((await attribute()) !== '0' || (await stored()) !== null)
    problems.push(`${width}px density setting: a stored Large was not read as Medium (${await attribute()}, ${await stored()})`);
  await page.close();
}

/** The parts read density (theme/styles/ui.css): from Medium down to -3 a button, a chip, a connected button, a text field and a menu item are 4 px lower a step (the chip 2 px a side), a list row follows the same step but never goes below the target, a target keeps its size (an invisible area of at least --mo-sys-target-size, 48 on a phone and 44 on a computer), a part in the page editing area does not follow the person's step and a part in a row that picks the density never changes. Small is the person's step (data-density -1); -2 and -3 are a theme's own step (--mo-sys-density-base), which no editor setting offers yet. */
async function checkDensityParts(width, height, touch) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density parts: ${e.message}`));
  await openEditor(page, site);
  const parts = `
    <button class="mo-button" data-part="button">Label</button>
    <button class="mo-chip" data-part="chip">Label</button>
    <div class="mo-button-group mo-is-connected"><button class="mo-button mo-is-filled" data-part="segment">One</button><button class="mo-button mo-is-filled">Two</button></div>
    <div class="mo-text-field mo-is-outlined"><div class="mo-text-field__container"><input class="mo-text-field__input" data-part="field"></div></div>
    <div class="mo-list__item-container" data-part="row"><div class="mo-list__item-content"><span class="mo-list__item-headline">Row</span></div></div>
    <div class="mo-menu__item" data-part="menu-item">Item</div>`;
  const measure = (attr, base) =>
    page.evaluate(
      ([attr, base, parts]) => {
        const root = document.documentElement;
        if (attr === null) root.removeAttribute('data-density');
        else root.setAttribute('data-density', attr);
        if (base === null) root.style.removeProperty('--mo-sys-density-base');
        else root.style.setProperty('--mo-sys-density-base', base);
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:0;top:0;width:360px;z-index:-1;visibility:hidden';
        host.innerHTML = `<div data-where="screen">${parts}</div><div class="mo-editor-text"><div class="ProseMirror" data-where="content">${parts}</div></div><div data-density-fixed data-where="fixed">${parts}</div><div class="mo-dialog" data-where="dialog">${parts}</div><div class="mo-snackbar" data-where="snackbar">${parts}</div>`;
        document.body.append(host);
        const got = {};
        for (const where of host.querySelectorAll('[data-where]'))
          for (const part of where.querySelectorAll('[data-part]')) {
            const box = part.getBoundingClientRect().height;
            const after = parseFloat(getComputedStyle(part, '::after').height);
            got[`${where.dataset.where}/${part.dataset.part}`] = [Math.round(box * 100) / 100, Number.isNaN(after) ? 0 : after];
          }
        got.target = parseFloat(getComputedStyle(root).getPropertyValue('--mo-sys-target-size'));
        host.remove();
        root.removeAttribute('data-density');
        root.style.removeProperty('--mo-sys-density-base');
        return got;
      },
      [attr, base, parts],
    );
  // The steps 0, -1 (the person's Small), -2 and -3 (a theme's step).
  const steps = [await measure('0', null), await measure('-1', null), await measure(null, '-2'), await measure(null, '-3')];
  const names = ['Medium', 'Small', '-2', '-3'];
  const target = steps[0].target;
  if (target !== (touch ? 48 : 44)) problems.push(`${width}px density parts: --mo-sys-target-size is ${target}, not ${touch ? 48 : 44}`);
  const expect = (what, ok) => ok || problems.push(`${width}px density parts: ${what}`);
  const sizes = (key) => steps.map((m) => m[key][0]);
  for (const part of ['button', 'chip', 'segment', 'field', 'menu-item']) {
    const h = sizes(`screen/${part}`);
    expect(
      `${part} is ${h.join(' / ')} px at ${names.join(' / ')}, not 4 px apart`,
      h.every((v, i) => i === 0 || h[i - 1] - v === 4),
    );
  }
  // The row: 4 px a step, never below the target.
  const rows = sizes('screen/row');
  expect(
    `a list row is ${rows.join(' / ')} px at ${names.join(' / ')}, not 4 px apart down to the target ${target}`,
    rows.every((v, i) => v === Math.max(target, rows[0] - 4 * i)),
  );
  // A target keeps its size: the part or its invisible area is at least --mo-sys-target-size, at every step.
  for (const [i, m] of steps.entries())
    for (const part of ['button', 'chip', 'segment'])
      expect(
        `${part} at ${names[i]} has a target of ${Math.max(...m[`screen/${part}`])} px, below ${target}`,
        Math.max(...m[`screen/${part}`]) >= target,
      );
  // The page editing area follows the theme's step, not the person's: Small changes nothing in it. A row that picks the density never changes.
  for (const part of ['button', 'chip', 'segment', 'field', 'row', 'menu-item']) {
    expect(
      `${part} in the page editing area is ${steps[0][`content/${part}`][0]} px at Medium and ${steps[1][`content/${part}`][0]} px at Small, not the same`,
      steps[0][`content/${part}`][0] === steps[1][`content/${part}`][0],
    );
    const fixed = steps.map((m) => m[`fixed/${part}`][0]);
    expect(`${part} in a row that picks the density is ${fixed.join(' / ')} px, not the same at every step`, new Set(fixed).size === 1);
  }
  // A dialog and a snackbar alert a person, and everything in them stays at Medium (M3, Density: "Don't increase the density in components that
  // alert a person of changes, such as snackbars or dialogs"): a part in them is as high at -3 as at Medium.
  for (const where of ['dialog', 'snackbar'])
    for (const part of ['button', 'chip', 'segment', 'field', 'row', 'menu-item']) {
      const h = steps.map((m) => m[`${where}/${part}`][0]);
      expect(`${part} in a ${where} is ${h.join(' / ')} px at ${names.join(' / ')}, not the same at every step`, new Set(h).size === 1);
    }
  await page.close();
}

/** The editor's layout gaps follow density (src/editor.css): the space between stacked sections (space-y, the margins above and below, a column's gap) and the screen's top padding change 4 px at Small, the side padding never changes, a theme's step below Small does not go further, and in the page editing area and in a row that picks the density nothing changes. */
async function checkDensityLayout(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density layout: ${e.message}`));
  await openEditor(page, site);
  const layout = `
    <div class="mo-editor-stack-300"><p data-part="space-y">One</p><p>Two</p></div>
    <p style="margin-block-end: var(--mo-comp-editor-rhythm-400)" data-part="mb">Margin</p>
    <p style="padding-block-start: var(--mo-comp-editor-rhythm-200)" data-part="pt">Padding</p>
    <p style="padding-inline-start: 1rem" data-part="px">Side</p>
    <div style="display: flex; flex-direction: column; row-gap: var(--mo-comp-editor-rhythm-200)"><p data-part="gap">One</p><p>Two</p></div>
    <p style="margin-block-end: 0.5rem" data-part="small">Small gap</p>
    <p style="margin-block-end: 0" data-part="last">Last</p>`;
  const measure = (attr, base = null) =>
    page.evaluate(
      ([attr, base, layout]) => {
        const root = document.documentElement;
        if (attr === null) root.removeAttribute('data-density');
        else root.setAttribute('data-density', attr);
        if (base === null) root.style.removeProperty('--mo-sys-density-base');
        else root.style.setProperty('--mo-sys-density-base', base);
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:0;top:0;width:360px;z-index:-1;visibility:hidden';
        host.innerHTML = `<div data-where="screen">${layout}</div><div class="mo-editor-text"><div class="ProseMirror" data-where="content">${layout}</div></div><div data-density-fixed data-where="fixed">${layout}</div>`;
        document.body.append(host);
        const px = (v) => Math.round(parseFloat(v) * 100) / 100;
        const got = {};
        for (const where of host.querySelectorAll('[data-where]')) {
          const part = (n) => where.querySelector(`[data-part="${n}"]`);
          const c = (n) => getComputedStyle(part(n));
          got[where.dataset.where] = {
            'space-y': px(getComputedStyle(part('space-y')).marginBlockEnd),
            mb: px(c('mb').marginBlockEnd),
            pt: px(c('pt').paddingBlockStart),
            px: px(c('px').paddingInlineStart),
            gap: px(getComputedStyle(part('gap').parentElement).rowGap),
            small: px(c('small').marginBlockEnd),
            last: px(c('last').marginBlockEnd),
          };
        }
        const screenEl = document.querySelector('.mo-editor-screen');
        got.screen.top = screenEl ? px(getComputedStyle(screenEl).paddingTop) : null;
        host.remove();
        root.removeAttribute('data-density');
        root.style.removeProperty('--mo-sys-density-base');
        return got;
      },
      [attr, base, layout],
    );
  const [medium, small, deep] = [await measure('0'), await measure('-1'), await measure(null, '-3')];
  const expect = (what, ok) => ok || problems.push(`${width}px density layout: ${what}`);
  for (const key of ['space-y', 'mb', 'pt', 'gap'])
    expect(
      `${key} is ${medium.screen[key]} / ${small.screen[key]} / ${deep.screen[key]} px at Medium / Small / a theme's -3, not 4 px apart and then the same`,
      medium.screen[key] - small.screen[key] === 4 && small.screen[key] === deep.screen[key],
    );
  if (medium.screen.top !== null)
    expect(
      `the screen's top padding is ${medium.screen.top} / ${small.screen.top} / ${deep.screen.top} px, not 4 px apart and then the same`,
      medium.screen.top - small.screen.top === 4 && small.screen.top === deep.screen.top,
    );
  for (const key of ['px', 'small', 'last'])
    expect(
      `${key} is ${medium.screen[key]} / ${small.screen[key]} / ${deep.screen[key]} px: it must not change with density`,
      medium.screen[key] === small.screen[key] && small.screen[key] === deep.screen[key],
    );
  for (const key of Object.keys(medium.fixed))
    expect(
      `${key} in a row that picks the density is ${medium.fixed[key]} / ${small.fixed[key]} / ${deep.fixed[key]} px, not the same at every step`,
      medium.fixed[key] === small.fixed[key] && small.fixed[key] === deep.fixed[key],
    );
  for (const key of Object.keys(medium.content))
    expect(
      `${key} in the page editing area is ${medium.content[key]} px at Medium and ${small.content[key]} at Small, not the same`,
      medium.content[key] === small.content[key],
    );
  await page.close();
}

/** A table's rows read density (theme/styles/blocks.css, the data-heavy step): the body row is 52 px at Medium and the header row 56, 4 px a step down to -3 (header 44, row 40); in a row that picks the density it is the same at every step, and in the page editing area Small changes nothing. */
async function checkDensityTable(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density table: ${e.message}`));
  await openEditor(page, site);
  const table =
    '<div class="mo-block-table mo-block-table__grid"><table><thead><tr><th>Head</th></tr></thead><tbody><tr><td data-part="row">Cell</td></tr></tbody></table></div>';
  const measure = (attr, base = null) =>
    page.evaluate(
      ([attr, base, table]) => {
        const root = document.documentElement;
        if (attr === null) root.removeAttribute('data-density');
        else root.setAttribute('data-density', attr);
        if (base === null) root.style.removeProperty('--mo-sys-density-base');
        else root.style.setProperty('--mo-sys-density-base', base);
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:0;top:0;width:360px;z-index:-1;visibility:hidden';
        host.innerHTML = `<div data-where="screen">${table}</div><div class="mo-editor-text"><div class="ProseMirror" data-where="content">${table}</div></div><div data-density-fixed data-where="fixed">${table}</div>`;
        document.body.append(host);
        const got = {};
        for (const where of host.querySelectorAll('[data-where]'))
          got[where.dataset.where] = [where.querySelector('thead th'), where.querySelector('[data-part="row"]')].map(
            (e) => Math.round(e.getBoundingClientRect().height * 100) / 100,
          );
        host.remove();
        root.removeAttribute('data-density');
        root.style.removeProperty('--mo-sys-density-base');
        return got;
      },
      [attr, base, table],
    );
  const steps = [await measure('0'), await measure('-1'), await measure(null, '-2'), await measure(null, '-3')];
  const [medium, small] = steps;
  const expect = (what, ok) => ok || problems.push(`${width}px density table: ${what}`);
  expect(
    `at Medium the header is ${medium.screen[0]} px and a row ${medium.screen[1]}, not 56 and 52`,
    medium.screen[0] === 56 && medium.screen[1] === 52,
  );
  for (const [i, name] of [
    [0, 'header'],
    [1, 'row'],
  ]) {
    const h = steps.map((m) => m.screen[i]);
    expect(
      `the ${name} is ${h.join(' / ')} px at Medium / Small / -2 / -3, not 4 px apart`,
      h.every((v, k) => k === 0 || h[k - 1] - v === 4),
    );
  }
  expect(
    `the table in the page editing area is ${small.content} px at Small, not ${medium.content} as at Medium`,
    small.content.join() === medium.content.join(),
  );
  expect(
    `the table in a row that picks the density is not the same at every step (${steps.map((m) => m.fixed).join(' / ')})`,
    steps.every((m) => m.fixed.join() === medium.fixed.join()),
  );
  await page.close();
}

/** Density on the editor's screens (spec: docs/superpowers/specs/2026-11-13-density-design.md, checks): the main screens open at Small and at a theme's -2 and -3 (Medium is what "screens" checks) without an error and without the page scrolling sideways, on a phone and a computer; and the colours of the parts do not depend on density (a row, a button, a chip and a field have the same text and surface colour at every step), which is why check:contrast (CONTRAST_DENSITY=-1 for Small, by hand) needs no run of its own in CI. */
async function checkDensityScreens(width, height) {
  const label = `${width}px density screens`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  let where = '';
  page.on('pageerror', (e) => problems.push(`${label} ${where}: ${e.message}`));
  await openEditor(page, site);
  const routes = ['', 'settings', 'style/color', 'global/header', 'licenses', 'appearance/themes', 'seo', 'apps', 'new/pages', 'new/blog'];
  const colours = async () =>
    page.evaluate(() => {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:0;top:0;width:360px;z-index:-1;visibility:hidden';
      host.innerHTML =
        '<button class="mo-button" data-part="button">Label</button><button class="mo-chip" data-part="chip">Label</button><div class="mo-text-field mo-is-outlined"><div class="mo-text-field__container"><input class="mo-text-field__input" data-part="field"></div></div><div class="mo-list__item-container" data-part="row"><div class="mo-list__item-content"><span class="mo-list__item-headline" data-part="headline">Row</span></div></div>';
      document.body.append(host);
      const got = {};
      for (const el of host.querySelectorAll('[data-part]')) {
        const c = getComputedStyle(el);
        got[el.dataset.part] = [c.color, c.backgroundColor, c.borderTopColor].join('|');
      }
      host.remove();
      return got;
    });
  const colourAt = {};
  for (const [name, attr, base] of [
    ['Medium', '0', '0'],
    ['Small', '-1', '0'],
    ['-2', '0', '-2'],
    ['-3', '0', '-3'],
  ]) {
    await page.evaluate(
      ([a, b]) => {
        document.documentElement.setAttribute('data-density', a);
        document.documentElement.style.setProperty('--mo-sys-density-base', b);
      },
      [attr, base],
    );
    colourAt[name] = await colours();
    if (name === 'Medium') continue;
    for (const route of routes) {
      where = `#${route} at ${name}`;
      await page.evaluate((h) => (location.hash = h), route);
      await page.waitForTimeout(150);
      if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth))
        problems.push(`${label} ${where}: the page scrolls sideways`);
    }
  }
  for (const part of Object.keys(colourAt.Medium))
    if (['Small', '-2', '-3'].some((name) => colourAt[name][part] !== colourAt.Medium[part]))
      problems.push(
        `${label}: the colours of ${part} change with density (${['Medium', 'Small', '-2', '-3'].map((name) => colourAt[name][part]).join(' / ')})`,
      );
  await page.evaluate(() => {
    document.documentElement.removeAttribute('data-density');
    document.documentElement.style.removeProperty('--mo-sys-density-base');
  });
  await page.close();
}

/** The UI components page (/ui/) is a route only on a site that sets `componentsPath` (the demo, morpheme-staging; pages/components.astro): the starter has none, so a unit that reads it skips there, like the units that need the demo's Blocks pages. */
async function openUiPage(page, label) {
  const response = await page.goto(`${site}/ui/`, { waitUntil: 'networkidle' });
  if (response && response.status() === 404) {
    console.log(`${label}: skipped, the site has no UI components page, which the demo has.`);
    return false;
  }
  return true;
}

/** A tap never lands on the wrong control (owner, 21 Nov 2026: at -3 on a phone the invisible target of "Several lines 1" covered the chip above it). On the theme's UI components page (/ui/) at a theme's -3, on a phone (touch, target 48) and a computer (mouse, target 44), every visible control is hit at 9 points (the four corners, the four edge middles and the centre, 1 px inside its box): what answers there is the control, or something in it, or no other control. An area of a control that reaches into its neighbour (target-size.css, --mo-sys-target-gap) fails this. A control that is fixed or sticky on the page (the page's own jump button) lies over what is under it by design and is not counted. */
async function checkDensityTargets(width, height, touch) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density targets: ${e.message}`));
  if (!(await openUiPage(page, `${width}px density targets`))) return void (await page.close());
  await page.addStyleTag({
    content:
      ':root { --mo-sys-density-base: -3 !important } *, ::before, ::after { animation: none !important; transition: none !important }',
  });
  // The page draws its parts as they come into view: go down it once, so every one is there.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total + height; y += height - 100) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(20);
  }
  const found = await page.evaluate(() => {
    const controls =
      'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=menuitem], [role=option], [role=switch], [role=checkbox], [role=radio], [tabindex]:not([tabindex="-1"])';
    const label = (e) =>
      `${e.tagName.toLowerCase()}.${String(e.className).split(' ').slice(0, 2).join('.')} "${(e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 28)}"`;
    const overlay = (e) => {
      for (let p = e; p; p = p.parentElement) {
        const position = getComputedStyle(p).position;
        if (position === 'fixed' || position === 'sticky') return true;
      }
      return false;
    };
    let count = 0;
    const wrong = [];
    for (const el of document.querySelectorAll(controls)) {
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none' || overlay(el)) continue;
      el.scrollIntoView({ block: 'center', inline: 'center' });
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2 || box.left < 0 || box.right > innerWidth || box.top < 0 || box.bottom > innerHeight) continue;
      count++;
      for (const y of [box.top + 1, box.top + box.height / 2, box.bottom - 1])
        for (const x of [box.left + 1, box.left + box.width / 2, box.right - 1]) {
          const hit = document.elementFromPoint(x, y);
          if (!hit || el.contains(hit)) continue;
          const other = hit.closest(controls);
          if (other && other !== el && !other.contains(el) && !overlay(other)) {
            const o = other.getBoundingClientRect();
            wrong.push(
              `${label(el)} (${Math.round(box.width)}x${Math.round(box.height)}) at ${Math.round(x - box.left)},${Math.round(y - box.top)} answers as ${label(other)} (${Math.round(o.width)}x${Math.round(o.height)}, ${Math.round(o.left - box.left)},${Math.round(o.top - box.top)} from it)`,
            );
          }
        }
    }
    return { count, wrong };
  });
  // The page does not clip what sticks out (src/editor.css, html:has(.mo-ui-components)): a part wider than the screen is a sideways scroll, and fails here.
  const scrolls = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (scrolls > 0)
    problems.push(`${width}px density targets: /ui/ scrolls sideways by ${scrolls} px (a part or the gallery is wider than the screen)`);
  if (found.count < 300) problems.push(`${width}px density targets: only ${found.count} controls found on /ui/ (expected 300 or more)`);
  const seen = new Set();
  for (const w of found.wrong) {
    const key = w.replace(/ at \d+,\d+ /, ' ');
    if (seen.has(key) || seen.size >= 12) continue;
    seen.add(key);
    problems.push(`${width}px density targets (-3): ${w}`);
  }
  if (found.wrong.length > seen.size)
    problems.push(`${width}px density targets (-3): ${found.wrong.length} wrong hits in all, ${seen.size} parts listed`);
  await page.close();
}

/** A chip row that scrolls sideways shows the focus ring of the chip Tab reaches whole (owner, 21 Nov 2026: the row stayed put and the right side of the ring was cut off): on /ui/, on a phone and a computer, light and dark, Tab goes through every row that scrolls (.mo-chip__set-scroll), and after each press the ring of the focused chip (its outline's width and offset round its box) lies inside the visible box of the row. */
async function checkChipRowFocus(width, height, scheme) {
  const touch = width < 600;
  const label = `${width}px ${scheme} chip row focus`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await openUiPage(page, label))) return void (await page.close());
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total + height; y += height - 100) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(20);
  }
  const rows = await page.locator('.mo-chip__set-scroll').count();
  if (!rows) problems.push(`${label}: no row that scrolls sideways on /ui/`);
  let checked = 0;
  for (let i = 0; i < rows; i++) {
    const chips = page.locator('.mo-chip__set-scroll').nth(i).locator('button.mo-chip, a.mo-chip, .mo-chip > .mo-is-action');
    const count = await chips.count();
    if (count < 2) continue;
    await chips.first().scrollIntoViewIfNeeded();
    await chips.first().focus();
    for (let k = 0; k < count; k++) {
      await page.waitForTimeout(60);
      const seen = await page.evaluate(() => {
        const el = document.activeElement;
        const row = el?.closest('.mo-chip__set-scroll');
        if (!row) return null;
        const style = getComputedStyle(el);
        const room = (parseFloat(style.outlineWidth) || 0) + (parseFloat(style.outlineOffset) || 0);
        const chip = el.getBoundingClientRect();
        const box = row.getBoundingClientRect();
        return {
          text: (el.textContent || '').trim().slice(0, 20),
          room,
          left: chip.left - room - box.left,
          right: box.right - (chip.right + room),
        };
      });
      if (!seen) break;
      checked++;
      if (seen.room < 5) problems.push(`${label}: "${seen.text}" has no focus ring (${seen.room} px)`);
      if (seen.left < -0.5 || seen.right < -0.5)
        problems.push(
          `${label}: row ${i + 1}, chip "${seen.text}": its focus ring is cut off (${Math.round(seen.left)} px room at the start, ${Math.round(seen.right)} px at the end)`,
        );
      await page.keyboard.press('Tab');
    }
  }
  if (rows && checked < 4) problems.push(`${label}: only ${checked} chips were focused in ${rows} rows`);
  await page.close();
}

/** The density variables (theme/styles/base.css) work in the browser: a person's step (data-density on <html>) and a theme's step add up and are clamped to 0 down to -3, and a part's calc() gives its default at 0 and 4px per step. */
async function checkDensity(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px density: ${e.message}`));
  await openEditor(page, site);
  const read = (attr, base) =>
    page.evaluate(
      ([attr, base]) => {
        const root = document.documentElement;
        if (attr === null) root.removeAttribute('data-density');
        else root.setAttribute('data-density', attr);
        root.style.setProperty('--mo-sys-density-base', base);
        const probe = document.createElement('div');
        probe.style.height = 'calc(52px + var(--mo-sys-density) * var(--mo-sys-density-step))';
        document.body.append(probe);
        const style = getComputedStyle(root);
        // A variable's text is not resolved (clamp(…)): a margin of 1px per step is, and may be negative.
        const step = (name) => {
          probe.style.marginLeft = `calc(var(${name}) * 1px)`;
          return parseFloat(getComputedStyle(probe).marginLeft);
        };
        const got = {
          all: step('--mo-sys-density'),
          row: 0,
          space: style.getPropertyValue('--mo-ref-space-100').trim(),
        };
        probe.style.marginLeft = '';
        got.row = probe.getBoundingClientRect().height;
        probe.remove();
        root.removeAttribute('data-density');
        root.style.removeProperty('--mo-sys-density-base');
        return got;
      },
      [attr, base],
    );
  // [data-density, the theme's step, the step, a 52px row]: 0 down to -3 (Large went in 0.19.5, so a stale '1' and a positive theme step read as Medium)
  const cases = [
    [null, '0', 0, 52],
    ['0', '0', 0, 52],
    ['1', '0', 0, 52],
    [null, '1', 0, 52],
    ['-1', '0', -1, 48],
    ['-1', '-1', -2, 44],
    ['-1', '-3', -3, 40],
    [null, '-1', -1, 48],
    [null, '-2', -2, 44],
    [null, '-3', -3, 40],
    [null, '-5', -3, 40],
  ];
  for (const [attr, base, step, row] of cases) {
    const got = await read(attr, base);
    const want = `${step}/${row}`;
    const have = `${got.all}/${got.row}`;
    if (have !== want || got.space !== '8px')
      problems.push(
        `${width}px density: data-density ${attr}, theme step ${base}: expected ${want} (step/row), got ${have}, space-100 ${got.space}`,
      );
  }
  await page.close();
}

/** The skeleton loader takes the space of the content it stands for (M3: Skeleton loaders), so what is below it does not move when the content has loaded: on the editor's parts gallery (#developer/parts/ui), on a phone and a computer, each region of the SkeletonLoader part is as high loading as it is loaded, and its pulse sweeps one way (it does not alternate). */
async function checkSkeletonLoader(width, height) {
  const touch = width < 600;
  const label = `${width}px skeleton loader`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    reducedMotion: 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  const part = page.locator('[data-part="SkeletonLoader"]');
  await part.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: the SkeletonLoader part is not in the gallery`));
  if (!(await part.count())) return void (await page.close());
  await part.scrollIntoViewIfNeeded();
  const heights = () =>
    part.evaluate((el) =>
      [...el.querySelectorAll('.mo-skeleton-region')].map((r) => Math.round(r.getBoundingClientRect().height * 10) / 10),
    );
  const loading = await heights();
  const direction = await part.evaluate((el) => getComputedStyle(el.querySelector('.mo-skeleton-region.mo-is-loading')).animationDirection);
  if (direction !== 'normal') problems.push(`${label}: the pulse runs ${direction}, not one way`);
  await part.getByRole('button').first().click();
  await page.waitForTimeout(700);
  const loaded = await heights();
  if (!loading.length || loading.length !== loaded.length)
    problems.push(`${label}: expected the same regions loading and loaded (${loading} / ${loaded})`);
  loading.forEach((h, i) => {
    if (Math.abs(h - loaded[i]) > 0.5) problems.push(`${label}: region ${i} is ${h}px loading and ${loaded[i]}px loaded`);
  });
  await page.close();
}

/** The editor's lists show a skeleton while the site's files load (Pages, Posts, Media; M3: Skeleton loaders), only when the load runs past --mo-comp-skeleton-delay (M3's 200ms, the shortest loading state), and nothing moves when the rows arrive: with the files held back, the screen has its title and no skeleton at first, then the skeleton with `aria-busy`; with the files let through, its first row (or tile) is where the real one is, as wide, as high (a tile as wide), `aria-busy` is gone and so is the skeleton; with the files let through at once, the skeleton never shows. */
async function checkListLoading(width, height) {
  const touch = width < 600;
  const gate = (hold) => {
    let open;
    const opened = new Promise((r) => (open = r));
    return { open, hold, opened };
  };
  const pad = (n) => String(n).padStart(2, '0');
  const texts = Object.fromEntries(
    Array.from({ length: 30 }, (_, i) => [
      [`src/content/pages/page-${pad(i)}.md`, `---\ntitle: "Page ${pad(i)}"\n---\n\nText.\n`],
      [`src/content/blog/post-${pad(i)}.md`, `---\ntitle: "Post ${pad(i)}"\ndate: 2026-10-${pad((i % 28) + 1)}\n---\n\nText.\n`],
      [`public/images/uploads/2026/10/image-${pad(i)}.webp`, ''],
    ]).flat(),
  );
  const visit = async (hash, label, holdMs) => {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      locale: 'en-US',
      reducedMotion: 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    const g = gate(holdMs);
    // The site's files come through /api/github/files: hold them back until the gate opens (or `holdMs` has passed). The site has a few dozen
    // pages, posts and images, so the lists are longer than the window.
    const held = new Proxy(page, {
      get: (t, k) =>
        k === 'route'
          ? (url, handler) =>
              t.route(
                url,
                String(url).includes('/api/github/**')
                  ? async (r) => {
                      if (r.request().url().endsWith('/api/github/files'))
                        await Promise.race([g.opened, new Promise((x) => setTimeout(x, g.hold))]);
                      return handler(r);
                    }
                  : handler,
              )
          : typeof t[k] === 'function'
            ? t[k].bind(t)
            : t[k],
    });
    await page.addInitScript((h) => {
      if (location.pathname.startsWith('/editor')) location.hash = '#' + h;
      window.__skeletonSeen = false;
      window.__skeletonDelay = null;
      let created = 0;
      setInterval(() => {
        const l = document.querySelector('.mo-editor-list-loading');
        if (l && !created) created = performance.now();
        if (l && getComputedStyle(l).visibility === 'visible') {
          window.__skeletonSeen = true;
          window.__skeletonDelay ??= performance.now() - created;
        }
      }, 10);
    }, hash);
    const opening = openEditor(held, site, texts).catch(() => {});
    return { page, g, opening };
  };
  for (const [hash, name, tiles] of [
    ['list/pages', 'Pages', false],
    ['list/blog', 'Posts', false],
    ['files', 'Media', true],
  ]) {
    const label = `${width}px list loading (${name})`;
    // Held back: the skeleton shows after the delay, with aria-busy, and takes the real first row's place.
    const { page, g, opening } = await visit(hash, label, 60_000);
    // The rows (tiles) of the skeleton or, loaded, of the first group (Media: every tile): where each stands.
    const items = (inSkeleton) =>
      page.evaluate(
        ([tiles, inSkeleton]) => {
          const root = inSkeleton ? '.mo-editor-list-loading' : 'main#main-content';
          const all = [...document.querySelectorAll(tiles ? `${root} .mo-staggered-grid li` : `${root} .mo-list__item-container`)]
            .filter((e) => e.getBoundingClientRect().height > 0)
            .map((e) => {
              const r = e.getBoundingClientRect();
              return {
                top: Math.round(r.top * 2) / 2,
                left: Math.round(r.left * 2) / 2,
                width: Math.round(r.width * 2) / 2,
                height: Math.round(r.height * 2) / 2,
              };
            });
          if (inSkeleton) return all;
          if (!tiles) {
            // the rows up to the first group heading
            const visible = [...document.querySelectorAll('main#main-content .mo-list__item-container')].filter(
              (e) => e.getBoundingClientRect().height > 0,
            );
            const group = visible[0]?.closest('ul');
            const rows = visible.filter((e) => e.closest('ul') === group).map((e) => e.getBoundingClientRect());
            return rows.map((r) => ({
              top: Math.round(r.top * 2) / 2,
              left: Math.round(r.left * 2) / 2,
              width: Math.round(r.width * 2) / 2,
              height: Math.round(r.height * 2) / 2,
            }));
          }
          return all;
        },
        [tiles, inSkeleton],
      );
    await page.waitForSelector('.mo-editor-list-loading', { timeout: 30_000 }).catch(() => problems.push(`${label}: no loading screen`));
    await page.waitForTimeout(600);
    const shown = await page.evaluate(() => ({
      visible: getComputedStyle(document.querySelector('.mo-editor-list-loading') ?? document.body).visibility,
      busy: document.querySelector('.mo-editor-list-loading .mo-skeleton-region')?.getAttribute('aria-busy'),
    }));
    if (shown.visible !== 'visible') problems.push(`${label}: no skeleton after the delay (${shown.visible})`);
    const delay = await page.evaluate(() => window.__skeletonDelay);
    if (delay !== null && delay < 180)
      problems.push(`${label}: the skeleton shows ${Math.round(delay)}ms after the screen is drawn, before the 200ms delay`);
    if (shown.busy !== 'true') problems.push(`${label}: aria-busy is ${shown.busy} while loading`);
    const skeleton = await items(true);
    // 1. While the skeleton shows, nothing moves.
    await page.waitForTimeout(400);
    if (JSON.stringify(await items(true)) !== JSON.stringify(skeleton)) problems.push(`${label}: something moves while the skeleton shows`);
    // 2. It draws only what fills the screen (every item starts inside the window, the last one is the last that does), under one group heading.
    const drawn = await page.evaluate(() => ({
      headings: document.querySelectorAll('.mo-editor-list-loading .mo-editor-list-loading-group').length,
      height: innerHeight,
    }));
    if (!skeleton.length) problems.push(`${label}: no skeleton ${tiles ? 'tiles' : 'rows'}`);
    else {
      const outside = skeleton.filter((r) => r.top >= drawn.height).length;
      if (outside) problems.push(`${label}: ${outside} skeleton ${tiles ? 'tiles' : 'rows'} start below the window`);
      const step = tiles
        ? Math.min(...skeleton.filter((r) => r.left === skeleton[0].left && r.top > skeleton[0].top).map((r) => r.top - skeleton[0].top))
        : skeleton[1]
          ? skeleton[1].top - skeleton[0].top
          : 0;
      const lastOfColumn = Math.max(...skeleton.filter((r) => r.left === skeleton[0].left).map((r) => r.top));
      if (step && lastOfColumn + step < drawn.height)
        problems.push(
          `${label}: the skeleton does not fill the window (the last ${tiles ? 'tile' : 'row'} of a column starts at ${lastOfColumn})`,
        );
    }
    if (drawn.headings !== 1) problems.push(`${label}: the skeleton has ${drawn.headings} group headings, not 1`);
    g.open();
    await opening;
    await page.waitForSelector(tiles ? 'main#main-content .mo-editor-media-tile' : 'main#main-content a.mo-list__item-container', {
      timeout: 30_000,
    });
    await page.waitForTimeout(700);
    const real = await items(false);
    // 3. The rows up to the first group heading (Media: the first tile of each column) stand where the skeleton drew them.
    if (!real.length) problems.push(`${label}: no loaded ${tiles ? 'tiles' : 'rows'}`);
    else {
      const pairs = tiles
        ? [...new Set(skeleton.map((r) => r.left))].map((left) => [
            skeleton.find((r) => r.left === left),
            real.find((r) => r.left === left),
          ])
        : skeleton.slice(0, real.length).map((r, i) => [r, real[i]]);
      for (const [s, r] of pairs) {
        if (!s || !r) problems.push(`${label}: a ${tiles ? 'column' : 'row'} of the skeleton has no loaded counterpart`);
        else
          for (const key of tiles ? ['top', 'left', 'width'] : ['top', 'left', 'width', 'height'])
            if (Math.abs(s[key] - r[key]) > 0.5)
              problems.push(
                `${label}: a ${tiles ? 'first tile of a column' : 'row of the first group'} moves, its ${key} is ${s[key]} loading and ${r[key]} loaded`,
              );
      }
    }
    const left = await page.evaluate(() => ({
      busy: document.querySelectorAll('[aria-busy="true"]').length,
      skeletons: document.querySelectorAll('.mo-editor-list-loading, .mo-editor-list-leaving').length,
    }));
    if (left.busy) problems.push(`${label}: ${left.busy} regions are still aria-busy once loaded`);
    if (left.skeletons) problems.push(`${label}: the skeleton is still there once loaded`);
    await page.close();
    // Not held: the files come before the delay, so the skeleton never shows.
    const quick = await visit(hash, label, 0);
    await quick.opening;
    await quick.page.waitForTimeout(800);
    if (await quick.page.evaluate(() => window.__skeletonSeen))
      problems.push(`${label}: the skeleton showed for a load shorter than its delay`);
    await quick.page.close();
  }
}

/** The start screen shows its widgets' skeleton while it waits, for the site's files and then for the dashboard from the Worker (M3: Skeleton loaders), only when the wait runs past --mo-comp-skeleton-delay: with either held back, the screen has its title and no skeleton at first, then the skeleton in the dashboard's grid (as many columns as the loaded dashboard) with `aria-busy`, only as many cards as start inside the window; with it let through, the first card of each column is where the real card is and as wide, `aria-busy` and the skeleton are gone; let through at once, the skeleton never shows. */
async function checkStartLoading(width, height) {
  const pkg = JSON.parse(readFileSync(join(fileURLToPath(new URL('../..', import.meta.url)), 'package.json'), 'utf8'));
  const touch = width < 600;
  for (const held of ['files', 'dashboard']) {
    const label = `${width}px start loading (${held} held back)`;
    const visit = async (holdMs) => {
      const page = await browser.newPage({
        viewport: { width, height },
        hasTouch: touch,
        isMobile: touch,
        locale: 'en-US',
        reducedMotion: 'no-preference',
      });
      page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
      let open;
      const opened = new Promise((r) => (open = r));
      const wait = () => Promise.race([opened, new Promise((x) => setTimeout(x, holdMs))]);
      const proxy = new Proxy(page, {
        get: (t, k) =>
          k === 'route'
            ? (url, handler) =>
                t.route(url, async (r) => {
                  const u = r.request().url();
                  // Nothing above the dashboard on the start screen (an update to tell of, the first-run card), so its place does not depend on them.
                  if (u.endsWith('/api/cms'))
                    return r.fulfill({
                      contentType: 'application/json',
                      body: JSON.stringify({ running: pkg.version, token: true, kv: true }),
                    });
                  if (
                    holdMs &&
                    ((held === 'files' && u.endsWith('/api/github/files')) || (held === 'dashboard' && u.endsWith('/api/dashboard')))
                  )
                    await wait();
                  return handler(r);
                })
            : typeof t[k] === 'function'
              ? t[k].bind(t)
              : t[k],
      });
      await page.addInitScript(
        ([seen, closed]) => {
          localStorage.setItem('editor-seen-versions', seen);
          localStorage.setItem('editor-first-run-closed', closed);
        },
        [JSON.stringify({ v: STORE_VERSION, data: { cms: pkg.version, apps: {} } }), 'true'],
      );
      await page.addInitScript(() => {
        window.__skeletonSeen = false;
        window.__t = {};
        setInterval(() => {
          const e = document.querySelector('.mo-editor-start-loading');
          if (e && !window.__t.exists) window.__t.exists = performance.now();
          if (!e && window.__t.exists && !window.__t.gone) window.__t.gone = performance.now();
          const l = document.querySelector('.mo-editor-start-loading');
          if (l && getComputedStyle(l).visibility === 'visible') {
            window.__skeletonSeen = true;
          }
        }, 10);
      });
      const opening = openEditor(proxy, site).catch(() => {});
      return { page, open, opening };
    };
    // The first card of each column: where it stands and how wide it is, in the skeleton or, loaded, in the dashboard.
    const firsts = (page, skeleton) =>
      page.evaluate((skeleton) => {
        const grid = document.querySelector(
          skeleton ? '.mo-editor-start-loading .mo-editor-dashboard-grid' : 'main#main-content .mo-editor-dashboard-grid',
        );
        const cards = [...(grid?.querySelectorAll(':scope > .mo-editor-widget-slot') ?? [])]
          .map((e) => [e, e.getBoundingClientRect()])
          .filter(([, r]) => r.height > 0)
          .map(([e, r]) => ({
            top: Math.round(r.top * 2) / 2,
            left: Math.round(r.left * 2) / 2,
            width: Math.round(r.width * 2) / 2,
            height: r.height,
            what: e.querySelector('[data-widget]')?.dataset.widget ?? '',
            text: (e.textContent ?? '').slice(0, 90),
          }));
        const columns = [...new Set(cards.map((c) => c.left))];
        return { cards, columns: columns.length, firsts: columns.map((left) => cards.find((c) => c.left === left)) };
      }, skeleton);
    const { page, open, opening } = await visit(60_000);
    if (held === 'files') {
      // While the files load, the notices above the dashboard are not known: the title and no skeleton, however long it takes.
      await page.waitForTimeout(900);
      const early = await page.evaluate(() => ({
        skeleton: document.querySelectorAll('.mo-editor-start-loading').length,
      }));
      if (early.skeleton) problems.push(`${label}: a skeleton shows while the files load`);
      open();
      await opening;
      await page.close();
      continue;
    }
    await page.waitForSelector('.mo-editor-start-loading', { timeout: 30_000 }).catch(() => problems.push(`${label}: no loading screen`));
    await page.waitForTimeout(600);
    const shown = await page.evaluate(() => ({
      visible: getComputedStyle(document.querySelector('.mo-editor-start-loading') ?? document.body).visibility,
      busy: document.querySelector('.mo-editor-start-loading .mo-skeleton-region')?.getAttribute('aria-busy'),
      height: innerHeight,
    }));
    if (shown.visible !== 'visible') problems.push(`${label}: no skeleton after the delay (${shown.visible})`);
    if (shown.busy !== 'true') problems.push(`${label}: aria-busy is ${shown.busy} while loading`);
    const skeleton = await firsts(page, true);
    const outside = skeleton.cards.filter((c) => c.top >= shown.height).length;
    if (outside) problems.push(`${label}: ${outside} skeleton cards start below the window`);
    await page.waitForTimeout(400);
    if (JSON.stringify((await firsts(page, true)).cards) !== JSON.stringify(skeleton.cards))
      problems.push(`${label}: something moves while the skeleton shows`);
    open();
    await opening;
    await page
      .waitForSelector('main#main-content .mo-editor-dashboard-grid > *', { timeout: 30_000 })
      .catch(() => problems.push(`${label}: no dashboard once loaded`));
    await page.waitForTimeout(700);
    const real = await firsts(page, false);
    for (const s of skeleton.firsts) {
      const r = real.firsts.find((c) => c.left === s.left);
      if (!r) problems.push(`${label}: a column of the skeleton (at ${s.left}) has no loaded counterpart`);
      else
        for (const key of ['top', 'left', 'width'])
          if (Math.abs(s[key] - r[key]) > 0.5)
            problems.push(`${label}: the first card of a column moves, its ${key} is ${s[key]} loading and ${r[key]} loaded`);
    }
    // Each card is as high as its widget draws, in a column of this width (to a line of text: where a narrow column wraps a line differs a little between machines' text rendering).
    skeleton.cards.forEach((c, i) => {
      const r = real.cards[i];
      if (r && Math.abs(c.height - r.height) > 24)
        problems.push(
          `${label}: card ${i + 1} is ${c.height} px high as a skeleton (${c.what}) and ${r.height} px loaded (${r.text}), ${r.width} px wide`,
        );
    });
    // The skeleton is the dashboard's own grid: as many columns as the loaded dashboard has.
    if (skeleton.columns !== real.columns)
      problems.push(`${label}: the skeleton has ${skeleton.columns} columns and the loaded dashboard ${real.columns}`);
    const left = await page.evaluate(() => ({
      busy: document.querySelectorAll('[aria-busy="true"]').length,
      skeletons: document.querySelectorAll('.mo-editor-start-loading, .mo-editor-list-leaving').length,
    }));
    if (left.busy) problems.push(`${label}: ${left.busy} regions are still aria-busy once loaded`);
    if (left.skeletons) problems.push(`${label}: the skeleton is still there once loaded`);
    await page.close();
    // Not held: everything comes before the delay, so the skeleton never shows.
    const quick = await visit(0);
    await quick.opening;
    await quick.page.waitForTimeout(800);
    // The load is as quick as the machine lets it be: the skeleton is allowed once its wait ran past the delay (200 ms).
    const quickWait = await quick.page.evaluate(() => ({
      seen: window.__skeletonSeen,
      waited: (window.__t.gone ?? performance.now()) - (window.__t.exists ?? 0),
    }));
    if (quickWait.seen && quickWait.waited < 200)
      problems.push(`${label}: the skeleton showed for a load shorter than its delay (${Math.round(quickWait.waited)} ms)`);
    await quick.page.close();
  }
}

/** Both waits slow (the files, then the dashboard), the usual case: the skeleton comes once after --mo-comp-skeleton-delay and stays until the widgets arrive, with no frame without it in between and none that shows it for less than the fade (a cross-fade, never a cut). */
async function checkStartLoadingBoth(width, height) {
  const pkg = JSON.parse(readFileSync(join(fileURLToPath(new URL('../..', import.meta.url)), 'package.json'), 'utf8'));
  const touch = width < 600;
  for (const [files, dashboard, shows] of [
    [700, 700, true],
    [300, 700, true],
    [700, 100, false],
  ]) {
    const label = `${width}px start loading (files ${files} ms, then dashboard ${dashboard} ms)`;
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
      locale: 'en-US',
      reducedMotion: 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    const proxy = new Proxy(page, {
      get: (t, k) =>
        k === 'route'
          ? (url, handler) =>
              t.route(url, async (r) => {
                const u = r.request().url();
                if (u.endsWith('/api/cms'))
                  return r.fulfill({
                    contentType: 'application/json',
                    body: JSON.stringify({ running: pkg.version, token: true, kv: true }),
                  });
                if (u.endsWith('/api/github/files')) await new Promise((x) => setTimeout(x, files));
                if (u.endsWith('/api/dashboard')) await new Promise((x) => setTimeout(x, dashboard));
                return handler(r);
              })
          : typeof t[k] === 'function'
            ? t[k].bind(t)
            : t[k],
    });
    await page.addInitScript(
      ([seen, closed]) => {
        localStorage.setItem('editor-seen-versions', seen);
        localStorage.setItem('editor-first-run-closed', closed);
        // One sample per frame: is a skeleton on screen (the live one or the copy that fades out), and are the widgets there.
        window.__frames = [];
        const tick = () => {
          const live = document.querySelector('.mo-editor-start-loading');
          const shown = (live && getComputedStyle(live).visibility === 'visible') || !!document.querySelector('.mo-editor-list-leaving');
          const widgets = !!document.querySelector('main#main-content .mo-editor-dashboard-grid > *');
          window.__frames.push({ t: performance.now(), shown, widgets });
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      [JSON.stringify({ v: STORE_VERSION, data: { cms: pkg.version, apps: {} } }), 'true'],
    );
    await openEditor(proxy, site).catch(() => {});
    await page
      .waitForSelector('main#main-content .mo-editor-dashboard-grid > *', { timeout: 30_000 })
      .catch(() => problems.push(`${label}: no dashboard once loaded`));
    await page.waitForTimeout(600);
    const frames = await page.evaluate(() => window.__frames);
    const first = frames.findIndex((f) => f.shown);
    const arrived = frames.findIndex((f) => f.widgets);
    if (!shows) {
      if (first >= 0) problems.push(`${label}: the skeleton showed for a dashboard wait shorter than its delay`);
    } else if (first < 0) problems.push(`${label}: the skeleton never showed`);
    else {
      // Never while the files load (the page's clock starts before the request, so the files' wait is part of it) and not before the delay after them.
      if (frames[first].t < files + 200)
        problems.push(
          `${label}: the skeleton showed at ${Math.round(frames[first].t)} ms, before the files' ${files} ms and the delay were over`,
        );
      // A frame without a skeleton, after it first showed and before the widgets came.
      const gap = frames.slice(first, arrived < 0 ? undefined : arrived).filter((f) => !f.shown).length;
      if (gap) problems.push(`${label}: ${gap} frames without a skeleton between its first showing and the widgets`);
      // Once shown, it stays at least as long as the fade (140 ms) from its first frame.
      const last = frames.findLastIndex((f) => f.shown);
      if (frames[last].t - frames[first].t < 140)
        problems.push(`${label}: the skeleton showed for ${Math.round(frames[last].t - frames[first].t)} ms, less than its fade`);
    }
    await page.close();
  }
}

/** With notices above the dashboard (an update to tell of, the first-run card: nothing is stubbed) and the dashboard slow, the first card of the skeleton stands where the widgets' first card comes (within 1 px): the skeleton starts once the files, and so the notices, are there. */
async function checkStartLoadingNotice(width, height) {
  const touch = width < 600;
  const label = `${width}px start loading (with the notices above the dashboard)`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    reducedMotion: 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  let open;
  const opened = new Promise((r) => (open = r));
  const proxy = new Proxy(page, {
    get: (t, k) =>
      k === 'route'
        ? (url, handler) =>
            t.route(url, async (r) => {
              if (r.request().url().endsWith('/api/dashboard')) await opened;
              return handler(r);
            })
        : typeof t[k] === 'function'
          ? t[k].bind(t)
          : t[k],
  });
  const opening = openEditor(proxy, site).catch(() => {});
  await page.waitForSelector('.mo-editor-start-loading', { timeout: 30_000 }).catch(() => problems.push(`${label}: no skeleton`));
  await page.waitForTimeout(600);
  const tops = (skeleton) =>
    page.evaluate((skeleton) => {
      const grid = document.querySelector(
        skeleton ? '.mo-editor-start-loading .mo-editor-dashboard-grid' : 'main#main-content .mo-editor-dashboard-grid',
      );
      const lefts = new Map();
      for (const e of grid?.querySelectorAll(':scope > .mo-editor-widget-slot') ?? []) {
        const r = e.getBoundingClientRect();
        if (r.height && !lefts.has(Math.round(r.left))) lefts.set(Math.round(r.left), r.top);
      }
      return {
        tops: [...lefts],
        notice: grid?.closest('main')?.querySelectorAll('.mo-notice, [role="status"], [role="alert"]').length ?? 0,
      };
    }, skeleton);
  const before = await tops(true);
  open();
  await opening;
  await page
    .waitForSelector('main#main-content .mo-editor-dashboard-grid > *', { timeout: 30_000 })
    .catch(() => problems.push(`${label}: no dashboard once loaded`));
  await page.waitForTimeout(700);
  const after = await tops(false);
  for (const [left, top] of before.tops) {
    const real = after.tops.find(([l]) => l === left);
    if (!real) problems.push(`${label}: a column at ${left} has no loaded counterpart`);
    else if (Math.abs(real[1] - top) > 1)
      problems.push(`${label}: the first card of the column at ${left} moves from ${Math.round(top)} to ${Math.round(real[1])}`);
  }
  if (!before.tops.length) problems.push(`${label}: the skeleton has no cards`);
  await page.close();
}

/** Four theme buttons that M3 draws as text buttons are text buttons (task 23, owner, 27 Nov 2026, which ends the outlined ones of 26 Nov 2026): the snackbar's action, the rich tooltip's action, and Cancel and OK of the date picker and of the time picker. On the editor's parts gallery (#developer/parts/ui) and the demo's /ui/ page, on a phone and a computer, light and dark, each of them has the text button's look (class, no edge, corner full, the same label size as another text button) and Tab gives it a focus ring. */
async function checkTextButtons(width, height, scheme, where) {
  const touch = width < 600;
  const label = `${width}px ${scheme} text buttons (${where})`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (where === 'demo') {
    if (!(await openUiPage(page, label))) return void (await page.close());
  } else {
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#developer/parts/ui'));
    await page
      .locator('.mo-snackbar__action')
      .first()
      .waitFor({ timeout: 30_000 })
      .catch(() => {});
  }
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total + height; y += height - 100) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(20);
  }
  const selectors = {
    'snackbar action': '.mo-snackbar__action',
    'tooltip action': '.mo-tooltip__action',
    'date picker Cancel and OK': '.mo-date-picker__actions .mo-button',
    'time picker Cancel and OK': '.mo-time-picker__actions .mo-button',
  };
  const reference = await page.evaluate(() => {
    const b = document.querySelector('.mo-button.mo-is-text:not(.mo-snackbar__action):not(.mo-tooltip__action)');
    return b ? { font: getComputedStyle(b).fontSize, weight: getComputedStyle(b).fontWeight } : null;
  });
  for (const [name, selector] of Object.entries(selectors)) {
    const buttons = page.locator(selector);
    const count = await buttons.count();
    if (!count) {
      problems.push(`${label}: no ${name} found`);
      continue;
    }
    for (let i = 0; i < count; i++) {
      const b = buttons.nth(i);
      if (!(await b.evaluate((el) => el.getClientRects().length > 0))) continue;
      await b.scrollIntoViewIfNeeded();
      const seen = await b.evaluate((el) => {
        const cs = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return {
          outlined: el.classList.contains('mo-is-outlined'),
          text: el.classList.contains('mo-is-text'),
          edge: cs.boxShadow,
          radius: parseFloat(cs.borderTopLeftRadius),
          height: box.height,
          font: cs.fontSize,
          weight: cs.fontWeight,
        };
      });
      if (seen.outlined || !seen.text) problems.push(`${label}: ${name} #${i} is not a text button`);
      if (/inset/.test(seen.edge)) problems.push(`${label}: ${name} #${i} has an outline (${seen.edge})`);
      if (seen.radius < seen.height / 2 - 0.5) problems.push(`${label}: ${name} #${i} corner is ${seen.radius}px, not full`);
      if (reference && (seen.font !== reference.font || seen.weight !== reference.weight))
        problems.push(
          `${label}: ${name} #${i} label is ${seen.font}/${seen.weight}, another text button has ${reference.font}/${reference.weight}`,
        );
    }
    // Tab reaches it: focus the control before it, press Tab, and the ring (:focus-visible) is drawn.
    await page.evaluate(() => document.activeElement?.blur?.());
    await buttons.first().focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || !el.matches(':focus-visible')) return false;
      const cs = getComputedStyle(el);
      return (parseFloat(cs.outlineWidth) || 0) > 0 && cs.outlineStyle !== 'none';
    });
    if (!focused) problems.push(`${label}: ${name} shows no focus ring for the keyboard`);
  }
  await page.close();
}

/** A danger button (`tone="error"`, owner, 26 Nov 2026; docs/material-deviations.md, TB6) is drawn in the error role: outlined, its label and its 1 px edge are `error`; filled, its container is `error` and its label `on-error`. On the editor's parts gallery (#developer/parts/ui) and the demo's /ui/ page, on a phone and a computer, light and dark, and a keyboard's Tab gives it a focus ring. */
async function checkErrorTone(width, height, scheme, where) {
  const touch = width < 600;
  const label = `${width}px ${scheme} error tone (${where})`;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: touch,
    isMobile: touch,
    locale: 'en-US',
    colorScheme: scheme,
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (where === 'demo') {
    if (!(await openUiPage(page, label))) return void (await page.close());
  } else {
    await openEditor(page, site);
    await page.evaluate(() => (location.hash = '#developer/parts/ui'));
  }
  await page
    .locator('[data-error-tone]')
    .first()
    .waitFor({ timeout: 30_000 })
    .catch(() => {});
  for (const kind of ['outlined', 'filled']) {
    const button = page.locator(`[data-error-tone="${kind}"]`).first();
    if (!(await button.count())) {
      problems.push(`${label}: no ${kind} error button found`);
      continue;
    }
    await button.scrollIntoViewIfNeeded();
    const seen = await button.evaluate((el) => {
      const role = (name) => {
        const probe = document.createElement('i');
        probe.style.color = `var(--mo-sys-color-${name})`;
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      };
      const cs = getComputedStyle(el);
      return {
        cls: el.className,
        color: cs.color,
        background: cs.backgroundColor,
        edge: cs.boxShadow,
        error: role('error'),
        onError: role('on-error'),
      };
    });
    if (!/mo-is-error/.test(seen.cls)) problems.push(`${label}: ${kind} error button has no error tone (${seen.cls})`);
    if (kind === 'outlined') {
      if (seen.color !== seen.error) problems.push(`${label}: outlined label is ${seen.color}, not the error role ${seen.error}`);
      if (!seen.edge.includes(seen.error) || !/ 1px\b/.test(seen.edge))
        problems.push(`${label}: outlined edge is not 1 px error (${seen.edge})`);
    } else {
      if (seen.background !== seen.error)
        problems.push(`${label}: filled container is ${seen.background}, not the error role ${seen.error}`);
      if (seen.color !== seen.onError) problems.push(`${label}: filled label is ${seen.color}, not on-error ${seen.onError}`);
    }
    if (kind === 'outlined' && !touch) {
      // The state layers take the label colour: the error role at the hover opacity, never the primary.
      await button.hover();
      await page.waitForTimeout(800);
      const hov = await button.evaluate((el) => {
        const probe = document.createElement('i');
        probe.style.background =
          'color-mix(in srgb, var(--mo-sys-color-error) calc(var(--mo-sys-state-hover-state-layer-opacity) * 100%), transparent)';
        document.body.append(probe);
        const want = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return { got: getComputedStyle(el).backgroundColor, want };
      });
      if (hov.got !== hov.want)
        problems.push(`${label}: outlined hover layer is ${hov.got}, not the error role at the hover opacity (${hov.want})`);
      await page.mouse.move(0, 0);
    }
    await page.evaluate(() => document.activeElement?.blur?.());
    await button.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const ring = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || !el.matches(':focus-visible')) return false;
      const cs = getComputedStyle(el);
      return (parseFloat(cs.outlineWidth) || 0) > 0 && cs.outlineStyle !== 'none';
    });
    if (!ring) problems.push(`${label}: ${kind} error button shows no focus ring for the keyboard`);
  }
  if (where === 'editor') {
    // The image field's Remove only empties a field before saving: it stays a text button, not red.
    await page.evaluate(() => (location.hash = '#developer/parts/editor'));
    await page
      .locator('.mo-editor-image-pick')
      .first()
      .waitFor({ timeout: 30_000 })
      .catch(() => {});
    const remove = page.locator('.mo-editor-image-pick').getByRole('button', { name: 'Remove' }).first();
    if (!(await remove.count())) problems.push(`${label}: no Remove button in the image field sample`);
    else {
      const cls = (await remove.getAttribute('class')) ?? '';
      if (!/\bmo-is-text\b/.test(cls) || /\bmo-is-error\b/.test(cls))
        problems.push(`${label}: the image field's Remove is not a plain text button (${cls})`);
    }
  }
  await page.close();
}

export function register(unit) {
  unit('checkDensity 375', () => checkDensity(375, 740));
  unit('checkDensity 1280', () => checkDensity(1280, 900));
  unit('checkDensityParts 375', () => checkDensityParts(375, 740, true));
  unit('checkDensityParts 1280', () => checkDensityParts(1280, 900, false));
  unit('checkDensityLayout 375', () => checkDensityLayout(375, 740));
  unit('checkDensityLayout 1280', () => checkDensityLayout(1280, 900));
  unit('checkDensityTable 375', () => checkDensityTable(375, 740));
  unit('checkDensityTable 1280', () => checkDensityTable(1280, 900));
  unit('checkDensityScreens 375', () => checkDensityScreens(375, 740));
  unit('checkDensityScreens 1280', () => checkDensityScreens(1280, 900));
  unit('checkDensityTargets 390', () => checkDensityTargets(390, 844, true));
  unit('checkDensityTargets 1280', () => checkDensityTargets(1280, 900, false));
  for (const [width, height] of [
    [390, 844],
    [1280, 900],
  ])
    for (const scheme of ['light', 'dark']) unit(`checkChipRowFocus ${width} ${scheme}`, () => checkChipRowFocus(width, height, scheme));
  unit('checkSkeletonLoader 390', () => checkSkeletonLoader(390, 844));
  unit('checkSkeletonLoader 1280', () => checkSkeletonLoader(1280, 900));
  unit('checkListLoading 390', () => checkListLoading(390, 844));
  unit('checkListLoading 1280', () => checkListLoading(1280, 900));
  unit('checkStartLoading 390', () => checkStartLoading(390, 844));
  unit('checkStartLoading 840', () => checkStartLoading(840, 900));
  unit('checkStartLoading 1280', () => checkStartLoading(1280, 900));
  unit('checkStartLoading 600', () => checkStartLoading(600, 900));
  unit('checkStartLoading 720', () => checkStartLoading(720, 900));
  unit('checkStartLoading 1100', () => checkStartLoading(1100, 900));
  unit('checkStartLoadingNotice 390', () => checkStartLoadingNotice(390, 844));
  unit('checkStartLoadingNotice 840', () => checkStartLoadingNotice(840, 900));
  unit('checkStartLoadingNotice 1280', () => checkStartLoadingNotice(1280, 900));
  unit('checkStartLoadingBoth 390', () => checkStartLoadingBoth(390, 844));
  unit('checkStartLoadingBoth 840', () => checkStartLoadingBoth(840, 900));
  unit('checkStartLoadingBoth 1280', () => checkStartLoadingBoth(1280, 900));
  unit('checkDensitySetting 375', () => checkDensitySetting(375, 740));
  unit('checkDensitySetting 1280', () => checkDensitySetting(1280, 900));
  for (const [width, height] of [
    [390, 844],
    [1280, 900],
  ])
    for (const scheme of ['light', 'dark'])
      for (const where of ['editor', 'demo'])
        unit(`checkTextButtons ${width} ${scheme} ${where}`, () => checkTextButtons(width, height, scheme, where));
  for (const [width, height] of [
    [390, 844],
    [1280, 900],
  ])
    for (const scheme of ['light', 'dark'])
      for (const where of ['editor', 'demo'])
        unit(`checkErrorTone ${width} ${scheme} ${where}`, () => checkErrorTone(width, height, scheme, where));
}
