import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEditor } from '../built-site.mjs';
import { allow, nestedUnits } from '../spacing-grid.allow.mjs';
import { DIST, ROOT, browser, problems, site } from './support/context.mjs';
import { animationsSettled, hintContrasts, onTestPage } from './support/shared.mjs';
import { shortfall } from './support/statement.mjs';

const onlyInDemo = (label, page) => {
  if (existsSync(join(ROOT, `src/content/pages/blocks-${page}.md`))) return false;
  console.log(`${label}: skipped, the site has no blocks-${page} page, which the demo has.`);
  return true;
};

async function checkSpacingGrid(width, height) {
  const label = `${width}px spacing grid`;
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await animationsSettled(page);
  const found = await page.evaluate(
    ([nested, allowed]) => {
      const sides = {
        margin: ['marginTop', 'marginRight', 'marginBottom', 'marginLeft'],
        padding: ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'],
        gap: ['rowGap', 'columnGap'],
      };
      const out = new Map();
      const root = document.querySelector('main') ?? document.body;
      for (const el of root.querySelectorAll('*')) {
        if (el.closest('svg')) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none') continue;
        const parent = el.parentElement?.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        const specified = el.computedStyleMap();
        const centred =
          parent && style.marginLeft === style.marginRight && Math.abs(box.left - parent.left - (parent.right - box.right)) < 1;
        for (const [kind, names] of Object.entries(sides)) {
          for (const name of names) {
            if (centred && (name === 'marginLeft' || name === 'marginRight')) continue;
            if (kind === 'margin' && String(specified.get(name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`))) === 'auto') continue;
            const n = parseFloat(style[name]);
            if (!Number.isFinite(n) || n === 0) continue;
            if (Math.abs(n / 4 - Math.round(n / 4)) < 0.01 || nested.includes(Math.abs(n))) continue;
            if (allowed.some(([selector, props]) => props.includes(kind) && el.matches(selector))) continue;
            const classes = typeof el.className === 'string' ? el.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
            const key = `${el.tagName.toLowerCase()}${classes ? '.' + classes : ''} ${name}: ${Math.round(n * 100) / 100}px`;
            out.set(key, (out.get(key) ?? 0) + 1);
          }
        }
      }
      return [...out.keys()];
    },
    [nestedUnits, allow.map((a) => [a.selector, a.props])],
  );
  for (const what of found)
    problems.push(
      `${label}: ${what} is not a multiple of 4 px (a space on the 4 dp grid; or an entry of scripts/spacing-grid.allow.mjs with its reason)`,
    );
  await page.close();
}

async function checkHeaderScrollBehavior(width, height) {
  const label = `${width}px header scroll behavior`;
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await animationsSettled(page);
  const away = () =>
    page.evaluate(() => {
      const header = document.querySelector('.mo-header');
      return header.getBoundingClientRect().top < 0 || getComputedStyle(header).visibility !== 'visible';
    });
  const settles = async (expected) => {
    for (let i = 0; i < 30 && (await away()) !== expected; i++) await page.waitForTimeout(100);
    return (await away()) === expected;
  };
  await page.mouse.move(width / 2, height / 2);
  for (const [behavior, awayAfterDown, awayAfterUp] of [
    ['Sticky', false, false],
    ['Static', true, true],
    ['HideOnScroll', true, false],
  ]) {
    await page.evaluate((value) => {
      scrollTo(0, 0);
      document.querySelector('.mo-header').dataset.scrollBehavior = value;
    }, behavior);
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 800);
    if (!(await settles(awayAfterDown)))
      problems.push(`${label}: ${behavior} after scrolling down: the header is ${awayAfterDown ? 'in place' : 'away'}`);
    await page.mouse.wheel(0, -100);
    if (!(await settles(awayAfterUp)))
      problems.push(`${label}: ${behavior} after scrolling up a little: the header is ${awayAfterUp ? 'in place' : 'away'}`);
  }
  await page.close();
}

async function checkHeaderBreakpoints(width, height, from) {
  const label = `${width}px header breakpoints`;
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await animationsSettled(page);
  const seen = await page.evaluate(() => {
    const bars = [...document.querySelectorAll('header[data-header]')];
    const shown = bars.filter((bar) => getComputedStyle(bar).display !== 'none');
    const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
    const hidden = bars.filter((bar) => !shown.includes(bar));
    return {
      bars: bars.length,
      shown: shown.map((bar) => bar.dataset.from),
      duplicateIds: ids.filter((id, i) => ids.indexOf(id) !== i),
      hiddenStops: hidden.flatMap((bar) => [...bar.querySelectorAll('a[href], button')].filter((el) => el.getClientRects().length > 0))
        .length,
      top: shown[0]?.getBoundingClientRect().top,
      below: document.querySelector('main')?.getBoundingClientRect().top - (shown[0]?.getBoundingClientRect().bottom ?? 0),
    };
  });
  if (seen.bars < 2) problems.push(`${label}: the demo's breakpoints give ${seen.bars} header bars, should be 2`);
  if (seen.shown.join() !== from) problems.push(`${label}: the bar for ${seen.shown.join() || 'no size'} shows, should be ${from}`);
  if (seen.duplicateIds.length) problems.push(`${label}: ids used twice: ${[...new Set(seen.duplicateIds)].join(', ')}`);
  if (seen.hiddenStops) problems.push(`${label}: a hidden bar has ${seen.hiddenStops} links or buttons that can be reached`);
  if (seen.top !== 0 || seen.below < 0)
    problems.push(`${label}: the shown bar is ${seen.top}px from the top and the page starts ${seen.below}px below it`);
  await page.mouse.move(width / 2, height / 2);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(800);
  const away = await page.evaluate(
    () =>
      [...document.querySelectorAll('header[data-header]')].find((bar) => getComputedStyle(bar).display !== 'none').getBoundingClientRect()
        .top < 0,
  );
  const behavior = from === 'extraLarge' ? 'Static' : 'Sticky';
  if (away !== (behavior === 'Static'))
    problems.push(`${label}: ${behavior} after scrolling down: the shown bar is ${away ? 'away' : 'in place'}`);
  await page.close();
}

async function checkHints() {
  for (const scheme of ['light', 'dark']) {
    for (const width of [360, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 740 }, colorScheme: scheme, locale: 'en-US' });
      page.on('pageerror', (e) => problems.push(`${width}px hints: ${e.message}`));
      await openEditor(page, site);
      await page.evaluate(() => (location.hash = '#new/pages'));
      await page.waitForSelector('.ProseMirror');
      await page.click('.ProseMirror');
      await page.keyboard.type('# Hej');
      await page.keyboard.press('Enter');
      await page.keyboard.type('Some more text.');
      await page.keyboard.press('Enter');
      const colors = await hintContrasts(page, '.ProseMirror > p.mo-editor-gap-here', '::before');
      const got = await page.evaluate(() => {
        const [h1, text, gap] = [...document.querySelector('.ProseMirror').children];
        const left = (n) => n.getBoundingClientRect().left + parseFloat(getComputedStyle(n).paddingLeft);
        return { textLeft: left(text), gapLeft: left(gap), h1Left: left(h1) };
      });
      for (const [color, ratio] of Object.entries(colors))
        if (ratio < 4.5)
          shortfall(
            '1.4.3',
            'text',
            `${width}px ${scheme} hints: the hint on a ${color} section has contrast ${ratio.toFixed(2)}:1, below 4.5`,
          );
      if (Math.abs(got.gapLeft - got.textLeft) > 0.5 || Math.abs(got.h1Left - got.textLeft) > 0.5)
        problems.push(`${width}px ${scheme} hints: the hint starts at ${got.gapLeft}, the text at ${got.textLeft}`);
      await page.close();
    }
  }
}

const FOOTER_LINK_HEIGHT = 48;

async function checkFooterTargets(width, touch) {
  const page = await browser.newPage({ viewport: { width, height: touch ? 800 : 900 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px footer links: ${e.message}`));
  await openEditor(page, site);
  await page.waitForSelector('footer nav a');
  const got = await page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect().toJSON();
    const links = [...document.querySelectorAll('footer nav a')].map((a) => {
      const range = document.createRange();
      const text = [...a.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      range.selectNodeContents(text);
      const after = getComputedStyle(a, '::after');
      const reach = after.position === 'absolute' ? -(parseFloat(after.top) || 0) - (parseFloat(after.bottom) || 0) : 0;
      const target = box(a);
      return { name: a.textContent.trim(), ...target, height: target.height + reach, labelWidth: range.getBoundingClientRect().width };
    });
    const dividers = document.querySelectorAll('footer nav [data-divider], footer nav [role=separator], footer nav hr').length;
    return { links, dividers, scrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  const boxes = got.links;
  if (boxes.length < 4) problems.push(`${width}px footer links: only ${boxes.length} found`);
  for (const b of boxes) {
    if (b.height < FOOTER_LINK_HEIGHT - 0.5)
      problems.push(
        `${width}px footer link "${b.name}": ${b.height}px high, should be at least ${FOOTER_LINK_HEIGHT}px (M3's 48dp target)`,
      );
    if (b.width < b.labelWidth + 24 - 0.5)
      problems.push(`${width}px footer link "${b.name}": ${b.width}px wide, should be its label (${b.labelWidth}px) plus 24px of padding`);
  }
  for (const a of boxes)
    for (const b of boxes) {
      if (a === b) continue;
      if (b.top >= a.bottom - 0.5 && b.top - a.bottom < 8 - 0.5 && b.left < a.right && b.right > a.left)
        problems.push(`${width}px footer links "${a.name}" and "${b.name}": ${b.top - a.bottom}px apart, should be 8px or more`);
      const sameLine = Math.abs(a.top - b.top) < 1;
      if (sameLine && a.left < b.left && a.right > b.left + 0.5)
        problems.push(`${width}px footer links "${a.name}" and "${b.name}" overlap`);
    }
  if (got.dividers) problems.push(`${width}px footer links: ${got.dividers} vertical divider(s) between them, should be none`);
  if (got.scrolls) problems.push(`${width}px footer: the page scrolls sideways`);
  await page.close();
}

async function checkTabs() {
  if (onlyInDemo('tabs block', 'tabs')) return;
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await page.goto(new URL('/blocks/tabs/', site).href, { waitUntil: 'domcontentloaded' });
  const open = page.locator('main').getByRole('navigation').locator('a.mo-tabs__tab[aria-current="page"]');
  if (!(await open.count())) problems.push('tabs block: the open page is not marked inside a navigation landmark');
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll('main .mo-tabs__tab[aria-current]')].every((tab) => {
          const row = tab.closest('.mo-tabs').getBoundingClientRect();
          const at = tab.getBoundingClientRect();
          return at.left >= row.left - 1 && at.right <= row.right + 1;
        }),
      null,
      { timeout: 5000 },
    )
    .catch(() => problems.push('tabs block: the row does not scroll to the tab of the open page'));
  await page.close();
}

const NAMED_BLOCKS = [
  ['blog-posts', 'list', 'Blog posts: List'],
  ['blog-posts', 'list', 'Blog posts: Newest large'],
  ['buttons', 'group', 'Buttons with an icon'],
  ['cards', 'list', 'Cards with icons'],
  ['carousel', 'region', 'Uncontained'],
  ['lists', 'list', 'List with links'],
  ['lists', 'list', 'Expandable list as a FAQ'],
  ['steps', 'list', 'Three steps to a page'],
  ['tables', 'region', 'Table with a header row'],
  ['tables', 'region', 'Cookie list'],
  ['tabs', 'navigation', 'Tabs with icons'],
  ['tabs', 'navigation', 'Long menu'],
];

async function checkBlockNames() {
  if (onlyInDemo('block names', 'tabs')) return;
  const page = await browser.newPage();
  for (const [slug, role, name] of NAMED_BLOCKS) {
    await page.goto(new URL(`/blocks/${slug}/`, site).href, { waitUntil: 'domcontentloaded' });
    if (!(await page.locator('main').getByRole(role, { name, exact: true }).count()))
      problems.push(`/blocks/${slug}/: no ${role} is named "${name}"`);
  }
  await page.close();
}

const LINK_BUTTONS = [
  ['blog-posts', 'All posts'],
  ['lists', 'See all'],
  ['lists', 'Show all'],
];

async function checkLinkButtons() {
  if (onlyInDemo('link buttons', 'lists')) return;
  const page = await browser.newPage();
  for (const [slug, name] of LINK_BUTTONS) {
    await page.goto(new URL(`/blocks/${slug}/`, site).href, { waitUntil: 'domcontentloaded' });
    const button = page.locator('main a.mo-button', { hasText: new RegExp(`^${name}$`) }).first();
    if (!(await button.count())) {
      problems.push(`/blocks/${slug}/: "${name}" is not a button that is a link`);
      continue;
    }
    const target = await button.evaluate((link) => link.href);
    await button.focus();
    await page.keyboard.press('Enter');
    await page
      .waitForURL(target, { timeout: 5000 })
      .catch(() => problems.push(`/blocks/${slug}/: Enter on "${name}" opens ${page.url()}, not ${target}`));
  }
  await page.goto(new URL('/blocks/buttons/', site).href, { waitUntil: 'domcontentloaded' });
  const groups = page.locator('.mo-button-group');
  if (!(await groups.filter({ has: page.locator('.mo-button + .mo-button') }).count()))
    problems.push('/blocks/buttons/: a Buttons block with more than one entry is not a button group');
  if (await page.locator('.mo-button-group:has(> .mo-button:only-child)').count())
    problems.push('/blocks/buttons/: a Buttons block with one entry is a group, not a single button');
  await page.close();
}

async function checkVideoPlay(width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, locale: 'en-US' });
  const asked = [];
  await page.route(/^https:\/\/[^/]*(youtube|ytimg|vimeo)/, (route) => {
    asked.push(route.request().url());
    return route.fulfill({ status: 200, contentType: 'text/html', body: '' });
  });
  for (const slug of ['video', 'cards']) {
    const label = `${width}px video on /blocks/${slug}/`;
    const response = await page.goto(new URL(`/blocks/${slug}/`, site).href, { waitUntil: 'networkidle' });
    if (!response || response.status() >= 400) {
      console.log(`Skipped: ${label} (the site has no such page).`);
      continue;
    }
    const video = page.locator('main .mo-video').first();
    if (!(await video.count())) {
      problems.push(`${label}: no video`);
      continue;
    }
    await video.scrollIntoViewIfNeeded();
    const link = video.locator('a[data-video]');
    const box = () =>
      video.evaluate((el) => {
        const rect = (e) => {
          const { x, y, width: w, height: h } = e.getBoundingClientRect();
          return [x + scrollX, y + scrollY, w, h].map(Math.round).join(' ');
        };
        return `${rect(el)} | ${rect(el.firstElementChild)} | ${getComputedStyle(el.firstElementChild).borderRadius}`;
      });
    if (!/^https:\/\/(www\.youtube|vimeo)\.com\//.test(await link.evaluate((a) => a.href)))
      problems.push(`${label}: the link is not the video's own page`);
    if (!(await link.locator('.mo-video__play').isVisible())) problems.push(`${label}: no play button`);
    if (asked.length) problems.push(`${label}: asks ${asked[0]} before it is played`);
    const [before, name] = [await box(), await link.getAttribute('data-title')];
    await link.focus();
    await page.keyboard.press('Enter');
    const player = video.locator('iframe');
    if (
      !(await player.waitFor({ timeout: 5000 }).then(
        () => true,
        () => false,
      ))
    ) {
      problems.push(`${label}: Enter does not play it`);
      continue;
    }
    if ((await player.getAttribute('title')) !== name) problems.push(`${label}: the player is not named "${name}"`);
    if (!(await player.evaluate((el) => el === document.activeElement))) problems.push(`${label}: the player does not get the focus`);
    if ((await box()) !== before) problems.push(`${label}: the video moves when it plays (${before}, then ${await box()})`);
    asked.length = 0;
  }
  await page.close();
}

async function checkChipFilter() {
  if (onlyInDemo('chip filter', 'cards')) return;
  const page = await browser.newPage();
  const address = new URL('/blocks/cards/', site).href;
  const block = page.locator('main div:has(> div > .mo-chip__set)');
  const chip = (name) => block.locator('.mo-chip', { hasText: new RegExp(`^${name}$`) });
  const expect = async (when, shown, pressed, fragment) => {
    const items = await block.locator('> ul > li:visible').count();
    if (items !== shown) problems.push(`Filter chips: ${when}: ${items} items show, should be ${shown}`);
    const chosen = (await block.locator('.mo-chip[aria-pressed="true"]').allTextContents()).join();
    if (chosen !== pressed) problems.push(`Filter chips: ${when}: "${chosen}" is chosen, should be "${pressed}"`);
    if (new URL(page.url()).hash !== fragment) problems.push(`Filter chips: ${when}: the address ends in "${new URL(page.url()).hash}"`);
  };
  await page.goto(address);
  await chip('space').waitFor();
  await expect('at the start', 3, '', '');
  await chip('space').click();
  await expect('after a click on "space"', 1, 'space', '#keywords=space');
  if (await chip('editor').isEnabled()) problems.push('Filter chips: a chip that would show nothing can be chosen');
  await page.keyboard.press('Space');
  await expect('after the Space key on the chosen chip', 3, '', '');
  await chip('editor').focus();
  await page.keyboard.press('Enter');
  await expect('after the Enter key on "editor"', 2, 'editor', '#keywords=editor');
  await page.reload();
  await chip('editor').waitFor();
  await expect('after a reload of the filtered address', 2, 'editor', '#keywords=editor');
  await block.locator('.mo-button', { hasText: /^Clear keywords$/ }).click();
  await expect('after Clear', 3, '', '');
  if (!(await chip('editor').evaluate((el) => el === document.activeElement)))
    problems.push('Filter chips: Clear does not put the focus on the first chip');
  await page.close();
}

async function checkCardLinks() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`Card links: ${e.message}`));
  const opens = async (what, link) => {
    const href = await link.getAttribute('href');
    await link.click();
    await page
      .waitForURL((url) => url.pathname === href, { timeout: 5000 })
      .catch(() => problems.push(`Card links: ${what} opens ${page.url()}, not ${href}`));
  };
  await page.goto(site);
  const more = page.locator('main .mo-block-cards__card a.mo-button.mo-is-text[href^="/"]').first();
  if (!(await more.count())) problems.push('Card links: no card has a text button that opens its page');
  else {
    if (await more.evaluate((link) => Boolean(link.parentElement.closest('a'))))
      problems.push('Card links: a card with a text button is a link too');
    await opens('the text button', more);
  }
  await page.goto(new URL('/blocks/blog-posts/', site).href);
  const featured = page.locator('main a.mo-card--plain.mo-blog-featured').first();
  if (!(await featured.count())) problems.push('Card links: the newest post is not a plain card that is a link');
  else await opens('the newest post', featured);
  await page.close();
}

async function checkCardImages() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`Card images: ${e.message}`));
  for (const path of ['/blocks/cards/', '/build-a-page-from-blocks/']) {
    await page.goto(new URL(path, site).href);
    const fits = await page
      .locator('main :is(.mo-elevated-card, .mo-filled-card, .mo-outlined-card) .mo-image-frame img')
      .evaluateAll((images) =>
        images.map((image) => {
          const { width, height } = image.getBoundingClientRect();
          const ownRatio = image.naturalWidth / image.naturalHeight;
          return getComputedStyle(image).objectFit === 'cover' || Math.abs(width / height / ownRatio - 1) < 0.02;
        }),
      );
    if (!fits.length) problems.push(`Card images: ${path} shows no card with an image`);
    const stretched = fits.filter((fit) => !fit).length;
    if (stretched) problems.push(`Card images: ${path} stretches ${stretched} of ${fits.length} images instead of cropping them`);
  }
  await page.close();
}

async function checkMenuDrawerWidth(width) {
  const label = `${width}px menu drawer`;
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: width < 600, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForLoadState('networkidle');
  const button = page.locator('[data-editor="header-menu"] button[aria-expanded]').first();
  const shown = (await button.count()) > 0 && (await button.isVisible());
  const compact = width < 600;
  const least = compact ? Math.min(320, width - 56) : 220;
  const most = Math.min(360, width - 56);
  if (!shown) {
    if (compact) problems.push(`${label}: no menu button to open the drawer`);
    else {
      const min = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.width = 'var(--mo-comp-navigation-drawer-width-min-default)';
        document.body.append(probe);
        const w = probe.getBoundingClientRect().width;
        probe.remove();
        return w;
      });
      if (Math.abs(min - least) > 0.5) problems.push(`${label}: the drawer's least width is ${min}px, should be ${least}px`);
    }
    return page.close();
  }
  await button.click();
  await page.waitForSelector('dialog[open] .mo-navigation-drawer');
  await animationsSettled(page);
  const got = await page.evaluate(() => {
    const drawer = document.querySelector('dialog[open] .mo-navigation-drawer');
    const style = getComputedStyle(drawer);
    const box = drawer.getBoundingClientRect();
    const left = box.left + parseFloat(style.paddingLeft);
    const inner = box.right - parseFloat(style.paddingRight) - left;
    const rect = (el) => el.getBoundingClientRect().toJSON();
    const items = [...drawer.querySelectorAll('nav .mo-navigation-drawer__item')].map((el) => ({
      name: el.textContent.trim(),
      ...rect(el),
    }));
    const phone = [...drawer.querySelectorAll('.mo-drawer__call .mo-button, .mo-button')].map(rect).find((r) => r.width > 0);
    const close = drawer.querySelector('.mo-navigation-drawer__head button');
    const title = drawer.querySelector('.mo-drawer__title');
    const logos = [...document.querySelectorAll('.mo-drawer__mark, .mo-footer__mark')];
    return {
      left: box.left,
      right: box.right,
      width: box.width,
      inner,
      logos: logos.filter((el) => el.matches('img[src]')).length,
      items,
      phone,
      padLeft: parseFloat(style.paddingLeft),
      close: close && rect(close),
      drawerTop: box.top,
      head: rect(drawer.querySelector('.mo-navigation-drawer__head')),
      divider: rect(drawer.querySelector('.mo-navigation-drawer__head-divider')),
      firstItem: items[0],
      title: title && rect(title),
    };
  });
  if (got.logos !== 2) problems.push(`${label}: ${got.logos} of 2 logos, in the drawer and the footer, are the logo's own image`);
  const visible = got.right - Math.max(0, got.left);
  if (visible < least - 1 || visible > most + 1)
    problems.push(
      `${label}: ${visible}px wide, should be ${least}px to ${most}px (it hugs its content, at least 320 dp on a compact window)`,
    );
  if (!got.close || !got.title) problems.push(`${label}: no close button or name in the drawer's head`);
  else if (got.close.left < got.title.left)
    problems.push(`${label}: the close button is before the name, should be at the end of the head`);
  if (Math.abs(got.head.height - 64) > 0.5) problems.push(`${label}: the head is ${got.head.height}px high, should be 64px`);
  if (Math.abs(got.head.top - got.drawerTop) > 1)
    problems.push(`${label}: the head starts ${got.head.top - got.drawerTop}px under the drawer's top, should be 0`);
  for (const [name, r] of [
    ['close button', got.close],
    ['name', got.title],
  ])
    if (r && Math.abs(r.top + r.height / 2 - (got.head.top + got.head.height / 2)) > 1)
      problems.push(`${label}: the ${name} is not centred in the head`);
  if (Math.abs(got.divider.top - got.head.bottom) > 1) problems.push(`${label}: the divider is not right under the head`);
  if (Math.abs(got.divider.width - visible) > 1)
    problems.push(`${label}: the divider is ${got.divider.width}px wide, should be the drawer's ${visible}px`);
  if (got.firstItem && Math.abs(got.firstItem.top - got.divider.bottom - 8) > 1.5)
    problems.push(`${label}: ${got.firstItem.top - got.divider.bottom}px from the divider to the first item, should be 8px`);
  const inset = 12;
  for (const item of got.items) {
    if (Math.abs(item.left - inset) > 1)
      problems.push(`${label} item "${item.name}": starts ${item.left}px from the edge, should be ${inset}px`);
    if (Math.abs(item.height - 56) > 0.5) problems.push(`${label} item "${item.name}": ${item.height}px high, should be 56px`);
    const rightGap = visible - item.right;
    if (item.width > 0 && rightGap < inset - 1)
      problems.push(`${label} item "${item.name}": ends ${rightGap}px from the far edge, should be 12px or more`);
  }
  const plain = got.items.filter((i) => !i.name || i.name.length >= 0).find((i) => Math.abs(visible - inset - i.right) < 1);
  if (compact && got.items.length && !plain)
    problems.push(`${label}: no item's layer reaches 12px from the far edge, so the layer does not span the drawer`);
  if (!got.phone) {
    if (compact) problems.push(`${label}: no phone button in the drawer`);
  } else if (compact && Math.abs(got.phone.width - (visible - 2 * 16)) > 1.5) {
    problems.push(
      `${label}: the phone button is ${got.phone.width}px wide, should fill the drawer less 16px each side (${visible - 32}px)`,
    );
  }
  await page.close();
}

async function checkImageSkeletonCorners() {
  const label = 'image skeleton corners';
  const cases = [
    { path: '/about/', within: '.mo-prose .mo-image-frame' },
    { path: '/blocks/video/', within: '.mo-video .mo-image-frame' },
  ];
  const photo = '/images/uploads/2026/10/earth-from-space.webp';
  const still = `<span class="mo-video mo-is-not-prose mo-is-in-text"><a class="mo-video__link" href="#"><span class="mo-image-frame mo-video__image"><img src="${photo}" alt=""></span><span class="mo-video__title">Video</span></a></span>`;
  for (const { path, within } of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    let release;
    const held = new Promise((resolve) => (release = resolve));
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'image') return route.fallback();
      await held;
      const own = join(DIST, photo);
      if (!route.request().url().includes(photo) || existsSync(own)) return route.continue().catch(() => {});
      const file = fileURLToPath(new URL(`../../demo/public${photo}`, import.meta.url));
      await route.fulfill({ body: readFileSync(file), contentType: 'image/webp' }).catch(() => {});
    });
    const response = await page.goto(new URL(path, site).href, { waitUntil: 'domcontentloaded' }).catch(() => null);
    if (response && response.status() < 400 && within.includes('mo-video') && !(await page.locator(within).count()))
      await page.evaluate((html) => document.querySelector('.mo-prose')?.insertAdjacentHTML('afterbegin', html), still);
    if (!response || response.status() >= 400 || !(await page.locator(within).count())) {
      console.log(`${label}: ${path} skipped, the site has no such page or no image in it.`);
      release();
      await page.close();
      continue;
    }
    await page.locator(within).first().scrollIntoViewIfNeeded();
    const radii = () =>
      page.evaluate((selector) => {
        const read = (frame) => {
          const img = frame.querySelector('img');
          return {
            state: [...frame.classList].filter((c) => c.startsWith('mo-is-')).join(' '),
            frame: getComputedStyle(frame).borderTopLeftRadius,
            skeleton: getComputedStyle(frame, '::before').borderTopLeftRadius,
            img: getComputedStyle(img).borderTopLeftRadius,
          };
        };
        return [...document.querySelectorAll(selector)].map(read);
      }, within);
    const shown = await page
      .waitForSelector(`${within}.mo-is-loading`, { state: 'attached', timeout: 3000 })
      .then(() => true)
      .catch(() => false);
    if (!shown) problems.push(`${label}: ${path} has no skeleton while its image is on its way`);
    for (const got of (await radii()).filter((r) => r.state.includes('mo-is-loading')))
      if (got.frame !== got.img || got.skeleton !== got.img)
        problems.push(
          `${label}: ${path} skeleton corners are ${got.frame} (frame) and ${got.skeleton} (skeleton), the image's are ${got.img}`,
        );
    release();
    await page.waitForSelector(`${within}.mo-is-loaded`, { state: 'attached', timeout: 5000 }).catch(() => {});
    for (const got of (await radii()).filter((r) => r.state.includes('mo-is-loaded')))
      if (got.frame !== got.img)
        problems.push(`${label}: ${path} the frame clips the loaded image to ${got.frame}, the image's corners are ${got.img}`);
    await page.close();
  }
}

async function checkSvgImage() {
  const label = 'an SVG in an image';
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const outside = [];
  await page.route('https://outside.test/**', (route) => {
    outside.push(route.request().url());
    return route.abort();
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect id="r" width="120" height="80" fill="#00ff00"/><image href="https://outside.test/a.png" width="1" height="1"/><script>document.getElementById('r').setAttribute('fill', '#ff0000'); (window.parent || window).svgRan = true;</script></svg>`;
  await page.route(
    (url) => url.pathname.startsWith('/images/'),
    (route) => route.fulfill({ body: svg, contentType: 'image/svg+xml' }),
  );
  const response = await page.goto(new URL('/blocks/cards/', site).href, { waitUntil: 'load' }).catch(() => null);
  const image = page.locator('main .mo-image-frame > img').first();
  if (!response || response.status() >= 400) console.log(`Skipped: ${label} (the site has no page of cards).`);
  else if (!(await image.count())) problems.push(`${label}: the page of cards has no image`);
  else {
    await image.scrollIntoViewIfNeeded();
    const got = await image.evaluate(async (img) => {
      await img.decode().catch(() => {});
      const { width, height } = img.getBoundingClientRect();
      const canvas = new OffscreenCanvas(3, 3);
      const paint = canvas.getContext('2d');
      if (img.naturalWidth) paint.drawImage(img, 0, 0, 3, 3);
      return {
        shown: width > 0 && height > 0,
        color: [...paint.getImageData(1, 1, 1, 1).data].join(' '),
        ran: Boolean(window.svgRan),
        inline: img.parentElement.querySelectorAll('svg').length,
      };
    });
    if (!got.shown || !['0 255 0 255', '255 0 0 255'].includes(got.color)) problems.push(`${label}: it is not drawn (${got.color})`);
    if (got.ran || got.inline || got.color === '255 0 0 255') problems.push(`${label}: its script can run`);
    if (outside.length) problems.push(`${label}: it loads ${outside[0]}`);
  }
  await page.close();
}

async function checkHeaderSubmenus() {
  const label = '1280px header submenus';
  if (onlyInDemo(label, 'tabs')) return;
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.goto(`${site}/contact/`, { waitUntil: 'networkidle' });
  const top = page.locator('[data-header] .mo-tabs > li:has(.mo-menu__submenu)').first();
  const below = top.locator('.mo-menu__item-submenu').first();
  const [arrow, deeper] = [top, below].map((item) => item.locator('button[popovertarget]').first());
  const expect = async (when, count) => {
    await page.waitForTimeout(500);
    const open = await page.locator('[data-header] .mo-tabs [popover]:popover-open').count();
    if (open !== count) problems.push(`${label}: ${when}: ${open} menus are open, should be ${count}`);
  };
  const away = () => page.mouse.move(640, 780);
  const pointAtBoth = async () => {
    await top.hover();
    await expect('after pointing at a tab', 1);
    await below.hover();
    await expect('after pointing at an item with sub-pages', 2);
  };
  await pointAtBoth();
  await away();
  await expect('after pointing elsewhere', 0);
  await pointAtBoth();
  await deeper.click();
  await away();
  await expect('after pressing the button of a submenu and pointing elsewhere', 2);
  await deeper.focus();
  await page.keyboard.press('Tab');
  for (const [button, left] of [
    [deeper, 1],
    [arrow, 0],
  ]) {
    await page.keyboard.press('Escape');
    await expect('after Escape', left);
    if (!(await button.evaluate((el) => el === document.activeElement)))
      problems.push(`${label}: Escape does not put the focus back on the button of the submenu`);
  }
  await arrow.click();
  await away();
  await expect('after pressing the button of a tab', 1);
  await arrow.click();
  await expect('after pressing the button of an open menu', 0);
  await page.close();
}

async function checkSubmenusFromExpanded() {
  const label = 'submenus from expanded';
  if (onlyInDemo(label, 'tabs')) return;
  const page = await browser.newPage({ viewport: { width: 412, height: 800 } });
  await page.goto(`${site}/blocks/tabs/`, { waitUntil: 'load' });
  const tabs = page.locator('[data-submenus-off="compact medium"]').first();
  const button = tabs.locator('button[popovertarget]').first();
  for (const [width, shown] of [
    [412, false],
    [760, false],
    [1280, true],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    if (!(await tabs.locator('.mo-tabs__tab').first().isVisible())) problems.push(`${label}: at ${width}px the tabs are not shown`);
    if ((await button.isVisible()) !== shown) problems.push(`${label}: at ${width}px a submenu's button is ${shown ? 'hidden' : 'shown'}`);
  }
  await button.click();
  await page.waitForTimeout(300);
  if (!(await tabs.locator('[popover]:popover-open').count())) problems.push(`${label}: at 1280px the button does not open the submenu`);
  await page.close();
}

export function register(unit) {
  unit('checkSpacingGrid 375', () => checkSpacingGrid(375, 740));
  unit('checkSpacingGrid 1280', () => checkSpacingGrid(1280, 800));
  unit('checkImageSkeletonCorners', () => checkImageSkeletonCorners());
  unit('checkSvgImage', () => checkSvgImage());
  unit('checkCardLinks', () => checkCardLinks());
  unit('checkCardImages', () => checkCardImages());
  unit('checkHeaderScrollBehavior 390', () => checkHeaderScrollBehavior(390, 800));
  unit('checkHeaderScrollBehavior 1280', () => checkHeaderScrollBehavior(1280, 800));
  for (const [width, from] of [
    [390, 'compact'],
    [1280, 'compact'],
    [1700, 'extraLarge'],
  ])
    unit(`checkHeaderBreakpoints ${width}`, () => checkHeaderBreakpoints(width, 800, from));
  unit('checkHeaderSubmenus', () => checkHeaderSubmenus());
  unit('checkSubmenusFromExpanded', () => checkSubmenusFromExpanded());
  unit('checkTabs', () => checkTabs());
  unit('checkBlockNames', () => checkBlockNames());
  unit('checkLinkButtons', () => checkLinkButtons());
  unit('checkChipFilter', () => checkChipFilter());
  unit('checkHints', () => checkHints());
  for (const w of [375, 1280]) unit(`checkVideoPlay ${w}`, () => checkVideoPlay(w));
  unit('checkMenuDrawerWidth 390', () => checkMenuDrawerWidth(390));
  unit('checkMenuDrawerWidth 1280', () => checkMenuDrawerWidth(1280));
  unit('checkFooterTargets 320', () => checkFooterTargets(320, true));
  unit('checkFooterTargets 375', () => checkFooterTargets(375, true));
  unit('checkFooterTargets 1280', () => checkFooterTargets(1280, false));
}
