import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEditor } from '../built-site.mjs';
import { allow, nestedUnits } from '../spacing-grid.allow.mjs';
import { DIST, browser, problems, site } from './support/context.mjs';
import { animationsSettled, hintContrasts, onTestPage } from './support/shared.mjs';
import { shortfall } from './support/statement.mjs';

/** The site's spacing is on the 4 dp grid (docs/superpowers/specs/2026-11-13-site-spacing-audit.md, step 6): every margin, padding and gap of what the demo's Blocks page draws is a multiple of 4 px (also 2, 6 and 10: Material 3's nested units), except what scripts/spacing-grid.allow.mjs allows with its reason. Run at 375 and 1280, as a value that follows the width is what drifts. */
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
        // A margin the stylesheet sets to auto (a card's actions pushed to its bottom with `margin-top: auto`, a centred box) comes out as the room left over,
        // which is the box's or the window's height or width, never a spacing: the computed style map keeps the specified `auto`, so it is skipped by what the
        // stylesheet says. A margin with a real value is still measured, so an off-grid one is not hidden.
        const specified = el.computedStyleMap();
        // Margins that are auto (a centred box) come out as the room left over, which is the window's, not a spacing.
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

/** The hint lines (Type text, or tap Insert …; Write text here…) read on every section colour, light and dark (4.5:1), and start where the text starts. */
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

/** The footer links have a target at least 48 px high (task 13, batch 2, test 9; M3: "For most platforms, consider making touch targets at least 48 x 48dp"). The old 36 px exception (FL1) is gone. */
const FOOTER_LINK_HEIGHT = 48;

/** The editor's footer links (Support, System status, the legal links, Licenses) are at least 48 px high at 320, 375 (touch) and 1280 px, as wide as their label plus 24 px of their own padding, never overlapping, with no sideways scroll; the lines of a wrapped row are 8px apart or more; the row has no vertical dividers (owner, 27 Nov 2026). */
async function checkFooterTargets(width, touch) {
  const page = await browser.newPage({ viewport: { width, height: touch ? 800 : 900 }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${width}px footer links: ${e.message}`));
  await openEditor(page, site);
  await page.waitForSelector('footer nav a');
  const got = await page.evaluate(() => {
    const box = (el) => el.getBoundingClientRect().toJSON();
    const links = [...document.querySelectorAll('footer nav a')].map((a) => {
      const range = document.createRange();
      // The label's own text only (the status badge has a visually hidden text of its own).
      const text = [...a.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      range.selectNodeContents(text);
      return { name: a.textContent.trim(), ...box(a), labelWidth: range.getBoundingClientRect().width };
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

/** The site's modal menu drawer on the demo's home page. Owner, 22 Nov 2026: on a compact window (under 600 dp) it hugs its content but is at least 320 dp wide, at most the screen less 56 dp (Navigation rail, Specs, Expanded layout: modal, "container width minimum 220dp", "maximum 360dp"; 320 is inside the range, so no deviation); from 600 dp the least is 220 dp. The items stand 12 dp in from each edge, 56 dp high, as wide as the drawer less those insets (the layer of the current one reaches across), and the phone button is as wide as the items less the drawer's 16 dp of padding to each side. Before: the least width was 220 dp at every size, so the drawer was 251 px wide at 390 px (the old source: the min-width default in theme/styles/tokens/ui/comp/navigation.css). */
async function checkMenuDrawerWidth(width) {
  const label = `${width}px menu drawer`;
  const page = await browser.newPage({ viewport: { width, height: 844 }, hasTouch: width < 600, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.goto(new URL('/', site).href, { waitUntil: 'networkidle' });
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
    return {
      left: box.left,
      right: box.right,
      width: box.width,
      inner,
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
  // The visible width: the drawer's strip off the screen at its edge (the bleed) is not counted.
  const visible = got.right - Math.max(0, got.left);
  if (visible < least - 1 || visible > most + 1)
    problems.push(
      `${label}: ${visible}px wide, should be ${least}px to ${most}px (it hugs its content, at least 320 dp on a compact window)`,
    );
  // The close button is at the end of the head, after the name, as in the editor's drawer (owner, 22 Nov 2026).
  if (!got.close || !got.title) problems.push(`${label}: no close button or name in the drawer's head`);
  else if (got.close.left < got.title.left)
    problems.push(`${label}: the close button is before the name, should be at the end of the head`);
  // The head is 64 dp high with a full-width divider (100%, edge to edge) right under it and 8 dp to the first item (owner, 22 Nov 2026; Divider, Specs).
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
    // A plain item fills the drawer less its insets; the row with a toggle is narrower by the toggle.
    const rightGap = visible - item.right;
    if (item.width > 0 && rightGap < inset - 1)
      problems.push(`${label} item "${item.name}": ends ${rightGap}px from the far edge, should be 12px or more`);
  }
  const plain = got.items.filter((i) => !i.name || i.name.length >= 0).find((i) => Math.abs(visible - inset - i.right) < 1);
  // A site whose menu has no items (the starter's) has an empty drawer: there is no layer to measure.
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

/** Every content image of the site has its blurred preview as its background (owner, 28 Nov 2026), drawn from the HTML: with JavaScript off, each image of the pages below that is not a logo, an icon, an avatar, a list's thumbnail or a fetched video still has a `data:` image as its background, and none loads a file from another address (the CSP's `img-src` stays as it is). */
async function checkImagePreviews() {
  const label = 'content image previews';
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, locale: 'en-US' });
  const page = await context.newPage();
  const paths = [
    '/',
    '/blocks/cards/',
    '/blocks/image-grid/',
    '/blocks/blog-posts/',
    '/blocks/carousel/',
    '/blog/',
    '/edit-your-website-from-your-phone/',
  ];
  let seen = 0;
  for (const path of paths) {
    const response = await page.goto(new URL(path, site).href).catch(() => null);
    if (!response || response.status() >= 400) continue; // a site without the demo's pages
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('img')]
        .filter((img) => !/\.svg(\?|$)/.test(img.getAttribute('src') ?? ''))
        .filter((img) => !img.closest('header, footer, nav'))
        .filter(
          (img) =>
            !img.closest(
              '.mo-avatar, .mo-chip__image, .mo-block-testimonials__testimonial-picture, .mo-block-video__facade-image, [class*="mo-list__item"]',
            ),
        )
        .map((img) => ({ src: img.getAttribute('src'), background: getComputedStyle(img).backgroundImage })),
    );
    seen += 1;
    for (const m of missing.filter((m) => !/^url\("?data:image\//.test(m.background)))
      problems.push(`${label}: ${path} ${m.src} has no blurred preview (background: ${m.background.slice(0, 40)})`);
  }
  if (!seen) console.log(`${label}: skipped, the site has none of the demo's pages.`);
  await context.close();
}

/** The skeleton of an image in the text, and of the still of a video, has the corners of the image itself (read from the image, never a value of the check), while it is on its way and after it has loaded (loading-states spec, FAIL 4 of QA rounds 3 and 4). */
async function checkImageSkeletonCorners() {
  const label = 'image skeleton corners';
  const cases = [
    { path: '/about/', within: '.mo-prose .mo-image-frame' },
    { path: '/blocks/video/', within: '.mo-block-video__facade-still .mo-image-frame' },
  ];
  // The still of a video comes from a thumbnail made at the build (a site's own host, not this one): where the page has none, the markup of View.tsx is added.
  const photo = '/images/uploads/2026/10/earth-from-space.webp';
  const still = `<a class="mo-block-video__facade mo-block-video__facade-still" href="#"><span class="mo-image-frame mo-block-video__facade-image"><img src="${photo}" alt=""></span><span class="mo-block-video__facade-title">Video</span></a>`;
  for (const { path, within } of cases) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, colorScheme: 'light', locale: 'en-US' });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    let release;
    const held = new Promise((resolve) => (release = resolve));
    // Every image is held back until it is let go: the skeleton shows for each one in view.
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'image') return route.fallback();
      await held;
      const own = join(DIST, photo);
      if (!route.request().url().includes(photo) || existsSync(own)) return route.continue().catch(() => {});
      const file = fileURLToPath(new URL(`../../demo/public${photo}`, import.meta.url));
      await route.fulfill({ body: readFileSync(file), contentType: 'image/webp' }).catch(() => {});
    });
    const response = await page.goto(new URL(path, site).href, { waitUntil: 'domcontentloaded' }).catch(() => null);
    if (response && response.status() < 400 && within.includes('facade-still') && !(await page.locator(within).count()))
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

/** Block pages do not move while they load (docs/superpowers/plans/2026-12-02-0-19-9.md, batch 13 item 11; docs/superpowers/specs/2026-12-08-loading-states-design.md, spec test 1's slow load: the CDP's 400 kbit/s and 400 ms, no cache).
 * On /blocks/image-grid/ and /blocks/testimonials/ the layout shifts add up to 0, and on all three pages (/blocks/carousel/ too) the parts a script shows later (the Image grid's filter row, the Testimonials' filter row, a carousel's page indicator)
 * and the header's nav stand where they end up from the first frame (1 px): the ones in the first screen, as what is under it is drawn when the rest of the styles come. A part that waits for its
 * script (the filter, the indicator) keeps its box while it waits, so it is read from the first frame it has one; the others from the first frame they are drawn.
 * No layout shift has the header's nav or call to action, the extended FAB or the action bar as its source, on all three pages (Architect, 9 Dec 2026): they are held back in CSS until their markup is read.
 * The fonts are not served here: the swap to a font that arrives late moves their text (batch 13 item 13's), and the test asks only what the holds are for. The carousel's own shift (its Multi-browse
 * and Hero rows are shaped by a script that comes late) is not asked either: it is batch 13 item 14's; both are printed. */
async function checkBlockPagesStayStill(width) {
  const label = `${width}px block pages stay still`;
  const parts = [
    { selector: 'nav.mo-header__nav', reserved: false, grows: false },
    { selector: '.mo-block-imagegrid__filter', reserved: true, grows: false },
    { selector: '.mo-block-testimonials__filters', reserved: true, grows: false },
    { selector: '.mo-carousel__indicator', reserved: true, grows: false },
  ];
  const paths = ['/blocks/image-grid/', '/blocks/testimonials/', '/blocks/carousel/'];
  await Promise.all(
    paths.map(async (path) => {
      const context = await browser.newContext({
        viewport: { width, height: 844 },
        hasTouch: width < 600,
        colorScheme: 'light',
        locale: 'en-US',
      });
      const page = await context.newPage();
      page.on('pageerror', (e) => problems.push(`${label}: ${path} ${e.message}`));
      await page.addInitScript((parts) => {
        const seen = (window.__still = { shifts: 0, first: new Map() });
        seen.held = [];
        const held = '.mo-header__nav, .mo-header__cta, [data-fab], .mo-action-bar';
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.hadRecentInput) continue;
            seen.shifts += entry.value;
            for (const source of entry.sources)
              if (source.node?.nodeType === 1 && source.node.closest(held))
                seen.held.push(`${source.node.className || source.node.nodeName} at ${Math.round(entry.startTime)} ms`);
          }
        }).observe({ type: 'layout-shift', buffered: true });
        const read = () => {
          for (const { selector, reserved, grows } of parts)
            document.querySelectorAll(selector).forEach((el, i) => {
              const key = `${selector}#${i}`;
              if (seen.first.has(key)) return;
              const rect = el.getBoundingClientRect();
              if (!rect.width || !rect.height || (!reserved && getComputedStyle(el).visibility !== 'visible')) return;
              seen.first.set(key, { rect: [rect.x, rect.y, rect.width, rect.height], grows, inFirstScreen: rect.top < innerHeight });
            });
          requestAnimationFrame(read);
        };
        requestAnimationFrame(read);
      }, parts);
      await page.route('**/*.woff2', (route) => route.abort());
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 400,
        downloadThroughput: 50000,
        uploadThroughput: 50000,
      });
      const response = await page.goto(new URL(path, site).href, { waitUntil: 'load', timeout: 240000 }).catch(() => null);
      if (!response || response.status() >= 400) {
        console.log(`${label}: ${path} skipped, the site has no such page.`);
        await context.close();
        return;
      }
      // The page is loaded; the fonts and the frames after it are given a moment.
      await animationsSettled(page);
      await page.waitForTimeout(500);
      const found = await page.evaluate(() => {
        const { shifts, first, held } = window.__still;
        const moved = [];
        for (const [key, { rect, grows, inFirstScreen }] of first) {
          if (!inFirstScreen) continue;
          const [selector, index] = key.split('#');
          const box = document.querySelectorAll(selector)[Number(index)].getBoundingClientRect();
          const now = [box.x, box.y, box.width, box.height];
          if (rect.some((value, k) => !(grows && k === 3) && Math.abs(value - now[k]) > 1))
            moved.push(
              `${key} from ${rect.map((v) => Math.round(v * 10) / 10).join(', ')} to ${now.map((v) => Math.round(v * 10) / 10).join(', ')}`,
            );
        }
        return { shifts, moved, held, parts: first.size };
      });
      console.log(`${label}: ${path} CLS ${found.shifts.toFixed(4)}, ${found.parts} parts read`);
      if (!found.parts && !path.includes('carousel')) problems.push(`${label}: ${path} no part was read, so nothing was checked`);
      // The carousel's own shift (its rows are shaped by a script that comes late: batch 13 item 14) is printed, not asked here.
      for (const part of [...new Set(found.held)].slice(0, 8))
        problems.push(
          `${label}: ${path} ${part} is the source of a layout shift: the header's nav and call to action, the FAB and the action bar must not move while the page loads`,
        );
      if (found.shifts.toFixed(4) !== '0.0000' && !path.includes('carousel'))
        problems.push(`${label}: ${path} the layout shifted by ${found.shifts.toFixed(4)} while it loaded, it must not shift`);
      for (const part of found.moved.slice(0, 8))
        problems.push(`${label}: ${path} ${part}: a part in the first screen is not in its final place from the first frame`);
      await context.close();
    }),
  );
}

export function register(unit) {
  unit('checkSpacingGrid 375', () => checkSpacingGrid(375, 740));
  unit('checkSpacingGrid 1280', () => checkSpacingGrid(1280, 800));
  unit('checkImagePreviews', () => checkImagePreviews());
  unit('checkImageSkeletonCorners', () => checkImageSkeletonCorners());
  unit('checkHints', () => checkHints());
  unit('checkMenuDrawerWidth 390', () => checkMenuDrawerWidth(390));
  unit('checkMenuDrawerWidth 1280', () => checkMenuDrawerWidth(1280));
  unit('checkFooterTargets 320', () => checkFooterTargets(320, true));
  unit('checkFooterTargets 375', () => checkFooterTargets(375, true));
  unit('checkFooterTargets 1280', () => checkFooterTargets(1280, false));
  unit('checkBlockPagesStayStill 390', () => checkBlockPagesStayStill(390));
  unit('checkBlockPagesStayStill 1280', () => checkBlockPagesStayStill(1280));
}
