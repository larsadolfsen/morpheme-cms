import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { CMS_STATUS, openEditor } from '../built-site.mjs';
import {
  ROOT,
  browser,
  enApps,
  enApp,
  enCms,
  enCommon,
  enDashboard,
  enForms,
  enLibrary,
  fallbackAt,
  missingIcon,
  opened,
  phosphorProblems,
  problems,
  settingsRows,
  shots,
  shownItems,
  site,
} from './support/context.mjs';
import { allowedKeys, collect, compare, keysOf, problemsOf, readAllowlist, scan, scanRuns, codeViolations } from '../a11y.mjs';
import { activeTheme, isMaterialTheme } from '../theme-statement.mjs';
import { shortfall } from './support/statement.mjs';
import { judge, keyboardRuns, viewportOf, walk } from '../keyboard.mjs';
import * as announce from '../announce.mjs';
import * as announceFlows from '../announce-flows.mjs';
import { PHONE_FLOWS, FLOWS, SITE_FLOW, runFlow, runSiteFlow } from '../keyboard-flows.mjs';

const wcagOn = () => process.env.WCAG_CHECKS === '1';

const FOCUS_ALLOW = [];
async function checkFocusIndicators(width, hash) {
  const label = `${width}px focus indicators ${hash || 'start'}`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height: phone ? 800 : 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate((h) => (location.hash = h), hash);
  await page.waitForTimeout(800);
  await page.mouse.move(0, 0);
  await page.evaluate(() => document.activeElement?.blur());
  const lum = (r, g, b) => {
    const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const seen = new Set();
  let stops = 0;
  for (let i = 0; i < 400; i++) {
    await page.keyboard.press('Tab');
    await page.waitForTimeout(150);
    const hasStop = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return false;
      e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      return true;
    });
    if (hasStop) await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const info = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      let box = e.getBoundingClientRect();
      if (box.width < 4 || box.height < 4) box = (e.closest('label') ?? e.parentElement).getBoundingClientRect();
      const cls = typeof e.className === 'string' ? e.className.trim().split(/\s+/).join('.') : '';
      return {
        name: `${e.tagName.toLowerCase()}${cls ? `.${cls}` : ''}${e.getAttribute('aria-label') ? `[${e.getAttribute('aria-label')}]` : ''}`,
        key: `${e.outerHTML.slice(0, 160)}@${Math.round(box.x)},${Math.round(box.y)}`,
        x: box.x,
        y: box.y,
        w: box.width,
        h: box.height,
      };
    });
    if (!info) break;
    if (seen.has(info.key)) break;
    seen.add(info.key);
    const pad = 12;
    const vh = phone ? 800 : 900;
    if (info.w < 4 || info.h < 4 || info.y + info.h < 0 || info.y > vh - 4 || info.x + info.w < 0 || info.x > width - 4) continue;
    const x = Math.max(0, Math.floor(info.x - pad));
    const y = Math.max(0, Math.floor(info.y - pad));
    const clip = { x, y, width: Math.ceil(Math.min(info.w + 2 * pad, width - x)), height: Math.ceil(Math.min(info.h + 2 * pad, vh - y)) };
    const focused = await page.screenshot({ clip }).catch(() => null);
    if (!focused) continue;
    stops++;
    await page.evaluate(() => document.activeElement.blur());
    await page.waitForTimeout(250);
    const plain = await page.screenshot({ clip });
    const a = await sharp(focused).raw().toBuffer({ resolveWithObject: true });
    const b = await sharp(plain).raw().toBuffer();
    const channels = a.info.channels;
    let changed = 0;
    let best = 1;
    for (let k = 0; k < a.data.length; k += channels) {
      if (Math.abs(a.data[k] - b[k]) + Math.abs(a.data[k + 1] - b[k + 1]) + Math.abs(a.data[k + 2] - b[k + 2]) <= 24) continue;
      changed++;
      const l1 = lum(a.data[k], a.data[k + 1], a.data[k + 2]);
      const l2 = lum(b[k], b[k + 1], b[k + 2]);
      best = Math.max(best, (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
    }
    if (FOCUS_ALLOW.some((allowed) => allowed.match.test(info.name))) continue;
    if (changed < 12 || best < 3) await sharp(focused).toFile(join(shots, `focus-${width}-${stops}.png`));
    if (changed < 12) problems.push(`${label}: ${info.name} shows no indicator when it has the keyboard focus`);
    else if (best < 3 && wcagOn())
      shortfall(
        '1.4.11',
        'focus-ring',
        `${label}: the focus indicator of ${info.name} (${info.key}) has ${best.toFixed(2)}:1 contrast, under 3:1`,
      );
    else if (best < 3)
      console.log(
        `${label}: the focus indicator of ${info.name} (${info.key}) has ${best.toFixed(2)}:1 contrast, under 3:1 (measured, not failed)`,
      );
  }
  if (stops < 5) problems.push(`${label}: only ${stops} stops were checked`);
  await page.close();
}

async function checkUpdatesCard(width, height) {
  const label = `${width}px`;
  const tall = readFileSync(fileURLToPath(new URL('../../release-notes/editions/0.16.webp', import.meta.url)));
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label} start: ${e.message}`));
  await page.route('**/_astro/*.webp', (r) => r.fulfill({ body: tall, contentType: 'image/webp' }));
  await openEditor(page, site);
  await page.waitForSelector('#updates-title');
  await page.waitForTimeout(500);
  const box = await page.evaluate(() => {
    const card = document.querySelector('#updates-title').closest('section');
    const r = (e) => e && e.getBoundingClientRect().toJSON();
    const cells = [...document.querySelectorAll('.mo-editor-widgets > *')].map(r).filter((b) => b.height > 0);
    return {
      card: r(card),
      img: r(card.querySelector('img')),
      buttons: [...card.querySelectorAll('.mo-filled-card__actions a, .mo-filled-card__actions button')].map(r),
      credit: r(card.querySelector('.mo-filled-card__supporting a')),
      cells,
    };
  });
  const inside = (b) =>
    b.top >= box.card.top - 1 && b.bottom <= box.card.bottom + 1 && b.left >= box.card.left - 1 && b.right <= box.card.right + 1;
  if (box.img && !inside(box.img)) problems.push(`${label} start: the edition photo is painted outside its card`);
  if (box.buttons.some((b) => !inside(b))) problems.push(`${label} start: a button of the "New in" card is outside the card`);
  if (box.cells.some((c) => c.top < box.card.bottom - 1)) problems.push(`${label} start: the "New in" card overlaps the widgets under it`);
  if (box.img && (!box.credit || !inside(box.credit))) problems.push(`${label} start: the edition photo's credit is not on the card`);
  await page.close();
}

async function checkStartGaps(width, height) {
  const label = `${width}px start gaps`;
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.waitForSelector('.mo-editor-start-cards');
  await page.waitForTimeout(500);
  const gaps = await page.evaluate(() => {
    const boxes = [
      ...document.querySelectorAll('.mo-editor-start-cards > *:not(.mo-editor-stack-200, .mo-editor-start-cards), .mo-editor-widgets > *'),
    ]
      .filter(
        (e) =>
          !e.parentElement.parentElement?.classList.contains('mo-editor-start-cards') ||
          e.parentElement.classList.contains('mo-editor-widgets'),
      )
      .map((e) => e.getBoundingClientRect())
      .filter((b) => b.height > 0)
      .sort((a, b) => a.top - b.top);
    const out = [];
    for (let i = 1; i < boxes.length; i++)
      if (boxes[i].left < boxes[i - 1].right && boxes[i].top >= boxes[i - 1].bottom - 1)
        out.push(Math.round(boxes[i].top - boxes[i - 1].bottom));
    return out;
  });
  if (gaps.some((g) => g !== 8)) problems.push(`${label}: the gaps between the cards are ${gaps.join(', ')} px, not all 8`);
  const flatWhenStatic = await page.evaluate(async () => {
    const bar = document.querySelector('.mo-app-bar');
    scrollTo(0, 200);
    await new Promise((done) => setTimeout(done, 200));
    return scrollY === 0 || ['sticky', 'fixed'].includes(getComputedStyle(bar).position) || !bar.hasAttribute('data-stuck');
  });
  if (!flatWhenStatic) problems.push(`${label}: the top app bar scrolls away with the page but took its on-scroll state`);
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.move(width / 2, height / 2);
  if (await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 400)) {
    const away = () =>
      page.evaluate(() => {
        const bar = document.querySelector('.mo-app-bar');
        return bar.getBoundingClientRect().top < 0 || getComputedStyle(bar).visibility !== 'visible';
      });
    const settles = async (expected) => {
      for (let i = 0; i < 30 && (await away()) !== expected; i++) await page.waitForTimeout(100);
      return (await away()) === expected;
    };
    await page.mouse.wheel(0, 400);
    if (!(await settles(true))) problems.push(`${label}: the top app bar stays in place when the page scrolls down, should hide`);
    await page.mouse.wheel(0, -100);
    if (!(await settles(false))) problems.push(`${label}: the top app bar does not come back when the page scrolls up a little`);
  }
  await page.close();
}

async function checkMainNavColor(width, height) {
  const label = `${width}px main navigation colour`;
  for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
    page.on('pageerror', (e) => problems.push(`${label} ${scheme}: ${e.message}`));
    await openEditor(page, site);
    await page.waitForSelector('.mo-editor-main-rail-frame, .mo-navigation-drawer__standard, .mo-editor-main-drawer-frame', {
      state: 'attached',
    });
    await page.waitForTimeout(500);
    const measure = () =>
      page.evaluate(() => {
        const paint = (role) => {
          const probe = document.createElement('div');
          probe.style.cssText = `position:fixed;inline-size:1px;block-size:1px;background:var(--mo-sys-color-${role})`;
          document.body.append(probe);
          const c = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return c;
        };
        const bg = (sel) => {
          const e = document.querySelector(sel);
          return e && e.getBoundingClientRect().width > 0 ? getComputedStyle(e).backgroundColor : null;
        };
        return {
          container: paint('surface-container'),
          containerLow: paint('surface-container-low'),
          surface: paint('surface'),
          rail: bg('.mo-editor-main-rail-frame'),
          drawer: bg('.mo-navigation-drawer__standard'),
        };
      });
    const found = [];
    let m = await measure();
    if (m.rail) found.push(['the rail', m.rail, 'container', 'surface-container']);
    if (m.drawer) found.push(['the drawer', m.drawer, 'containerLow', 'surface-container-low']);
    if (width >= 600 && !m.drawer) {
      await page
        .locator('nav.mo-editor-main-rail button, .mo-editor-main-rail-frame button')
        .first()
        .click({ timeout: 3000 })
        .catch(() => {});
      await page.waitForTimeout(600);
      m = await measure();
      if (m.drawer) found.push(['the open drawer', m.drawer, 'containerLow', 'surface-container-low']);
    }
    if (!found.length) problems.push(`${label} ${scheme}: neither the rail nor the drawer was found`);
    for (const [what, color, key, role] of found) {
      if (color === m.surface)
        problems.push(`${label} ${scheme}: ${what} is ${color}, the page's own surface colour; M3's role is ${role}`);
      else if (color !== m[key]) problems.push(`${label} ${scheme}: ${what} is ${color}, not ${role} (${m[key]})`);
    }
    await page.close();
  }
}

const SURFACE_ROLES = [
  ['Navigation drawer, standard', '.mo-navigation-drawer__standard', 'surface-container-low', ''],
  ['Navigation rail frame', '.mo-editor-main-rail-frame', 'surface-container', ''],
  ['Top app bar, at rest', '.mo-app-bar:not([data-stuck])', 'surface', ''],
  ['Page', 'body', 'surface', ''],
  ['Search bar', '.mo-search-bar', 'surface-container-high', ''],
  ['Dashboard widget (outlined card)', '.mo-editor-widget.mo-outlined-card', 'surface', ''],
  ['Card, filled', '.mo-filled-card', 'surface-container-highest', 'developer/parts/ui'],
  ['Card, elevated', '.mo-elevated-card', 'surface-container-low', 'developer/parts/ui'],
  ['Rich tooltip', '.mo-tooltip.mo-is-rich', 'surface-container', 'developer/parts/ui'],
  ['Theme list row', '.mo-editor-themes li, main li', 'surface', 'appearance/themes'],
  ['Navigation drawer, modal', '.mo-navigation-drawer:not(.mo-navigation-drawer__standard)', 'surface-container-low', 'developer/parts/ui'],
  ['Top app bar, scrolled', '.mo-app-bar[data-stuck]:not([data-container-color])', 'surface-container', 'developer/parts/ui'],
  ['Navigation bar', '.mo-nav-bar', 'surface-container', 'developer/parts/ui'],
  ['Toolbar, docked', '.mo-toolbar.mo-is-standard', 'surface-container', 'developer/parts/ui'],
  ['Card, outlined (not selected)', '.mo-outlined-card:not(.mo-is-selected)', 'surface', 'developer/parts/ui'],
  ['Card, outlined selected', '.mo-outlined-card.mo-is-selected', 'secondary-container', 'developer/parts/ui'],
  ['Side sheet, standard', '.mo-sheet__container.mo-is-side:not(.mo-sheet__modal)', 'surface', 'developer/parts/ui'],
  ['Side sheet, modal', '.mo-sheet__modal', 'surface-container-low', 'developer/parts/ui'],
  ['Bottom sheet', '.mo-sheet__container.mo-is-bottom:not([data-wide="side-sheet"])', 'surface-container-low', 'developer/parts/ui'],
  [
    'Bottom sheet, standard at side-sheet width (a side sheet)',
    '.mo-sheet__container.mo-is-bottom[data-wide="side-sheet"]',
    'surface',
    'developer/parts/ui',
  ],
  ['Dialog', '.mo-dialog:not(.mo-is-full-screen)', 'surface-container-high', 'developer/parts/ui'],
  ['Menu', '.mo-menu:not(.mo-is-vibrant):not(:has(> .mo-menu__group:first-child))', 'surface-container-low', 'developer/parts/ui'],
  ['Menu, vibrant', '.mo-menu.mo-is-vibrant:not(:has(> .mo-menu__group:first-child))', 'tertiary-container', 'developer/parts/ui'],
  [
    'Menu group (gap between groups)',
    '.mo-menu:not(.mo-is-vibrant):not(.mo-menu__groups-divider) > .mo-menu__group',
    'surface-container-low',
    'developer/parts/ui',
  ],
  [
    'Search view, full screen (dialog)',
    '.mo-search:not(.mo-is-divided) > dialog.mo-search-view',
    'surface-container-low',
    'developer/parts/ui',
  ],
  [
    'Search view, divided style (dialog)',
    '.mo-search.mo-is-divided > dialog.mo-search-view',
    'surface-container-high',
    'developer/parts/ui',
  ],
  ['Scroll field list', '.mo-scroll-field__list', 'surface-container-lowest', 'developer/parts/ui'],
];

async function checkSurfaceRoles(width, height) {
  const label = `${width}px surface roles`;
  for (const scheme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme: scheme });
    page.on('pageerror', (e) => problems.push(`${label} ${scheme}: ${e.message}`));
    await openEditor(page, site);
    await page.waitForSelector('.mo-app-bar', { state: 'attached' });
    for (const hash of [...new Set(SURFACE_ROLES.map((r) => r[3]))]) {
      await page.evaluate((h) => (location.hash = h), hash);
      await page.waitForSelector('[data-part]', { state: hash === 'developer/parts/ui' ? 'attached' : 'detached' });
      await page.waitForTimeout(900);
      const rows = SURFACE_ROLES.filter((r) => r[3] === hash).map(([name, selector, role]) => ({ name, selector, role }));
      const out = await page.evaluate((rows) => {
        const paint = (role) => {
          const probe = document.createElement('div');
          probe.style.cssText = `position:fixed;inline-size:1px;block-size:1px;background:var(--mo-sys-color-${role})`;
          document.body.append(probe);
          const c = getComputedStyle(probe).backgroundColor;
          probe.remove();
          return c;
        };
        return rows.map((r) => {
          const seen = new Set();
          for (const e of document.querySelectorAll(r.selector)) {
            const b = e.getBoundingClientRect();
            if (b.width > 0 && b.height > 0) seen.add(getComputedStyle(e).backgroundColor);
          }
          return { ...r, expected: paint(r.role), seen: [...seen] };
        });
      }, rows);
      for (const r of out) {
        if (!r.seen.length && r.name !== 'Navigation rail frame')
          problems.push(`${label} ${scheme} #${hash || 'start'}: ${r.name} (${r.selector}) matched nothing drawn`);
        for (const c of r.seen)
          if (c !== r.expected) {
            if (isMaterialTheme())
              problems.push(
                `${label} ${scheme} #${hash || 'start'}: ${r.name} (${r.selector}) is ${c}, M3's role is ${r.role} (${r.expected})`,
              );
          }
      }
      if (hash !== 'developer/parts/ui') continue;
      const misplaced = await page.evaluate(() =>
        [...document.querySelectorAll('[data-tooltip-open]')]
          .filter((anchor) => {
            const [button, tip] = [...anchor.children].map((e) => e.getBoundingClientRect());
            return anchor.querySelector('.mo-is-rich') ? tip.top < button.bottom : tip.bottom > button.top;
          })
          .map((anchor) => anchor.textContent),
      );
      if (misplaced.length)
        problems.push(
          `${label} ${scheme}: open tooltips on the wrong side of their button (rich under, plain above): ${misplaced.join(', ')}`,
        );
    }
    await page.close();
  }
}

async function checkBlockedNotice(width, height) {
  const running = '0.16.0';
  const waiting = { latest: '0.18.0' };
  const base = { running, token: true, kv: true };
  const states = [
    ['needs npm', { ...base, checked: { ...waiting, problem: { kind: 'needs-npm' } } }, enCms.blockedNeedsNpm('0.18.0')],
    ['cannot write', { ...base, checked: { ...waiting, problem: { kind: 'cannot-write' } } }, enCms.cannotWrite],
    [
      'theme',
      { ...base, checked: { ...waiting, problem: { kind: 'contract', item: 'theme', id: 'venus', why: 'incompatible' } } },
      enCms.blockedTheme('0.18.0', 'venus'),
    ],
    [
      'app, not sure',
      { ...base, checked: { ...waiting, problem: { kind: 'contract', item: 'app', id: 'mailchimp', why: 'could-not-confirm' } } },
      enCms.blockedAppUnsure('0.18.0', 'mailchimp'),
    ],
    ['no token', { ...base, token: false, checked: null }, enCms.blockedNoToken],
    ['no KV', { ...base, kv: false, checked: null }, enCms.blockedNoKv],
    ['nothing wrong', { ...base, checked: waiting }, null],
    ['a problem and no newer version', { ...base, checked: { latest: running, problem: { kind: 'needs-npm' } } }, null],
  ];
  for (const [name, status, text] of states) {
    const label = `${width}px start, blocked update (${name})`;
    const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    await openEditor(page, site);
    await page.route(`${site}/api/cms`, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(status) }));
    await page.reload();
    await page.waitForSelector('main');
    await page.waitForTimeout(1500);
    const found = await page.evaluate((title) => {
      const card = [...document.querySelectorAll('main [role=status]')].find((e) => e.textContent.includes(title));
      if (!card) return null;
      const r = card.getBoundingClientRect();
      const next = [...document.querySelectorAll('main .mo-editor-widgets > *')]
        .map((e) => e.getBoundingClientRect())
        .filter((b) => b.height > 0)
        .map((b) => b.top);
      const link = card.querySelector('a');
      return {
        text: card.textContent,
        box: { left: r.left, right: r.right, bottom: r.bottom },
        overlaps: next.some((top) => top < r.bottom - 1),
        href: link?.getAttribute('href'),
        link: link?.textContent.trim(),
        scrollsSideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    }, enCms.blockedTitle);
    if (text === null) {
      if (found) problems.push(`${label}: the notice shows, and should not`);
    } else if (!found) problems.push(`${label}: the notice "${enCms.blockedTitle}" is missing`);
    else {
      if (!found.text.includes(text)) problems.push(`${label}: the notice says "${found.text}", expected "${text}"`);
      if (found.href !== '#morpheme' || found.link !== enLibrary.readMore)
        problems.push(`${label}: the link is "${found.link}" to ${found.href}`);
      if (found.box.left < 0 || found.box.right > width + 1) problems.push(`${label}: the notice is outside the screen`);
      if (found.overlaps) problems.push(`${label}: the notice overlaps the widgets under it`);
      if (found.scrollsSideways) problems.push(`${label}: the page scrolls sideways`);
      if (name === 'theme')
        await page
          .locator('main [role=status]', { hasText: enCms.blockedTitle })
          .screenshot({ path: join(shots, `blocked-update-${width}.png`) });
    }
    await page.close();
  }
}

async function checkStartSubtitle() {
  const today = new Date();
  today.setHours(23, 42, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  for (const [locale, width] of [
    ['en-US', 375],
    ['en-US', 390],
  ]) {
    for (const builtAt of [today, yesterday]) {
      const label = `${width}px ${locale} start subtitle (${builtAt.toDateString()})`;
      const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: true, isMobile: true, locale });
      page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
      await page.route('**/editor/version.json', (r) => r.fulfill({ json: { commit: 'a'.repeat(40), builtAt: builtAt.toISOString() } }));
      await openEditor(page, site);
      const subtitle = await page.waitForSelector('[data-subtitle]:visible', { timeout: 30_000 });
      await page.waitForFunction((e) => /\d/.test(e.textContent), subtitle, { timeout: 10_000 }).catch(() => {});
      const got = await subtitle.evaluate((e) => ({ text: e.innerText.trim(), scroll: e.scrollWidth, client: e.clientWidth }));
      if (got.scroll > got.client) problems.push(`${label}: "${got.text}" is cut off (${got.scroll} > ${got.client})`);
      if (/yesterday|today|\bat\b/i.test(got.text)) problems.push(`${label}: the long form is back: "${got.text}"`);
      const name = await page.evaluate(() => {
        const h = [...document.querySelectorAll('h1[data-screen-title]')].find((e) => e.getClientRects().length > 0);
        return h ? { text: h.textContent.trim(), scroll: h.scrollWidth, client: h.clientWidth } : null;
      });
      if (name && name.scroll > name.client)
        problems.push(`${label}: the site name "${name.text}" is cut off (${name.scroll} > ${name.client})`);
      await page.close();
    }
  }
}

async function checkStyleMenu(width, height) {
  const label = `${width}px style menu`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const go = async (hash) => {
    await page.evaluate((h) => (location.hash = h), hash);
    await page.waitForTimeout(300);
  };
  const names = {
    color: 'Color',
    elevation: 'Elevation',
    icons: 'Icons',
    motion: 'Motion',
    shape: 'Shape',
    spacing: 'Spacing',
    typography: 'Typography',
  };
  for (const [name, title] of Object.entries(names)) {
    await go(`style/${name}`);
    const heading = await page.evaluate(
      () => document.querySelector('main h1, main [role=heading][aria-level="1"], header h1')?.textContent?.trim() ?? '',
    );
    if (heading !== title) problems.push(`${label} #style/${name}: the page's title is "${heading}" (should be "${title}")`);
  }
  for (const [old, now] of [
    ['company/colors', 'style/color'],
    ['appearance/motion', 'style/motion'],
    ['developer/parts/values', 'style/color'],
  ]) {
    await go(old);
    const hash = await page.evaluate(() => location.hash);
    if (hash !== `#${now}`) problems.push(`${label} #${old}: lands on ${hash} (should be #${now})`);
  }
  await go('style/icons');
  const text = await page.evaluate(() => document.querySelector('main')?.textContent ?? '');
  if (/phosphor|lucide/i.test(text)) problems.push(`${label} #style/icons: names Phosphor or Lucide`);
  await page.close();
}

async function checkStyleSublist(width, height) {
  const label = `${width}px style sublist`;
  const wide = width >= 1000;
  const names = ['Color', 'Elevation', 'Icons', 'Motion', 'Shape', 'Spacing', 'Typography'];
  const hrefs = names.map((n) => `#style/${n.toLowerCase()}`);
  const panel = '.mo-editor-main-drawer-panel';
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  const go = async (hash) => {
    await page.evaluate((h) => (location.hash = h), hash);
    await page.waitForTimeout(300);
  };
  const openDrawer = async () => {
    const isOpen = await page.evaluate((selector) => {
      const nav = document.querySelector(`${selector} nav`);
      const dialog = nav?.closest('dialog');
      return !!nav && (dialog ? dialog.open : nav.getBoundingClientRect().width > 0);
    }, panel);
    if (isOpen) return;
    await page
      .locator(wide ? 'nav.mo-editor-main-rail button[aria-expanded]' : 'header button[aria-expanded]')
      .first()
      .click();
    await page.waitForTimeout(600);
  };
  const read = () =>
    page.evaluate(
      ({ panel, selector }) => {
        const back = document.querySelector(`${panel} .mo-navigation-drawer__back`);
        const visible = (e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        };
        const typeOf = (e) => {
          const c = e && getComputedStyle(e);
          return c && [c.fontFamily, c.fontSize, c.fontWeight, c.lineHeight, c.letterSpacing].join(' | ');
        };
        return {
          back:
            back && visible(back)
              ? {
                  text: back.textContent.trim(),
                  name: back.getAttribute('aria-label'),
                  type: typeOf(back.querySelector('.mo-navigation-drawer__label')),
                  title: typeOf(document.querySelector('h1[data-screen-title]')),
                  target: Math.round(back.querySelector('.mo-navigation-drawer__icon').getBoundingClientRect().width),
                  glyph: Math.round(back.querySelector('.mo-navigation-drawer__icon svg').getBoundingClientRect().width),
                }
              : null,
          links: [...document.querySelectorAll(`${panel} nav a[href^="#style/"]`)].filter(visible).map((a) => ({
            href: a.getAttribute('href'),
            text: a.textContent.trim(),
            current: a.getAttribute('aria-current'),
            icon: !!a.querySelector('.mo-navigation-drawer__icon svg'),
          })),
          rows: [...document.querySelectorAll(`${panel} nav ${selector}`)].filter(visible).map((e) => e.textContent.trim()),
        };
      },
      { panel, selector: 'button.mo-navigation-drawer__item' },
    );
  const press = async (text) => {
    await page.locator(`${panel} nav button.mo-navigation-drawer__item`, { hasText: text }).first().click();
    await page.waitForTimeout(400);
  };

  await go('');
  await openDrawer();
  let got = await read();
  if (got.back) problems.push(`${label}: the first level shows a back row ("${got.back.text}")`);
  if (!got.rows.some((r) => r === 'Style'))
    problems.push(`${label}: the first level has no Style row with a chevron (${got.rows.join(', ')})`);
  if (got.links.length) problems.push(`${label}: the first level lists Style pages (${got.links.map((l) => l.href).join(', ')})`);

  const full = await page.viewportSize();
  await page.setViewportSize({ width, height: 300 });
  await page.waitForTimeout(300);
  const bars = await page.evaluate((panel) => {
    const scrollers = [document.querySelector(panel), document.querySelector('.mo-editor-main-drawer-frame')]
      .concat(document.querySelector('.mo-editor-main-rail .mo-nav-rail__items'))
      .filter(Boolean);
    return scrollers.map((e) => {
      const before = e.scrollTop;
      e.scrollTop = 40;
      const moved = e.scrollTop !== before;
      e.scrollTop = before;
      return {
        name: e.className.toString().split(' ')[0],
        width: getComputedStyle(e).scrollbarWidth,
        gutter: e.offsetWidth - e.clientWidth - e.clientLeft * 2,
        scrolls: e.scrollHeight > e.clientHeight,
        moved,
      };
    });
  }, panel);
  for (const b of bars) {
    if (b.width !== 'none' || b.gutter !== 0)
      problems.push(`${label}: ${b.name} shows a scrollbar (scrollbar-width ${b.width}, ${b.gutter}px)`);
    if (b.scrolls && !b.moved) problems.push(`${label}: ${b.name} no longer scrolls`);
  }
  if (!bars.some((b) => b.scrolls)) problems.push(`${label}: no drawer list is high enough to scroll on a 300px screen`);
  await page.setViewportSize(full);
  await page.waitForTimeout(300);

  await press('Style');
  got = await read();
  if (got.links.map((l) => l.href).join() !== hrefs.join() || got.links.map((l) => l.text).join() !== names.join())
    problems.push(`${label}: the Style list is ${got.links.map((l) => l.text).join(', ')} (should be ${names.join(', ')})`);
  if (got.links.some((l) => !l.icon)) problems.push(`${label}: a Style row has no icon`);
  if (!got.back) problems.push(`${label}: the Style list has no back row`);
  else {
    if (got.back.text !== 'Style') problems.push(`${label}: the back row reads "${got.back.text}" (should be "Style")`);
    if (got.back.name !== 'Back to Main menu: Style')
      problems.push(`${label}: the back row's name is "${got.back.name}" (should be "Back to Main menu: Style")`);
  }
  if (got.back) {
    if (got.back.type !== got.back.title)
      problems.push(`${label}: the back row's type is "${got.back.type}", the page title's is "${got.back.title}"`);
    if (got.back.target !== 48 || got.back.glyph !== 24)
      problems.push(`${label}: the back arrow is ${got.back.target}px with a ${got.back.glyph}px icon (should be 48 and 24)`);
  }
  await page.screenshot({ path: join(shots, `style-sublist-${width}.png`) });

  await go('style/shape');
  await openDrawer();
  got = await read();
  const marked = got.links.filter((l) => l.current === 'page').map((l) => l.href);
  if (marked.join() !== '#style/shape')
    problems.push(`${label} #style/shape: the marked rows are "${marked.join(', ')}" (should be #style/shape)`);

  await page.locator(`${panel} .mo-navigation-drawer__back`).first().click();
  await page.waitForTimeout(400);
  got = await read();
  if (got.back || got.links.length) problems.push(`${label}: the back row does not return to the first level`);

  await press('Globals');
  got = await read();
  if (got.back?.text !== 'Globals') problems.push(`${label}: the back row of Globals reads "${got.back?.text}" (should be "Globals")`);
  if (got.back?.name !== 'Back to Main menu: Globals') problems.push(`${label}: Globals' back row is named "${got.back?.name}"`);

  await go('');
  await openDrawer();
  const focused = () =>
    page.evaluate(() => {
      const a = document.activeElement;
      return a && { text: a.textContent.trim(), visible: a.matches(':focus-visible') };
    });
  for (const section of ['Content', 'Business', 'Style', 'Globals']) {
    for (const how of ['Escape', 'back row']) {
      await page
        .locator(`${panel} nav button.mo-navigation-drawer__item`, { hasText: new RegExp(`^${section}$`) })
        .first()
        .focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      if (how === 'Escape') await page.keyboard.press('Escape');
      else {
        await page.locator(`${panel} .mo-navigation-drawer__back`).first().focus();
        await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(400);
      const f = await focused();
      if (f?.text !== section)
        problems.push(`${label}: after ${how} from ${section} the focus is on "${f?.text}" (should be "${section}")`);
      else if (!f.visible) problems.push(`${label}: after ${how} from ${section} the focus ring does not show`);
    }
  }

  if (wide) {
    await page.locator(`${panel} > :first-child button[aria-expanded="true"]`).first().click();
    await page.waitForTimeout(600);
    const rail = await page.evaluate(() =>
      [...document.querySelectorAll('nav.mo-editor-main-rail .mo-nav-rail__item')]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .map((e) => ({ tag: e.tagName, text: e.textContent.trim(), href: e.getAttribute('href') })),
    );
    const styleItems = rail.filter((r) => r.text === 'Style');
    if (styleItems.length !== 1 || styleItems[0].tag !== 'BUTTON')
      problems.push(
        `${label}: the rail has ${styleItems.length} Style items (should be one button): ${rail.map((r) => r.text).join(', ')}`,
      );
    if (rail.some((r) => r.href?.startsWith('#style/'))) problems.push(`${label}: the rail lists a Style page`);
    await page.locator('nav.mo-editor-main-rail .mo-nav-rail__item', { hasText: 'Style' }).first().click();
    await page.waitForTimeout(600);
    got = await read();
    if (got.back?.text !== 'Style' || got.links.length !== names.length)
      problems.push(`${label}: the rail's Style item does not open the drawer at the Style list`);
  }
  await page.close();
}

async function checkSettingsAndMenu(width, height) {
  const label = `${width}px`;
  const moved = ['appearance', 'assistants', 'block-settings', 'developer/caching', 'developer/parts', 'morpheme', 'privacy'];
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label} menu: ${e.message}`));
  await openEditor(page, site);
  const go = async (hash) => {
    const before = await page.title();
    await page.evaluate((h) => (location.hash = h), hash);
    await page
      .waitForFunction((title) => document.title !== title, before)
      .catch(() => problems.push(`${label} #${hash}: the screen did not open`));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  };

  await go('settings');
  const rows = await page.evaluate(settingsRows);
  const sorted = [...rows].sort((a, b) => a.text.localeCompare(b.text, 'en'));
  const names = rows.map((r) => `${r.text} (${r.href})`).join(', ');
  if (rows.length !== 7) problems.push(`${label} #settings: ${rows.length} rows instead of 7: ${names}`);
  else if (rows.some((r, i) => r.href !== sorted[i].href))
    problems.push(`${label} #settings: the rows are not in alphabetical order by name: ${names}`);
  const hrefs = rows.map((r) => r.href).sort();
  if (
    hrefs.join() !==
    moved
      .map((m) => `#${m}`)
      .sort()
      .join()
  )
    problems.push(`${label} #settings: forkerte links: ${names}`);

  await go('style/icons');
  const packs = await page.evaluate(() =>
    [...document.querySelectorAll('main [role=img][aria-label] svg')]
      .map((svg) => svg.closest('[role=img]'))
      .filter((el, i, all) => all.indexOf(el) === i)
      .map((el) => ({ label: el.getAttribute('aria-label'), icons: el.querySelectorAll('svg').length })),
  );
  const packNames = ['Material Symbols'];
  const listed = await page.evaluate(() => document.querySelector('main')?.innerText ?? '');
  for (const gone of ['Phosphor', 'Lucide'])
    if (listed.includes(gone)) problems.push(`${label} #style/icons: the pack ${gone} is listed, but it is not in the package`);
  if ((await page.locator('main [aria-pressed="true"]').count()) !== 1)
    problems.push(`${label} #style/icons: no icon pack is selected, so none can be chosen here`);
  for (const name of packNames) {
    const found = packs.find((p) => p.label === enLibrary.iconPackSamples(name));
    if (!found) problems.push(`${label} #style/icons: the system pack ${name} is not listed (${packs.length} packs listed)`);
    else if (found.icons < 1) problems.push(`${label} #style/icons: ${name} shows no sample icons`);
  }

  await go('appearance');
  if (await page.locator('main a[href*="icon-packs"]').count()) problems.push(`${label} #appearance: the icon packs are listed here too`);

  await go('');
  const drawerLinks = await page.evaluate(() =>
    [...document.querySelectorAll('.mo-editor-main-drawer-panel nav a[href^="#"]')].map((a) => a.getAttribute('href')),
  );
  for (const m of moved) if (drawerLinks.includes(`#${m}`)) problems.push(`${label} menu: the menu has a link to #${m}`);

  const header = await page.evaluate(() => {
    const panel = document.querySelector('.mo-editor-main-drawer-panel');
    const row = panel?.querySelector(':scope > :first-child .mo-list__item-multi-action');
    const item = row?.querySelector('.mo-list__item-container');
    const box = (e) => e && e.getBoundingClientRect();
    return {
      row: !!row,
      handBuilt: !!panel?.querySelector('.mo-editor-main-drawer-header'),
      avatar: !!item?.querySelector('.mo-avatar'),
      headline: !!item?.querySelector('.mo-list__item-headline'),
      supporting: !!item?.querySelector('.mo-list__item-supporting'),
      close: !!row?.querySelector('button[aria-expanded="true"]'),
      divider: !!panel?.querySelector(':scope > hr.mo-divider'),
      shown: !!panel && box(panel).width > 0 && box(panel).x >= 0,
      height: Math.round(box(item)?.height ?? 0),
      pad: item && getComputedStyle(item).paddingInlineStart,
      avatarSize: Math.round(box(item?.querySelector('.mo-avatar'))?.width ?? 0),
    };
  });
  for (const part of ['row', 'avatar', 'headline', 'supporting', 'close', 'divider'])
    if (!header[part])
      problems.push(`${label} menu: the drawer's header has no ${part} (a theme ListItem with the close button as its action)`);
  if (header.handBuilt) problems.push(`${label} menu: the drawer's header is hand-built again (mo-editor-main-drawer-header)`);
  if (width >= 1000 && header.shown && (header.height !== 72 || header.pad !== '16px' || header.avatarSize !== 40))
    problems.push(
      `${label} menu: the drawer's header is ${header.height} px high with ${header.pad} padding and a ${header.avatarSize} px avatar (should be 72, 16px and 40)`,
    );

  const drawer = '.mo-editor-main-drawer-panel nav';
  if (width >= 1000) {
    await scrollMenuToEnd(page);
    const items = await page.evaluate(shownItems, `${drawer} .mo-navigation-drawer__item`);
    const sections = items.filter((i) => i.tag === 'BUTTON').length;
    const links = items.filter((i) => i.tag === 'A').map((i) => i.href);
    const appRows = ['#settings/appstore', '#installed/connectors', '#installed/plugins', '#appearance/themes'];
    const apps = ['#', ...appRows, '#settings'];
    if (sections !== 4 || links.join() !== apps.join())
      problems.push(
        `${label} menu: the first level has ${sections} sections and the links ${links.join(', ')} (should be 4 and ${apps.join(', ')})`,
      );
    const noIcon = await page.evaluate(
      ({ d, appRows }) =>
        [...document.querySelectorAll(appRows.map((h) => `${d} a[href="${h}"]`).join(', '))]
          .filter((a) => !a.querySelector('.mo-navigation-drawer__icon svg'))
          .map((a) => a.getAttribute('href')),
      { d: drawer, appRows },
    );
    if (noIcon.length) problems.push(`${label} menu: no icon on ${noIcon.join(', ')}`);
    checkCog(label, 'menuen', items, height);
  } else {
    await page.locator('header').getByRole('button', { name: enLibrary.openMenu }).first().click();
    await page.waitForTimeout(600);
    await scrollMenuToEnd(page);
    checkCog(label, 'menuen', await page.evaluate(shownItems, `${drawer} .mo-navigation-drawer__item`), height);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  const current = () =>
    page.evaluate((d) => document.querySelector(`${d} a[href="#settings"]`)?.getAttribute('aria-current') ?? null, drawer);
  for (const [hash, marked] of [
    ['appearance/theme-store', true],
    ['block-settings', true],
    ['developer/caching', true],
    ['developer/parts', true],
    ['developer/parts/editor', true],
    ['style/color', false],
    ['global/header', false],
    ['global/footer', false],
    ['global/side-column', false],
    ['blocks', false],
    ['licenses', false],
    ['privacy', true],
    ['settings', true],
    ['list/pages', false],
    ['settings/appstore', false],
  ]) {
    await go(hash);
    if (((await current()) === 'page') !== marked) problems.push(`${label} #${hash}: the cog ${marked ? 'must' : 'must not'} be selected`);
  }

  if (width >= 1000) {
    await go('');
    await page.click('.mo-editor-main-drawer-panel > :first-child button[aria-expanded="true"]');
    await page.waitForTimeout(600);
    await scrollMenuToEnd(page);
    checkCog(label, 'skinnen', await page.evaluate(shownItems, 'nav.mo-editor-main-rail .mo-nav-rail__item'), height);
    const railCurrent = (hash) =>
      go(hash).then(() =>
        page.evaluate(() => document.querySelector('nav.mo-editor-main-rail a[href="#settings"]')?.getAttribute('aria-current')),
      );
    if ((await railCurrent('developer/caching')) !== 'page')
      problems.push(`${label} the rail #developer/caching: the cog must be selected`);
    for (const hash of ['style/color', 'global/header', 'licenses'])
      if ((await railCurrent(hash)) === 'page') problems.push(`${label} the rail #${hash}: the cog must not be selected`);
    if ((await railCurrent('list/pages')) === 'page') problems.push(`${label} the rail #list/pages: the cog must not be selected`);
    await page.screenshot({ path: join(shots, 'rail.png') });
  }
  await page.close();
}

async function checkDashboardEdit(width, height) {
  const label = `${width}px dashboard`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const dashboard = { saved: [], fail: null };
  const [app] = JSON.parse(readFileSync(join(ROOT, 'src/data/apps.json'), 'utf8')).installed;
  await page.route(`${site}/api/apps/failing-tasks`, (r) =>
    r.request().method() === 'POST'
      ? r.fulfill({ status: 204 })
      : r.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({
            until: '2027-01-02T09:00:00.000Z',
            apps: [{ app, tasks: 1, name: 'sync', startTime: '2027-01-01T08:00:00.000Z' }],
          }),
        }),
  );
  await openEditor(page, site, {}, 'button', dashboard);
  await page.evaluate(() => (location.hash = ''));
  const failing = page.locator('.mo-editor-start-cards > :first-child', { hasText: enDashboard.failingTitle });
  await failing.waitFor({ timeout: 5000 }).catch(() => problems.push(`${label}: the failing tasks are not above the widgets`));
  if (!(await failing.locator(`a[href="#apps/${app}"]`, { hasText: 'sync' }).count()))
    problems.push(`${label}: the failing task is not named with a link to its app`);
  await failing.getByRole('button', { name: 'Close' }).click();
  await failing.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => problems.push(`${label}: the failing tasks can't be closed`));
  const widget = enLibrary.continueWidgetLabel;
  const edit = page.getByRole('button', { name: enDashboard.edit, exact: true });
  const done = page.getByRole('button', { name: enDashboard.done, exact: true });
  const cards = page.locator('[data-card]');
  const menuButton = page.getByRole('button', { name: enDashboard.cardMenu(widget), exact: true });
  const shown = (locator, name, wanted = true) =>
    locator
      .first()
      .waitFor({ state: wanted ? 'visible' : 'hidden', timeout: 5000 })
      .catch(() => problems.push(`${label}: ${name} ${wanted ? 'is missing' : 'is still shown'}`));

  await shown(edit, `the button "${enDashboard.edit}"`);
  await shown(page.getByRole('heading', { name: enLibrary.statusTitle, exact: true }), `the card "${enLibrary.statusTitle}"`);
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(shots, `dashboard-${width}.png`) });
  const checkSizes = async (mode, frame) => {
    const sizes = await page.evaluate(
      ({ names, frame }) =>
        names.map((name) => {
          const tile = document.querySelector(`main section[aria-label="${CSS.escape(name)}"]`);
          const cell = frame ? tile?.closest('[role="group"]') : tile;
          if (!cell) return null;
          const box = tile.getBoundingClientRect();
          return { part: cell.getBoundingClientRect().width / cell.parentElement.clientWidth, ratio: box.width / box.height };
        }),
      { names: [enLibrary.continueWidgetLabel, enLibrary.statusWidgetLabel, enLibrary.blogRhythmWidgetLabel], frame },
    );
    const [full, ...small] = sizes;
    if (!full || full.part < 0.99) problems.push(`${label}: a full widget does not take the whole width ${mode}`);
    for (const one of small) {
      if (!one || one.part > 0.5 || one.part < 0.45) problems.push(`${label}: a small widget does not take half the width ${mode}`);
      else if (!frame && Math.abs(one.ratio - (width < 600 ? 1 : 2)) > 0.02)
        problems.push(`${label}: a small widget is ${one.ratio.toFixed(2)} times as wide as it is high ${mode}`);
    }
  };
  await checkSizes('on the normal page', false);
  if (await done.count()) problems.push(`${label}: "${enDashboard.done}" is shown before the edit mode`);
  const editBox = await edit.first().boundingBox();
  const lastWidgetBottom = await page.evaluate(() => {
    const main = document.querySelector('main.mo-editor-screen');
    const headings = [...(main?.querySelectorAll('h2, h3') ?? [])];
    return Math.max(0, ...headings.map((h) => h.getBoundingClientRect().bottom));
  });
  if (!editBox || editBox.y < lastWidgetBottom) problems.push(`${label}: "${enDashboard.edit}" is not below the last widget`);
  if (await page.locator('header, [role="banner"]').getByRole('button', { name: enDashboard.edit, exact: true }).count())
    problems.push(`${label}: "${enDashboard.edit}" is still in the top bar`);
  if (!(await edit.first().locator('svg').count())) problems.push(`${label}: "${enDashboard.edit}" has no leading icon`);
  await edit.click();
  await shown(done, `the button "${enDashboard.done}"`);
  if (await edit.count()) problems.push(`${label}: "${enDashboard.edit}" is still shown in the edit mode`);
  await shown(cards, 'a card in its frame');
  const count = await cards.count();
  if (count !== 4) problems.push(`${label}: ${count} cards in the edit mode instead of 4`);
  for (const [name, button] of [
    ['the menu button', menuButton],
    ['the drag handle', page.getByRole('button', { name: enDashboard.dragCard(widget), exact: true })],
  ])
    if ((await button.count()) !== 1) problems.push(`${label}: ${name} is not on the Continue card`);
  for (const key of ['unfinishedWidgetLabel', 'blogRhythmWidgetLabel', 'statusWidgetLabel'])
    if ((await page.getByRole('group', { name: enLibrary[key], exact: true }).count()) !== 1)
      problems.push(`${label}: no card named "${enLibrary[key]}" in the edit mode`);
  await page.waitForTimeout(600);
  await checkSizes('in edit mode', true);
  await page.screenshot({ path: join(shots, `edit-mode-${width}.png`) });

  await menuButton.first().click();
  const item = (name) => page.getByRole('menuitem', { name, exact: true });
  await shown(item(enDashboard.remove), `"${enDashboard.remove}" in the card's menu`);
  for (const name of [enDashboard.moveUp, enDashboard.moveDown]) {
    if (!(await item(name).count())) problems.push(`${label}: "${name}" is missing in the card's menu`);
    else if ((await item(name).first().isDisabled()) !== (name === enDashboard.moveUp))
      problems.push(`${label}: "${name}" is ${name === enDashboard.moveUp ? 'not disabled' : 'disabled'} on the first of four cards`);
  }
  if (await item(enDashboard.settings).count()) problems.push(`${label}: "${enDashboard.settings}" is shown for a widget without settings`);
  if ((await menuButton.first().getAttribute('aria-haspopup')) !== 'menu') problems.push(`${label}: the menu button has no aria-haspopup`);
  await page.screenshot({ path: join(shots, `edit-mode-menu-${width}.png`) });

  await item(enDashboard.remove).click();
  await cards
    .nth(3)
    .waitFor({ state: 'detached', timeout: 5000 })
    .catch(() => problems.push(`${label}: the removed card is still shown`));
  await done.click();
  await shown(edit, `the button "${enDashboard.edit}" after Done`);
  if (await done.count()) problems.push(`${label}: "${enDashboard.done}" is still shown after a saved dashboard`);
  if (dashboard.saved.length !== 1) problems.push(`${label}: ${dashboard.saved.length} saves after Done instead of 1`);
  else {
    const { version, widgets } = dashboard.saved[0];
    if (version !== 1 || !Array.isArray(widgets)) problems.push(`${label}: the saved dashboard is not valid`);
    else if (widgets.some((p) => p.widget === 'cms:continue'))
      problems.push(`${label}: the removed widget is in the saved dashboard (${widgets.map((p) => p.widget).join(', ')})`);
  }

  dashboard.saved.length = 0;
  await page.reload();
  await page.waitForFunction(() => document.querySelectorAll('a[href^="#"]').length > 3, null, { timeout: 60_000 });
  await page.evaluate(() => (location.hash = ''));
  dashboard.fail = 'no-storage';
  await shown(edit, `the button "${enDashboard.edit}" (second visit)`);
  await edit.click();
  await shown(done, `the button "${enDashboard.done}" (second visit)`);
  const present = await cards.count();
  if (!present) problems.push(`${label}: no card on the second visit`);
  else {
    await menuButton.first().click();
    await item(enDashboard.remove).click();
    await cards
      .nth(present - 1)
      .waitFor({ state: 'detached', timeout: 5000 })
      .catch(() => problems.push(`${label}: the removed card (second visit) is still shown`));
  }
  await done.click();
  const alert = page.getByRole('alert').filter({ hasText: enDashboard.notSavedNoStorage });
  await shown(alert, `the alert "${enDashboard.notSavedNoStorage}"`);
  if (!(await done.isVisible()) || !(await done.isEnabled()))
    problems.push(`${label}: "${enDashboard.done}" is gone or disabled after a failed save`);
  if (await edit.count()) problems.push(`${label}: the edit mode was left after a failed save`);
  if (present && (await cards.count()) !== present - 1) problems.push(`${label}: the draft was lost after a failed save`);
  if (dashboard.saved.length) problems.push(`${label}: a failed save was recorded as saved`);
  await page.screenshot({ path: join(shots, `edit-mode-failed-${width}.png`) });
  await page.close();

  const adding = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  adding.on('pageerror', (e) => problems.push(`${label} (add widget): ${e.message}`));
  const added = { saved: [], fail: null };
  await openEditor(adding, site, {}, 'button', added);
  await adding.evaluate(() => (location.hash = ''));
  const addButton = adding.getByRole('button', { name: enDashboard.addWidget, exact: true });
  const sheet = adding.getByRole('dialog', { name: enDashboard.addWidget, exact: true });
  const addCards = adding.locator('[data-card]');
  const addDone = adding.getByRole('button', { name: enDashboard.done, exact: true });
  await adding.getByRole('button', { name: enDashboard.edit, exact: true }).click();
  await addDone
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: no edit mode for "${enDashboard.addWidget}"`));
  await addButton
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: the button "${enDashboard.addWidget}" is missing`));
  const rhythm = enLibrary.blogRhythmWidgetLabel;
  const rhythmSheet =
    width < 600
      ? adding.getByRole('dialog', { name: enDashboard.settingsOf(rhythm), exact: true })
      : adding.locator('.mo-editor-side-sheet').filter({ hasText: enDashboard.settingsOf(rhythm) });
  const openRhythm = async () => {
    await adding.getByRole('button', { name: enDashboard.cardMenu(rhythm), exact: true }).click();
    await adding.getByRole('menuitem', { name: enDashboard.settings, exact: true }).click();
    await rhythmSheet.waitFor({ state: 'visible', timeout: 5000 });
  };
  let step = 'open the sheet';
  try {
    await openRhythm();
    await adding.waitForTimeout(600);
    await adding.screenshot({ path: join(shots, `blog-rhythm-settings-${width}.png`) });
    step = 'Cancel';
    await rhythmSheet.getByRole('button', { name: enCommon.cancel, exact: true }).click();
    step = 'the sheet closes after Cancel';
    await rhythmSheet.waitFor({ state: 'hidden', timeout: 5000 });
    step = 'open the sheet again';
    await openRhythm();
    step = 'pick Week and Save';
    await rhythmSheet.getByText(enLibrary.blogRhythmEveryWeek, { exact: true }).filter({ visible: true }).first().click();
    await rhythmSheet.getByRole('button', { name: enCommon.save, exact: true }).click();
    step = 'the sheet closes after Save';
    await rhythmSheet.waitFor({ state: 'hidden', timeout: 5000 });
  } catch (e) {
    const shown = await adding
      .evaluate(() => ({
        sheets: [...document.querySelectorAll('.mo-editor-side-sheet:not([hidden]), dialog[open]')].map((n) => ({
          visible: n.checkVisibility(),
          text: n.textContent.slice(0, 40),
        })),
      }))
      .then((v) => JSON.stringify(v))
      .catch(() => 'state not readable');
    problems.push(
      `${label}: Blog rhythm's settings did not open and save through the sheet, at the step "${step}" (${e.message.split('\n')[0]}; ${shown})`,
    );
  }
  if (await rhythmSheet.isVisible().catch(() => false)) {
    await rhythmSheet
      .getByRole('button', { name: enCommon.cancel, exact: true })
      .click({ timeout: 2000 })
      .catch(() => {});
    await rhythmSheet.waitFor({ state: 'hidden', timeout: 3000 }).catch(() => {});
    if (await rhythmSheet.isVisible().catch(() => false)) {
      problems.push(
        `${label}: Blog rhythm's settings sheet is still open after the step "${step}", so "${enDashboard.addWidget}" was not run`,
      );
      await adding.close();
      return;
    }
  }
  await addButton.click();
  await sheet
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => problems.push(`${label}: the sheet "${enDashboard.addWidget}" did not open`));
  const row = sheet.locator('li', { hasText: enLibrary.continueWidgetHint });
  if ((await row.count()) !== 1) problems.push(`${label}: ${await row.count()} rows with the hint of the Continue widget instead of 1`);
  else if (!(await row.first().innerText()).includes(enLibrary.continueWidgetLabel))
    problems.push(`${label}: the row of the Continue widget has no label "${enLibrary.continueWidgetLabel}"`);
  await adding.screenshot({ path: join(shots, `add-widget-${width}.png`) });

  await row.first().click();
  await sheet.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => problems.push(`${label}: the sheet is still open after a pick`));
  await addCards
    .nth(1)
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: no second card after the pick`));
  const named = adding.getByRole('group', { name: enLibrary.continueWidgetLabel, exact: true });
  if ((await named.count()) !== 2)
    problems.push(`${label}: ${await named.count()} cards named "${enLibrary.continueWidgetLabel}" instead of 2`);
  await adding.screenshot({ path: join(shots, `edit-mode-two-${width}.png`) });

  await addDone.first().click();
  await adding
    .getByRole('button', { name: enDashboard.edit, exact: true })
    .first()
    .waitFor({ timeout: 5000 })
    .catch(() => {});
  if (added.saved.length !== 1) problems.push(`${label}: ${added.saved.length} saves after Done (add widget) instead of 1`);
  else {
    const continues = (added.saved[0]?.widgets ?? []).filter((p) => p.widget === 'cms:continue');
    const ids = new Set(continues.map((p) => p.id));
    if (continues.length !== 2 || ids.size !== 2)
      problems.push(`${label}: the saved dashboard has ${continues.length} Continue placements with ${ids.size} ids instead of 2 and 2`);
    const saved = (added.saved[0]?.widgets ?? []).find((p) => p.widget === 'cms:blog-rhythm');
    if (saved?.settings?.every !== 'week')
      problems.push(`${label}: Blog rhythm's saved settings are ${JSON.stringify(saved?.settings)} instead of {"every":"week"}`);
  }
  await adding.close();
}

const scrollMenuToEnd = (page) =>
  page.evaluate(() => {
    for (const el of document.querySelectorAll(
      '.mo-editor-main-drawer-frame, .mo-editor-main-rail-frame, .mo-editor-main-drawer-panel, .mo-nav-rail__items, dialog nav',
    ))
      el.scrollTo({ top: el.scrollHeight, behavior: 'instant' });
  });

function checkCog(label, where, items, height) {
  const cog = items.find((i) => i.href === '#settings');
  if (!cog) return problems.push(`${label} ${where}: the cog (#settings) is missing or hidden`);
  if (items.at(-1) !== cog || items.some((i) => i !== cog && i.bottom >= cog.bottom))
    problems.push(`${label} ${where}: the cog is not the bottom item`);
  if (cog.bottom < height * 0.8 || cog.bottom > height)
    problems.push(`${label} ${where}: the cog is not at the bottom of the screen (${cog.bottom} of ${height})`);
}

async function checkDraftsCard(width, height) {
  const label = `${width}px drafts card`;
  const draft = (n) => `---\ntitle: "Draft ${n}"\nstatus: draft\n---\n\nText\n`;
  const many = Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`src/content/pages/check-draft-${n}.md`, draft(n)]));
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, many);
  await page.evaluate(() => (location.hash = ''));
  const card = page.getByRole('region', { name: enLibrary.unfinishedTitle, exact: true });
  await card
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => problems.push(`${label}: the card "${enLibrary.unfinishedTitle}" is missing`));
  const rows = await card.getByRole('listitem').count();
  if (rows !== 3) problems.push(`${label}: ${rows} rows instead of 3`);
  const all = card.getByRole('link', { name: enLibrary.unfinishedShowAll, exact: true });
  if ((await all.count()) !== 1) problems.push(`${label}: no "${enLibrary.unfinishedShowAll}" button`);
  else {
    const box = await all.boundingBox();
    if (!box || box.x < 0 || box.x + box.width > width) problems.push(`${label}: "${enLibrary.unfinishedShowAll}" is outside the screen`);
    await card.screenshot({ path: join(shots, `drafts-card-${width}.png`) });
    await all.click();
    await page
      .waitForFunction(() => location.hash.startsWith('#list/pages'), null, { timeout: 5000 })
      .catch(() => problems.push(`${label}: "Show all" did not open the pages list`));
    await page
      .waitForFunction(() => document.querySelectorAll('a[href*="check-draft-"]').length >= 5, null, { timeout: 10000 })
      .catch(() => {});
    const listed = await page.locator('a[href*="check-draft-"]').count();
    if (listed !== 5) problems.push(`${label}: the list shows ${listed} of the 5 drafts`);
  }
  await page.close();
  const few = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  few.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(few, site, Object.fromEntries(Object.entries(many).slice(0, 3)));
  await few.evaluate(() => (location.hash = ''));
  await few
    .getByRole('region', { name: enLibrary.unfinishedTitle, exact: true })
    .waitFor({ timeout: 5000 })
    .catch(() => problems.push(`${label}: the card is missing with three drafts`));
  if (await few.getByRole('link', { name: enLibrary.unfinishedShowAll, exact: true }).count())
    problems.push(`${label}: "${enLibrary.unfinishedShowAll}" is shown with only three drafts`);
  await few.close();
}

async function checkListInCard(width, height) {
  const label = `${width}px list in a card`;
  const draft = (n) => `---\ntitle: "Draft ${n}"\nstatus: draft\n---\n\nText\n`;
  const files = Object.fromEntries([1, 2].map((n) => [`src/content/pages/check-draft-${n}.md`, draft(n)]));
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site, files);
  await page.evaluate(() => (location.hash = ''));
  const card = page.getByRole('region', { name: enLibrary.unfinishedTitle, exact: true });
  await card.waitFor({ state: 'visible', timeout: 5000 }).catch(() => problems.push(`${label}: the card is missing`));
  const m = await card.evaluate((c) => {
    const text = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return r.getBoundingClientRect();
    };
    const row = c.querySelector('.mo-list__item-container');
    const icon = row?.querySelector('.mo-list__item-leading');
    const cr = c.getBoundingClientRect();
    const rr = row?.getBoundingClientRect();
    return (
      row && {
        left: rr.left - cr.left,
        right: cr.right - rr.right,
        title: text(c.querySelector('h2')).left,
        icon: icon.getBoundingClientRect().left,
      }
    );
  });
  if (!m) problems.push(`${label}: the card has no row`);
  else {
    if (m.left < 15.5 || m.right < 15.5)
      problems.push(
        `${label}: the row's layer is ${Math.round(m.left)} and ${Math.round(m.right)} dp from the card's edges, under the card's 16 dp padding`,
      );
    if (Math.abs(m.title - m.icon) > 1)
      problems.push(
        `${label}: the title starts at ${Math.round(m.title)} and the row's icon at ${Math.round(m.icon)}; they should line up`,
      );
  }
  await page.close();
}

const keyStates = {
  open: {
    appstore: {
      shows: [enApps.connectTitle, enApps.connect],
      hides: [enApps.disconnect],
    },
    morpheme: { shows: [enApps.connect], hides: [enApps.disconnect] },
  },
  readOnly: {
    appstore: { shows: [enApps.noStore], hides: [enApps.connect, enApps.disconnect] },
    morpheme: { shows: [enApps.noStore], hides: [enApps.connect, enApps.disconnect] },
  },
  button: {
    appstore: { shows: [], hides: [enApps.connected, enApps.disconnect] },
    morpheme: { shows: [enApps.connected, 'site_sample', enApps.disconnect], hides: [enApps.connect] },
  },
};
const keyScreens = { appstore: 'settings/appstore', morpheme: 'morpheme' };
async function checkMorpheme(page, state) {
  const text = await page.evaluate(() => document.querySelector('main').innerText);
  for (const x of [
    `Version ${CMS_STATUS.running}`,
    enCms.available('99.0.0'),
    enCms.failedBuild('99.0.0'),
    enCms.seeBuild('99.0.0'),
    'The website has no GitHub token',
    'A made-up note for the checks.',
  ])
    if (!text.includes(x)) problems.push(`morpheme (${state}): "${x}" is missing`);
  const bare = await page.evaluate(
    (connected) =>
      [...document.querySelectorAll('main .mo-list__item-container')]
        .filter((row) => !row.matches('a[href], button') && !row.closest('li')?.querySelector('a[href], button'))
        .filter((row) => !row.innerText.startsWith(connected))
        .map((row) => row.innerText.trim().split('\n')[0]),
    enApps.connected,
  );
  if (bare.length) problems.push(`morpheme (${state}): rows without an action: ${bare.join(', ')}`);

  await page.route('**/api/cms/update', (r) => r.fulfill({ contentType: 'application/json', body: '{}' }));
  const posted = page
    .waitForRequest((r) => r.url().endsWith('/api/cms/update') && r.method() === 'POST', { timeout: 10000 })
    .then(
      () => true,
      () => false,
    );
  await page.getByRole('button', { name: enCms.tryAgain, exact: true }).click();
  if (!(await posted)) problems.push(`morpheme (${state}): Try again does not send a POST to /api/cms/update`);
  if (state === 'open') {
    await page.getByRole('button', { name: enApps.connect, exact: true }).click();
    await page
      .getByText(enApps.connected)
      .first()
      .waitFor({ timeout: 3000 })
      .catch(() => problems.push('morpheme (open): "Connected to Morpheme" did not appear after Connect'));
  }
}

async function checkA11y(page, width, hash) {
  if (!wcagOn() || !scanRuns()) return;
  const viewport = width < 600 ? 'phone' : 'computer';
  const place = `#${hash}`;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const found = keysOf(codeViolations(await scan(page), activeTheme()), place, viewport);
  if (process.env.A11Y_COLLECT) return collect(process.env.A11Y_COLLECT, found);
  const allowed = allowedKeys(readAllowlist(), (p) => p === place);
  for (const key of [...allowed.keys()]) if (!key.endsWith(`\t${viewport}`)) allowed.delete(key);
  problems.push(...problemsOf(compare(found, allowed)).map((line) => `${width}px ${line}`));
}

async function checkKeyboard(page, width, hash) {
  if (!wcagOn() || !keyboardRuns()) return;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const { findings } = await walk(page);
  problems.push(...judge(findings, `#${hash}`, viewportOf(width)).map((line) => `${width}px ${line}`));
}

async function checkAnnounce(page, width, hash) {
  if (!wcagOn() || !announce.announceRuns()) return false;
  if (!announce.announceWalks(hash)) return false;
  await page.waitForTimeout(300);
  const { findings } = await announce.walk(page);
  problems.push(...announce.judge(findings, `#${hash}`, announce.viewportOf(width)).map((line) => `${width}px ${line}`));
  return true;
}

async function checkAnnounceFlows(width) {
  if (!wcagOn() || !announce.announceRuns()) return;
  for (const flow of announceFlows.FLOWS) {
    if (width < 600 && !announceFlows.PHONE_FLOWS.includes(flow)) continue;
    const { findings, errors, lines } = await announceFlows.runAnnounceFlow(browser, site, flow, width);
    announceFlows.writeLog(lines);
    problems.push(...errors.map((e) => `${width}px ${e}`));
    problems.push(...announce.judge(findings, `flow ${flow}`, announce.viewportOf(width)).map((line) => `${width}px ${line}`));
  }
}

async function checkKeyboardFlows(width) {
  if (!wcagOn() || !keyboardRuns()) return;
  for (const flow of FLOWS) {
    if (width < 600 && !PHONE_FLOWS.includes(flow)) continue;
    const { findings, errors } = await runFlow(browser, site, flow, width);
    problems.push(...errors.map((e) => `${width}px ${e}`));
    problems.push(...judge(findings, `flow ${flow}`, viewportOf(width)).map((line) => `${width}px ${line}`));
  }
  const { findings, errors } = await runSiteFlow(browser, site, width);
  problems.push(...errors.map((e) => `${width}px ${e}`));
  problems.push(...judge(findings, `flow ${SITE_FLOW}`, viewportOf(width)).map((line) => `${width}px ${line}`));
}

async function checkBuildProgress(width, outcome) {
  const label = `${width}px save progress (${outcome})`;
  const text = enApp.buildProgress;
  const page = await browser.newPage({ viewport: { width, height: 800 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  let commitsSeen = 0;
  await page.route('**/api/github/commit', (r) => {
    commitsSeen++;
    return r.fulfill({ contentType: 'application/json', body: JSON.stringify({ commit: 'saved-commit', blobs: {} }) });
  });
  await page.route('**/api/autosave**', (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({ status: 404, body: '' })
      : r.fulfill({ status: 409, contentType: 'application/json', body: JSON.stringify({ error: 'off' }) }),
  );
  await page.route('**/editor/version.json', (r) =>
    r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ commit: outcome === 'live' ? 'saved-commit' : 'old-commit', editor: 'x' }),
    }),
  );
  await page.route('**/api/github/graphql', async (r) => {
    const body = r.request().postData() || '';
    if (!body.includes('checkSuites')) return r.fallback();
    const nodes = outcome === 'failed' ? [{ conclusion: 'FAILURE', app: { slug: 'cloudflare-workers-and-pages' } }] : [];
    return r.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ data: { repository: { object: { checkSuites: { nodes } } } } }),
    });
  });
  await page.goto(`${site}/editor/#src/content/pages/zz-check-page.md`);
  await page.waitForSelector('.ProseMirror p', { timeout: 30_000 });
  await page.click('.ProseMirror p');
  await page.keyboard.press('End');
  await page.keyboard.type(' saved for the progress');
  await page.getByRole('button', { name: enForms.versions.publish, exact: true }).click();
  const bar = page.locator('.mo-app-bar > [role="progressbar"]');
  await bar
    .first()
    .waitFor({ timeout: 10_000 })
    .catch(async () => {
      problems.push(
        `${label}: no progress bar on the top bar after Save (commits ${commitsSeen}; ${await page.evaluate(() => document.body.innerText.slice(0, 300))})`,
      );
    });
  if (!(await bar.count())) return page.close();
  const shown = await bar.first().evaluate((el) => ({
    name: el.getAttribute('aria-label'),
    now: el.getAttribute('aria-valuenow'),
    edge: Math.round(el.getBoundingClientRect().bottom - el.closest('.mo-app-bar').getBoundingClientRect().bottom),
  }));
  if (shown.name !== text.label || shown.now !== null)
    problems.push(
      `${label}: while publishing the progress bar is ${JSON.stringify(shown)}, not an indeterminate one named "${text.label}"`,
    );
  if (shown.edge > 1) problems.push(`${label}: the progress bar is not on the lower edge of the top bar (${shown.edge}px below it)`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1))
    problems.push(`${label}: the progress bar scrolls the page sideways`);
  if (outcome === 'live') {
    await bar
      .first()
      .waitFor({ state: 'detached', timeout: 30_000 })
      .catch(() => problems.push(`${label}: the progress bar stays after the build`));
    if (await page.locator('.mo-snackbar', { hasText: text.notLive }).count())
      problems.push(`${label}: a live site shows the "not live" snackbar`);
    await page.close();
    return;
  }
  const failed = page.locator('.mo-snackbar', { hasText: text.notLive });
  await failed.waitFor({ timeout: 30_000 }).catch(() => problems.push(`${label}: after a failed build no snackbar says Not live`));
  if (!(await failed.count())) return page.close();
  if (await bar.count()) problems.push(`${label}: the progress bar stays after the build`);
  if ((await failed.count()) !== 1) problems.push(`${label}: ${await failed.count()} failed-build snackbars`);
  const got = await failed.first().evaluate((el) => ({
    links: [...el.querySelectorAll('a[href]')].map((a) => [a.textContent, a.getAttribute('href')]),
    buttons: [...el.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.textContent),
    icons: el.querySelectorAll('.mo-snackbar__supporting-text svg').length,
    wide: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  }));
  if (got.links.length !== 1 || got.links[0][0] !== text.seeBuild || !/\/commit\/saved-commit\/checks$/.test(got.links[0][1]))
    problems.push(`${label}: the one action is not "${text.seeBuild}" to the build's checks (${JSON.stringify(got.links)})`);
  if (!got.buttons.includes(text.dismiss)) problems.push(`${label}: no ${text.dismiss} button`);
  if (got.icons) problems.push(`${label}: the snackbar has an icon; M3 says to avoid icons in snackbars`);
  if (got.wide) problems.push(`${label}: the snackbar scrolls the page sideways`);
  await page.waitForTimeout(9000);
  if (!(await failed.count())) problems.push(`${label}: the snackbar went away by itself; with an action it stays until dismissed`);
  await failed.first().getByRole('button', { name: text.dismiss, exact: true }).click();
  await failed
    .waitFor({ state: 'detached', timeout: 3000 })
    .catch(() => problems.push(`${label}: ${text.dismiss} does not close the snackbar`));
  await page.close();
}

export function register(unit) {
  for (const [width, outcome] of [
    [390, 'failed'],
    [1280, 'live'],
  ])
    unit(`checkBuildProgress ${width} ${outcome}`, () => checkBuildProgress(width, outcome));
  for (const [width, height] of [
    [390, 844],
    [1280, 900],
  ]) {
    unit(`screens ${width}`, async () => {
      const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
      let route = '';
      page.on('pageerror', (e) => problems.push(`${width}px #${route}: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error' && /Content Security Policy/i.test(m.text())) problems.push(`${width}px #${route}: ${m.text()}`);
      });
      await openEditor(page, site);

      const starts = [
        '',
        'settings',
        'developer/parts',
        'style/color',
        'global/header',
        'global/side-column',
        'licenses',
        'appearance/themes',
        'seo',
        'settings/appstore',
        'installed/connectors',
        'installed/plugins',
        'apps',
      ];
      const seen = new Set(starts);
      const announced = new Set();
      let next = starts;
      for (let depth = 0; depth <= 2 && next.length; depth++) {
        const found = [];
        for (const hash of next) {
          route = hash;
          await page.evaluate((h) => (location.hash = h), hash);
          await page.waitForTimeout(150);
          opened.add(hash);
          const state = await page.evaluate(() => ({
            empty: !document.querySelector('astro-island')?.textContent?.trim(),
            text: document.body.innerText,
            links: [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href').slice(1)),
            missing: [...document.querySelectorAll('[data-icon-missing]')].map((e) => e.getAttribute('data-icon-missing')),
            fallback: [...document.querySelectorAll('[data-icon-fallback]')].map((e) => e.getAttribute('data-icon-fallback')),
            phosphor: [...document.querySelectorAll('svg[viewBox="0 0 256 256"]')].map(
              (e) => e.querySelector('path, rect, circle')?.getAttribute('d') ?? e.innerHTML.slice(0, 40),
            ),
          }));
          for (const d of new Set(state.phosphor)) problems.push(...phosphorProblems(`${width}px #${hash}`, d));
          if (width < 600) {
            const tooTall = await page.evaluate(() => {
              const cap = innerHeight / 2 + 1;
              const bad = [];
              for (const d of document.querySelectorAll('dialog.mo-editor-sheet.mo-sheet.mo-is-bottom:not(.mo-editor-side-panel)')) {
                if (d.open) continue;
                d.showModal();
                if (d.offsetHeight > cap) bad.push(`${d.getAttribute('aria-label') ?? d.className} (${Math.round(d.offsetHeight)}px)`);
                d.close();
              }
              return bad;
            });
            for (const name of tooTall) problems.push(`${width}px #${hash}: the sheet ${name} starts taller than half the screen`);
          }
          for (const name of new Set(state.fallback)) fallbackAt(name, `${width}px #${hash}`);
          for (const name of new Set(state.missing)) problems.push(`${width}px #${hash}: ${missingIcon(name)}`);
          if (state.empty) problems.push(`${width}px #${hash}: the screen is empty`);
          await checkA11y(page, width, hash);
          await checkKeyboard(page, width, hash);
          if (await checkAnnounce(page, width, hash)) announced.add(hash);
          if (state.text.includes(`${enApp.nothingAt(hash)}.`)) problems.push(`${width}px #${hash}: there is nothing at the address`);
          for (const link of state.links) {
            if (seen.has(link)) continue;
            seen.add(link);
            found.push(link);
          }
        }
        next = found;
      }
      if (wcagOn() && announce.announceRuns())
        for (const hash of announce.blockPagesLeft(announced)) {
          route = hash;
          await page.evaluate((h) => (location.hash = h), hash);
          await page.waitForTimeout(150);
          await checkAnnounce(page, width, hash);
        }
      await page.close();
    });
    unit(`checkSettingsAndMenu ${width}`, () => checkSettingsAndMenu(width, height));
    unit(`checkStyleMenu ${width}`, () => checkStyleMenu(width, height));
    unit(`checkStyleSublist ${width}`, () => checkStyleSublist(width, height));
    unit(`checkDashboardEdit ${width}`, () => checkDashboardEdit(width, height));
  }

  unit('key states', async () => {
    for (const [state, checks] of Object.entries(keyStates)) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'en-US' });
      page.on('pageerror', (e) => problems.push(`Appstore (${state}): ${e.message}`));
      await openEditor(page, site, {}, state);
      for (const [screen, { shows, hides }] of Object.entries(checks)) {
        await page.evaluate((hash) => (location.hash = hash), keyScreens[screen]);
        await page.waitForTimeout(500);
        const text = await page.evaluate(() => document.body.innerText);
        for (const x of shows) if (!text.includes(x)) problems.push(`${screen} (${state}): "${x}" is missing`);
        for (const x of hides) if (text.includes(x)) problems.push(`${screen} (${state}): "${x}" must not be shown`);
        const file = join(shots, `${screen}-${state}.png`);
        await page.screenshot({ path: file });
        console.log(`${screen} (${state}): ${file}`);
        if (screen === 'morpheme') await checkMorpheme(page, state);
      }
      await page.close();
    }
  });

  for (const [width, height] of [
    [375, 800],
    [690, 860],
    [1280, 900],
  ])
    unit(`checkUpdatesCard ${width}`, () => checkUpdatesCard(width, height));

  for (const [width, height] of [
    [375, 800],
    [1280, 900],
  ])
    unit(`checkStartGaps ${width}`, () => checkStartGaps(width, height));

  for (const [width, height] of [
    [800, 800],
    [1280, 900],
  ])
    unit(`checkMainNavColor ${width}`, () => checkMainNavColor(width, height));

  unit('checkSurfaceRoles 1280', () => checkSurfaceRoles(1280, 900));

  for (const [width, height] of [
    [375, 800],
    [1280, 900],
  ])
    unit(`checkBlockedNotice ${width}`, () => checkBlockedNotice(width, height));

  for (const width of [1280, 375]) unit(`checkKeyboardFlows ${width}`, () => checkKeyboardFlows(width));
  for (const width of [1280, 375]) unit(`checkAnnounceFlows ${width}`, () => checkAnnounceFlows(width));
  unit('checkStartSubtitle', () => checkStartSubtitle());
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
  ])
    for (const dir of ['ltr', 'rtl']) unit(`checkFabTrailingEdge ${width} ${dir}`, () => checkFabTrailingEdge(width, height, dir));
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
  ])
    for (const reduced of [false, true])
      unit(`checkEditorLoadNoTransitionError ${width}${reduced ? ' reduced' : ''}`, () =>
        checkEditorLoadNoTransitionError(width, height, reduced),
      );
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
  ])
    for (const dir of ['ltr', 'rtl'])
      for (const reduced of [false, true])
        unit(`checkTopLevelTransition ${width} ${dir}${reduced ? ' reduced' : ''}`, () =>
          checkTopLevelTransition(width, height, dir, reduced),
        );
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
  ])
    for (const dir of ['ltr', 'rtl'])
      for (const reduced of [false, true])
        unit(`checkTabTransition ${width} ${dir}${reduced ? ' reduced' : ''}`, () => checkTabTransition(width, height, dir, reduced));
  for (const [width, height] of [
    [1280, 900],
    [390, 844],
  ])
    for (const dir of ['ltr', 'rtl'])
      for (const reduced of [false, true])
        for (const scenario of ['pages', 'settings'])
          unit(`checkForwardBackwardTransition ${scenario} ${width} ${dir}${reduced ? ' reduced' : ''}`, () =>
            checkForwardBackwardTransition(width, height, dir, reduced, scenario),
          );
  unit('checkNoTitleRing 390', () => checkNoTitleRing());
  for (const width of [375, 1280])
    for (const hash of ['', 'developer/parts/ui', 'developer/parts/editor', 'settings'])
      unit(`checkFocusIndicators ${width} ${hash || 'start'}`, () => checkFocusIndicators(width, hash));
  for (const [width, height] of [
    [360, 740],
    [375, 800],
    [1280, 900],
  ])
    unit(`checkDraftsCard ${width}`, () => checkDraftsCard(width, height));
  for (const [width, height] of [
    [390, 800],
    [1280, 900],
  ])
    unit(`checkListInCard ${width}`, () => checkListInCard(width, height));
}

async function checkNoTitleRing() {
  const label = '390px no title focus ring';
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = 'pages'));
  await page.waitForTimeout(1000);
  await page.reload();
  await page.waitForTimeout(1500);
  const ring = () =>
    page.evaluate(() => {
      const e = document.activeElement;
      const s = e ? getComputedStyle(e) : null;
      return {
        tag: e ? `${e.tagName.toLowerCase()}${e.hasAttribute('data-screen-title') ? '[title]' : ''}` : 'none',
        drawn: !!s && ((s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'),
      };
    });
  const start = await ring();
  if (start.drawn) problems.push(`${label}: ${start.tag} draws a ring after the load`);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  const tab = await ring();
  if (!tab.drawn) problems.push(`${label}: no ring on the first Tab stop (${tab.tag})`);
  await context.close();
}

async function recordTransitions(page) {
  await page.evaluate(() => {
    window.__moTransitions = [];
    window.__moOwn = [];
    window.__moRunning = 0;
    const where = (el) => `${el.localName}.${String(el.getAttribute?.('class') ?? '').split(' ')[0]}`;
    document.addEventListener(
      'transitionrun',
      (e) => {
        if (e.pseudoElement) return;
        window.__moOwn.push({
          name: `transition of ${e.propertyName}`,
          on: where(e.target),
          properties: [e.propertyName],
          during: window.__moRunning > 0,
        });
      },
      true,
    );
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      const frames = Array.isArray(keyframes) ? keyframes : Object.keys(keyframes ?? {}).map((k) => ({ [k]: 1 }));
      const properties = [...new Set(frames.flatMap((f) => Object.keys(f)))].filter((k) => !['offset', 'easing', 'composite'].includes(k));
      window.__moOwn.push({ name: 'animate()', on: where(this), properties, during: window.__moRunning > 0 });
      return animate.call(this, keyframes, options);
    };
    document.addEventListener(
      'animationstart',
      (e) => {
        if (e.pseudoElement) return;
        const animation = e.target.getAnimations?.().find((a) => a.animationName === e.animationName);
        const properties = animation
          ? [...new Set(animation.effect.getKeyframes().flatMap((f) => Object.keys(f)))].filter(
              (k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k),
            )
          : [];
        window.__moOwn.push({
          name: e.animationName,
          on: `${e.target.localName}.${String(e.target.getAttribute('class') ?? '').split(' ')[0]}`,
          properties,
          during: window.__moRunning > 0,
          loading: e.target.closest('.mo-editor-loading') ? e.target : undefined,
        });
      },
      true,
    );
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const transition = start(options);
      window.__moRunning++;
      const entry = { types: [...transition.types], animations: [], ready: false, finished: false };
      window.__moTransitions.push(entry);
      transition.ready.then(
        () => {
          entry.animations = document
            .getAnimations()
            .filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-'))
            .map((a) => {
              const timing = a.effect.getComputedTiming();
              return {
                at: a.effect.pseudoElement,
                name: a.animationName ?? '',
                delay: timing.delay,
                duration: timing.duration,
                easings: a.effect.getKeyframes().map((f) => f.easing),
                transforms: a.effect
                  .getKeyframes()
                  .map((f) => f.transform)
                  .filter((t) => t && t !== 'none'),
                properties: [...new Set(a.effect.getKeyframes().flatMap((f) => Object.keys(f)))].filter(
                  (k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k),
                ),
              };
            });
          const slow = getComputedStyle(document.documentElement, '::view-transition-old(root)')
            .getPropertyValue('--mo-sys-motion-spring-slow-spatial-duration')
            .trim();
          entry.slowSpatial = parseFloat(slow) * (slow.endsWith('ms') ? 1 : 1000);
          const normal = getComputedStyle(document.documentElement, '::view-transition-old(mo-lateral-tabs)')
            .getPropertyValue('--mo-sys-motion-spring-default-spatial-duration')
            .trim();
          entry.defaultSpatial = parseFloat(normal) * (normal.endsWith('ms') ? 1 : 1000);
          entry.ready = true;
        },
        () => {},
      );
      transition.finished.then(
        () => ((entry.finished = true), window.__moRunning--),
        () => ((entry.finished = true), window.__moRunning--),
      );
      return transition;
    };
  });
}

function movesSomething(a) {
  const quiet = [
    'color',
    'background-color',
    'border-color',
    'outline-color',
    'text-decoration-color',
    'caret-color',
    'box-shadow',
    'fill',
    'stroke',
  ];
  return a.properties.some((p) => !quiet.includes(p));
}

function springMs(page, name) {
  return page.evaluate((n) => {
    const probe = document.createElement('div');
    probe.style.cssText = `position:fixed;visibility:hidden;transition-duration:var(--mo-sys-motion-spring-${n}-duration)`;
    document.body.append(probe);
    const value = getComputedStyle(probe).transitionDuration;
    probe.remove();
    return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000);
  }, name);
}

async function settledMoves(page, count) {
  await page
    .waitForFunction((n) => window.__moTransitions.length >= n && window.__moTransitions.every((t) => t.finished), count, {
      timeout: 8000,
    })
    .catch(() => {});
  await page.waitForTimeout(400);
  return page.evaluate(() => window.__moTransitions);
}

async function loadedScreen(page, before, label) {
  await page.evaluate(() => (window.__moStill = { seen: '', polls: 0 }));
  await page
    .waitForFunction(
      (before) => {
        const main = document.querySelector('main');
        const still = window.__moStill;
        const seen = `${main?.textContent} ${main?.getElementsByTagName('*').length} ${window.__moOwn?.length}`;
        const moving =
          [...(main?.querySelectorAll('.mo-editor-loading, [aria-busy="true"]') ?? [])].some((e) => !e.closest('[data-part]')) ||
          document
            .getAnimations()
            .some(
              (a) => a.timeline === document.timeline && a.playState === 'running' && a.effect.getComputedTiming().endTime !== Infinity,
            );
        still.polls = !moving && seen === still.seen ? still.polls + 1 : 0;
        still.seen = seen;
        return still.polls >= 5 && (main?.innerText.trim().slice(0, 200) ?? '') !== before;
      },
      before,
      { polling: 100, timeout: 90_000 },
    )
    .catch(() => problems.push(`${label}: the screen did not load and settle`));
}

async function checkTabTransition(width, height, dir, reduced) {
  const label = `${width}px ${dir} tabs lateral transition${reduced ? ' with reduced motion' : ''}`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate((d) => (document.documentElement.dir = d), dir);
  await page.evaluate(() => (location.hash = '#style/color'));
  await page.waitForSelector('[role="tab"]', { state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(800);
  await recordTransitions(page);
  const near = (a, b) => Math.abs(a - b) < 1;
  const fast = await springMs(page, 'fast-effects');
  const selected = () => page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.getAttribute('data-tab'));
  const steps = [
    { by: () => page.click('[role="tab"][data-tab="dark"]'), to: 'dark', type: 'tab-next', what: 'Generator to Dark by a press' },
    { by: () => page.click('[role="tab"][data-tab="light"]'), to: 'light', type: 'tab-previous', what: 'Dark to Light by a press' },
    {
      by: async () => {
        await page.focus('[role="tab"][data-tab="light"]');
        await page.keyboard.press('ArrowRight');
      },
      to: 'dark',
      type: 'tab-next',
      what: 'Light to Dark by the arrow key',
    },
  ];
  let count = 0;
  for (const { by, to, type, what } of steps) {
    await by();
    count++;
    const moves = await settledMoves(page, count);
    const move = moves[count - 1];
    if (moves.length !== count || !move) {
      problems.push(`${label}: ${what} made ${moves.length} view transitions, not ${count}`);
      break;
    }
    if (move.types.join() !== type) problems.push(`${label}: ${what} has the type ${JSON.stringify(move.types)}, not ["${type}"]`);
    if ((await selected()) !== to) problems.push(`${label}: ${what} did not open ${to}`);
    if (!move.ready) {
      problems.push(`${label}: ${what}: the transition never got ready`);
      continue;
    }
    const at = (which) => move.animations.find((a) => a.at === `::view-transition-${which}(mo-lateral-tabs)`);
    const [out, incoming] = [at('old'), at('new')];
    if (!out || !incoming) {
      problems.push(
        `${label}: ${what}: the old and new content have no animation (${move.animations.map((a) => a.at).join(', ') || 'none'})`,
      );
      continue;
    }
    if (reduced) {
      if (out.name !== 'mo-transition-fade-out' || incoming.name !== 'mo-transition-fade-in')
        problems.push(`${label}: ${what}: with reduced motion the tabs do not fade (${out.name}, ${incoming.name})`);
      if (out.transforms.length || incoming.transforms.length) problems.push(`${label}: ${what}: with reduced motion the tabs slide`);
      continue;
    }
    const normal = move.defaultSpatial;
    if (!(normal > 0)) problems.push(`${label}: ${what}: the default spatial spring has no duration (${normal})`);
    for (const a of [out, incoming]) {
      if (!near(a.delay, 0) || !near(a.duration, normal))
        problems.push(
          `${label}: ${what}: ${a.name} runs ${a.duration} ms after ${a.delay}, not on the default spatial spring (${normal} ms)`,
        );
      if (a.properties.some((p) => p !== 'transform'))
        problems.push(`${label}: ${what}: ${a.name} animates ${a.properties.join(', ')}, not the slide only`);
      const past = Math.max(...a.easings.flatMap((e) => (e.replace(/[\d.]+%/g, '').match(/-?\d*\.?\d+/g) ?? []).map(Number)));
      if (past > 1.005) problems.push(`${label}: ${what}: ${a.name} overshoots (${past}): the slide has no bounce`);
      const px = parseFloat(String(a.transforms[0] ?? '').replace(/^.*translateX\((-?[\d.]+)(?:px|%)\).*$/, '$1'));
      const toEnd = a.name.includes('to-end') || a.name.includes('from-end');
      const expected = (toEnd ? 1 : -1) * (dir === 'rtl' ? -1 : 1);
      if (!(Math.abs(px) > 0) || Math.sign(px) !== expected)
        problems.push(`${label}: ${what}: ${a.name} moves ${px} px, not towards the ${expected > 0 ? 'right' : 'left'}`);
    }
    const slidesIn = type === 'tab-next' ? 'from-end' : 'from-start';
    if (!incoming.name.includes(slidesIn)) problems.push(`${label}: ${what}: the new content is ${incoming.name}, not ${slidesIn}`);
    for (const a of move.animations.filter((a) => !a.at.includes('group') && !a.at.includes('mo-lateral-tabs')))
      if (a.name === 'mo-transition-fade-out' || a.name === 'mo-transition-fade-in')
        problems.push(`${label}: ${what}: ${a.at} fades; the tabs' slide has no fade (the fast spring is ${fast} ms)`);
  }
  await page.close();
}

async function checkEditorLoadNoTransitionError(width, height, reduced) {
  const label = `${width}px editor load${reduced ? ' with reduced motion' : ''}`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: page error: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && /transition/i.test(m.text())) problems.push(`${label}: console error: ${m.text()}`);
  });
  await page.addInitScript(() => {
    window.__moRevealed = [];
    addEventListener('pagereveal', (e) => window.__moRevealed.push(!!e.viewTransition));
  });
  await openEditor(page, site);
  await page.waitForSelector('main', { state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(800);
  const optIn = () =>
    page.evaluate(() => {
      const rules = [...document.styleSheets]
        .flatMap((sheet) => [...sheet.cssRules])
        .filter((r) => r.constructor.name === 'CSSViewTransitionRule');
      return rules.length ? rules.at(-1).navigation : 'none';
    });
  for (let reload = 0; reload < 2; reload++) {
    const navigation = await optIn();
    if (navigation !== 'none') problems.push(`${label}: the editor opts in to cross-document view transitions (navigation: ${navigation})`);
    const revealed = await page.evaluate(() => window.__moRevealed);
    if (revealed.includes(true)) problems.push(`${label}: a page reveal of the editor has a view transition`);
    await page.reload();
    await page.waitForSelector('main', { state: 'attached', timeout: 30_000 });
    await page.waitForTimeout(800);
  }
  await page.close();
}

async function checkTopLevelTransition(width, height, dir, reduced) {
  const label = `${width}px ${dir} top level transition${reduced ? ' with reduced motion' : ''}`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate((d) => (document.documentElement.dir = d), dir);
  await page.waitForSelector('main', { state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(800);
  await recordTransitions(page);
  const spring = (name) => springMs(page, name);
  const fast = await spring('fast-effects');
  const normal = await spring('default-effects');
  if (!(fast > 0) || !(normal > 0)) problems.push(`${label}: the effects springs have no duration (fast ${fast}, default ${normal})`);
  const settled = (count) => settledMoves(page, count);
  const main = () => page.evaluate(() => document.querySelector('main')?.innerText.trim().slice(0, 200) ?? '');
  const home = await main();
  await page.evaluate(() => (location.hash = '#settings'));
  let moves = await settled(1);
  if (moves.length !== 1) problems.push(`${label}: Home to Settings made ${moves.length} view transitions, not one`);
  const [move] = moves;
  if (move) {
    if (move.types.join() !== 'top-level')
      problems.push(`${label}: the move has the type ${JSON.stringify(move.types)}, not ["top-level"]`);
    if (!move.ready) problems.push(`${label}: the transition never got ready`);
    const root = (which) => move.animations.find((a) => a.at === `::view-transition-${which}(root)`);
    const out = root('old');
    const incoming = root('new');
    if (!out || !incoming)
      problems.push(`${label}: the old and new screens have no animation (${move.animations.map((a) => a.at).join(', ') || 'none'})`);
    else {
      const near = (a, b) => Math.abs(a - b) < 1;
      if (out.name !== 'mo-transition-fade-out' || incoming.name !== 'mo-transition-fade-in')
        problems.push(`${label}: the screens do not fade (${out.name}, ${incoming.name})`);
      if (!near(out.delay, 0) || !near(out.duration, fast))
        problems.push(
          `${label}: the old screen fades out for ${out.duration} ms after ${out.delay}, not on the fast effects spring (${fast} ms)`,
        );
      const inDuration = reduced ? fast : normal;
      if (!near(incoming.delay, fast) || !near(incoming.duration, inDuration))
        problems.push(
          `${label}: the new screen fades in for ${incoming.duration} ms after ${incoming.delay}, not for ${inDuration} ms after the fast spring's ${fast} ms`,
        );
      if (incoming.delay < out.delay + out.duration - 1)
        problems.push(
          `${label}: the new screen starts (${incoming.delay} ms) before the old one has faded out (${out.delay + out.duration} ms)`,
        );
    }
    for (const a of move.animations.filter((a) => !a.at.includes('group') && !a.at.includes('(mo-fab)')))
      if (a.properties.some((p) => p !== 'opacity') || !['::view-transition-old(root)', '::view-transition-new(root)'].includes(a.at))
        problems.push(`${label}: ${a.at} animates ${a.properties.join(', ')}: a clean fade moves and groups nothing`);
  }
  const own = await page.evaluate(() => window.__moOwn);
  for (const a of own.filter((a) => a.during && movesSomething(a)))
    problems.push(`${label}: ${a.on} runs its own ${a.name} (${a.properties.join(', ')}) under the fade: the fade is the whole motion`);
  const settings = await main();
  if (!settings || settings === home) problems.push(`${label}: Settings did not replace the start screen`);
  await page.evaluate(() => (location.hash = '#appearance'));
  const inside = phone ? 2 : 1;
  moves = await settled(inside);
  if (moves.length !== inside)
    problems.push(`${label}: Settings to a screen of Settings made ${moves.length} transitions in all, not ${inside}`);
  if (phone && moves[1]?.types.join() !== 'forward')
    problems.push(`${label}: Settings to a screen of Settings has the type ${JSON.stringify(moves[1]?.types)}, not ["forward"]`);
  if ((await main()) === settings) problems.push(`${label}: the screen of Settings did not open`);
  await page.evaluate(() => (location.hash = '#privacy'));
  await page.waitForTimeout(1200);
  if (
    !reduced &&
    !(await page.evaluate(() => window.__moOwn.some((a) => !a.during && a.name === 'editor-enter' && a.on.endsWith('mo-editor-screen'))))
  )
    problems.push(`${label}: one screen of Settings to another lost the screen's enter motion (editor-enter)`);
  moves = await page.evaluate(() => window.__moTransitions);
  if (moves.length !== inside)
    problems.push(`${label}: one screen of Settings to another made a transition (${moves.length} in all, ${inside} expected)`);
  await page.evaluate(() => (location.hash = ''));
  moves = await settled(inside + 1);
  if (moves.length !== inside + 1 || moves[inside]?.types.join() !== 'top-level')
    problems.push(
      `${label}: a screen of Settings to Home made ${moves.length - inside} more transitions (${moves
        .slice(inside)
        .map((m) => m.types.join())
        .join(' ')}), not one of the type top-level`,
    );
  if ((await main()) !== home) problems.push(`${label}: Home did not come back`);
  await page.waitForTimeout(2100);
  const left = await page.evaluate(
    () => document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-')).length,
  );
  if (left) problems.push(`${label}: ${left} transition animations are still running 2.5 s after the move`);
  await page.close();
}

async function checkForwardBackwardTransition(width, height, dir, reduced, scenario = 'pages') {
  const inSettings = scenario === 'settings';
  const label = `${width}px ${dir} ${inSettings ? 'settings ' : ''}forward and backward transition${reduced ? ' with reduced motion' : ''}`;
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate((d) => (document.documentElement.dir = d), dir);
  await page.waitForSelector('main', { state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(800);
  const start = inSettings ? '#settings' : '#list/pages';
  const main = () => page.evaluate(() => document.querySelector('main')?.innerText.trim().slice(0, 200) ?? '');
  const home = await main();
  await page.evaluate((h) => (location.hash = h), start);
  await loadedScreen(page, home, `${label}: the start`);
  await recordTransitions(page);
  const fast = await springMs(page, 'fast-effects');
  if (!(fast > 0)) problems.push(`${label}: the fast effects spring has no duration (${fast})`);
  const hash = (value) => page.evaluate((h) => (location.hash = h), value);
  const first = inSettings ? '#appearance' : '#src/content/pages/about.md';
  const second = inSettings ? '#privacy' : '#src/content/pages/blocks-cards.md';
  const list = await main();
  let count = 0;
  const expectMove = async (what, type, act) => {
    const before = await main();
    await act();
    if (!phone) return loadedScreen(page, before, `${label}: ${what}`);
    const moves = await settledMoves(page, ++count);
    if (moves.length !== count) {
      problems.push(`${label}: ${what} made ${moves.length - count + 1} view transitions, not one`);
      count = moves.length;
    }
    await loadedScreen(page, before, `${label}: ${what}`);
    const move = moves[count - 1];
    if ((await main()) === before) problems.push(`${label}: ${what} did not change the screen`);
    if (!move) return;
    if (move.types.join() !== type)
      problems.push(`${label}: ${what} has the type ${JSON.stringify(move.types)}, not [${JSON.stringify(type)}]`);
    if (!move.ready) problems.push(`${label}: ${what}: the transition never got ready`);
    const named = (at) => move.animations.filter((a) => a.at === `::view-transition-${at}(root)`);
    const [out, incoming] = [named('old'), named('new')];
    const slide = (list) => list.find((a) => a.name.startsWith('mo-transition-slide'));
    const fade = (list) => list.find((a) => a.name.startsWith('mo-transition-fade'));
    const near = (a, b) => Math.abs(a - b) < 1;
    if (reduced) {
      if (out.length !== 1 || incoming.length !== 1 || slide(out) || slide(incoming))
        problems.push(`${label}: ${what}: reduced motion has more than a fade (${[...out, ...incoming].map((a) => a.name).join(', ')})`);
      const [o, n] = [fade(out), fade(incoming)];
      if (!o || !n || o.name !== 'mo-transition-fade-out' || n.name !== 'mo-transition-fade-in')
        problems.push(`${label}: ${what}: the screens do not fade (${o?.name}, ${n?.name})`);
      else if (!near(o.delay, 0) || !near(o.duration, fast) || !near(n.delay, fast) || !near(n.duration, fast))
        problems.push(
          `${label}: ${what}: the fade is not the fast effects spring (${fast} ms), out then in (${o.delay}+${o.duration}, ${n.delay}+${n.duration})`,
        );
    } else {
      const [os, ns, of, nf] = [slide(out), slide(incoming), fade(out), fade(incoming)];
      const names =
        type === 'forward'
          ? ['mo-transition-slide-out-to-start', 'mo-transition-slide-in-from-end']
          : ['mo-transition-slide-out-to-end', 'mo-transition-slide-in-from-start'];
      if (!os || !ns || os.name !== names[0] || ns.name !== names[1])
        problems.push(
          `${label}: ${what}: the old and new screen do not slide as ${type} (${os?.name}, ${ns?.name}, not ${names.join(', ')})`,
        );
      else {
        const slow = move.slowSpatial;
        if (!(slow > 0)) problems.push(`${label}: ${what}: the slow spatial spring has no duration (${slow})`);
        for (const a of [os, ns]) {
          if (!near(a.delay, 0) || !near(a.duration, slow))
            problems.push(
              `${label}: ${what}: ${a.name} runs ${a.duration} ms after ${a.delay}, not on the slow spatial spring (${slow} ms) at once`,
            );
          const past = Math.max(...a.easings.flatMap((e) => (e.replace(/[\d.]+%/g, '').match(/-?\d*\.?\d+/g) ?? []).map(Number)));
          if (past > 1.005) problems.push(`${label}: ${what}: ${a.name} overshoots (${past}): the slide has no bounce`);
        }
        for (const a of [os, ns]) {
          const px = parseFloat(String(a.transforms[0] ?? '').replace(/^.*translateX\((-?[\d.]+)px\).*$/, '$1'));
          const toEnd = a.name.includes('to-end') || a.name.includes('from-end');
          const expected = (toEnd ? 1 : -1) * (dir === 'rtl' ? -1 : 1);
          if (!(Math.abs(px) > 0) || Math.sign(px) !== expected)
            problems.push(`${label}: ${what}: ${a.name} moves ${px} px, not towards the ${expected > 0 ? 'right' : 'left'}`);
        }
      }
      if (!of || !nf || !near(of.delay, 0) || !near(nf.delay, 0) || !near(of.duration, fast) || !near(nf.duration, fast))
        problems.push(
          `${label}: ${what}: the quick fade is not on the fast effects spring (${fast} ms) at the start (${of?.delay}+${of?.duration}, ${nf?.delay}+${nf?.duration})`,
        );
    }
    for (const a of move.animations.filter((a) => !a.at.includes('group') && !a.at.includes('(mo-fab)')))
      if (
        !['::view-transition-old(root)', '::view-transition-new(root)'].includes(a.at) ||
        a.properties.some((p) => !['opacity', 'transform'].includes(p))
      )
        problems.push(`${label}: ${what}: ${a.at} animates ${a.properties.join(', ')}`);
  };
  if (inSettings) {
    await expectMove('Settings to Appearance', 'forward', () => hash(first));
    await expectMove('Appearance to Settings with Back', 'backward', () => page.evaluate(() => history.back()));
    await expectMove('Settings to Appearance again', 'forward', () => hash(first));
    await expectMove('Appearance to Settings by its address', 'backward', () => hash(start));
    for (const [row, name] of [
      ['#privacy', 'Privacy'],
      ['#morpheme', 'Morpheme'],
      ['#assistants', 'Assistants'],
      ['#block-settings', 'Block settings'],
      ['#developer/caching', 'Caching and builds'],
      ['#developer/parts', 'Components'],
    ]) {
      await expectMove(`Settings to ${name}`, 'forward', () => hash(row));
      await expectMove(`${name} to Settings`, 'backward', () => hash(start));
    }
    await expectMove('Settings to Appearance, to end', 'forward', () => hash(first));
    const appearance = await main();
    await hash('#developer/parts/ui');
    await page.locator('[data-part]').first().waitFor({ state: 'attached', timeout: 90_000 });
    await loadedScreen(page, appearance, `${label}: the UI components`);
    if ((await page.evaluate(() => window.__moTransitions.length)) !== (phone ? count : 0))
      problems.push(`${label}: Components to its UI components made a transition`);
    await expectMove('UI components to Components with Back', 'backward', () => page.evaluate(() => history.back()));
  } else {
    await expectMove('The list to a page', 'forward', () => hash(first));
    await expectMove('A page to its list with Back', 'backward', () => page.evaluate(() => history.back()));
    await expectMove('The list to a page again', 'forward', () => hash(first));
    await expectMove('A page to its list by its address', 'backward', () => hash('#list/pages'));
    await expectMove('The list to a page once more', 'forward', () => hash(first));
    await expectMove('A page to its list, before a new page', 'backward', () => hash('#list/pages'));
    await expectMove('The list to a new page', 'forward', () => hash('#new/pages'));
    await expectMove('A new page to its list with Back', 'backward', () => page.evaluate(() => history.back()));
    await expectMove('The list to a new page again', 'forward', () => hash('#new/pages'));
    await expectMove('A new page to its list by its address', 'backward', () => hash('#list/pages'));
    await expectMove('The list to a page, after a new page', 'forward', () => hash(first));
  }
  const own = await page.evaluate(() => window.__moOwn.filter((a) => !a.loading || a.loading.isConnected).map(({ loading, ...a }) => a));
  for (const a of own.filter((a) => a.during && movesSomething(a)))
    problems.push(
      `${label}: ${a.on} runs its own ${a.name} (${a.properties.join(', ')}) under the transition: the transition is the whole motion`,
    );
  const last = await main();
  await hash(second);
  await loadedScreen(page, last, `${label}: the last move`);
  const moves = await page.evaluate(() => window.__moTransitions);
  if (moves.length !== (phone ? count : 0))
    problems.push(`${label}: one page to another made a transition (${moves.length} in all, ${phone ? count : 0} expected)`);
  if (
    phone &&
    !reduced &&
    !(await page.evaluate(() => window.__moOwn.some((a) => !a.during && a.name === 'editor-enter' && a.on.endsWith('mo-editor-screen'))))
  )
    problems.push(`${label}: one page to another lost the screen's enter motion (editor-enter)`);
  if (!phone && (await main()) === list) problems.push(`${label}: the page did not open`);
  await page.waitForTimeout(2100);
  const left = await page.evaluate(
    () => document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-')).length,
  );
  if (left) problems.push(`${label}: ${left} transition animations are still running 2.5 s after the move`);
  await page.close();
}

async function checkFabTrailingEdge(width, height, dir) {
  const label = `${width}px ${dir} create button at the trailing edge`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate((d) => (document.documentElement.dir = d), dir);
  await page.waitForSelector('.mo-editor-fab', { timeout: 30_000 });
  await page.locator('.mo-editor-fab button').first().click();
  await page.waitForTimeout(800);
  const got = await page.evaluate(() => {
    const box = (e) => {
      const r = e.getBoundingClientRect();
      return { left: r.left, right: r.right };
    };
    const parts = [...document.querySelectorAll('.mo-editor-fab button, .mo-editor-fab a')]
      .filter((e) => e.getBoundingClientRect().width)
      .map(box);
    const fab = box(document.querySelector('.mo-editor-fab'));
    const labels = [...document.querySelectorAll('.mo-editor-fab .mo-extended-fab__label')].map((e) => {
      const c = getComputedStyle(e);
      return { left: parseFloat(c.paddingLeft), right: parseFloat(c.paddingRight) };
    });
    const frames = [...document.querySelectorAll('.mo-editor-main-rail-frame, .mo-editor-main-drawer-frame')]
      .filter((e) => e.getBoundingClientRect().width)
      .map(box);
    const probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;width:var(--mo-comp-side-panel-width)';
    document.body.append(probe);
    const panelWidth = probe.getBoundingClientRect().width;
    probe.remove();
    document.documentElement.setAttribute('data-side-panel', '');
    const besidePanel = box(document.querySelector('.mo-editor-fab'));
    return { parts, labels, fab, frames, besidePanel, panelWidth, vw: innerWidth, floating: !!document.querySelector('[data-fab]') };
  });
  const rtl = dir === 'rtl';
  for (const p of got.parts)
    if (p.left < -0.5 || p.right > got.vw + 0.5)
      problems.push(
        `${label}: a part of the button or its list is outside the window (${Math.round(p.left)}–${Math.round(p.right)} of ${got.vw})`,
      );
  const expanded = got.vw >= 840;
  if (!expanded)
    for (const f of got.frames)
      for (const p of got.parts)
        if (p.left < f.right - 0.5 && p.right > f.left + 0.5)
          problems.push(
            `${label}: the button or its list covers the navigation (${Math.round(p.left)}–${Math.round(p.right)} on ${Math.round(f.left)}–${Math.round(f.right)})`,
          );
  if (expanded) {
    const inside = got.frames.some((f) => got.fab.left >= f.left - 0.5 && got.fab.right <= f.right + 0.5);
    if (!inside)
      problems.push(
        `${label}: from the expanded window the button is not at the top of the navigation rail or drawer (${Math.round(got.fab.left)}–${Math.round(got.fab.right)})`,
      );
    if (got.floating) problems.push(`${label}: from the expanded window the button is also fixed at the window's edge`);
  }
  if (!got.labels.length) problems.push(`${label}: no action label was found in the open list`);
  for (const l of got.labels) {
    const [gap, other] = rtl ? [l.right, l.left] : [l.left, l.right];
    if (gap < 0.5 || other > 0.5)
      problems.push(
        `${label}: the gap between an action's icon and label is not on the icon's trailing side (padding left ${l.left}, right ${l.right})`,
      );
  }
  if (!expanded && (rtl ? got.fab.left > got.vw / 2 : got.fab.right < got.vw / 2))
    problems.push(
      `${label}: the button is not at the ${rtl ? 'left' : 'right'} (trailing) edge (${Math.round(got.fab.left)}–${Math.round(got.fab.right)} of ${got.vw})`,
    );
  if (!phone && !expanded) {
    const side = rtl ? got.besidePanel.left - got.panelWidth : got.vw - got.panelWidth - got.besidePanel.right;
    if (side < 0.5)
      problems.push(
        `${label}: with the side panel open the button is not beside it (${Math.round(got.besidePanel.left)}–${Math.round(got.besidePanel.right)}, panel ${Math.round(got.panelWidth)} wide)`,
      );
  }
  await page.close();
}
