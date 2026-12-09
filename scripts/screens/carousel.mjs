import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { EAGER_IMAGES, sizesOf } from '../../theme/blocks/carousel/sizes.mjs';
import { openEditor } from '../built-site.mjs';
import { ROOT, blocksOf, browser, has, problems, shots, site } from './support/context.mjs';
import { chooseKind, onTestPage, pressInsert } from './support/shared.mjs';
import { isMaterialTheme } from '../theme-statement.mjs';
import { pageLanguage } from './support/page-language.mjs';

/** Scrolling a carousel never forces a layout (the flicker on a fast swipe): while the row scrolls, the layout script reads no offsetLeft, offsetWidth, scrollWidth or getBoundingClientRect, and a frame that moves nothing writes no style. Where the browser has scroll-driven animations (ScrollTimeline) the items' growing and shrinking is tied to the scroll by the browser (data-carousel-driven="scroll"), so the script writes no style at all while the row scrolls (the owner's phone: the item did not grow smoothly while a swipe ran the script on every frame; before, 1000 to 3800 style writes and 400 to 750 ms of style work in four swipes at 4x CPU). Every carousel on the Blocks page, 375 px, touch. */
async function checkCarouselScrollCost() {
  const label = '375px carousel scroll cost';
  const page = await browser.newPage({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('[data-carousel-items]').count();
  for (let k = 0; k < n; k++) {
    const r = await page.evaluate(async (idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const reads = [];
      const spy = (proto, name) => {
        const d = Object.getOwnPropertyDescriptor(proto, name);
        Object.defineProperty(proto, name, {
          configurable: true,
          get() {
            reads.push(name);
            return d.get.call(this);
          },
        });
        return () => Object.defineProperty(proto, name, d);
      };
      const undo = [
        spy(HTMLElement.prototype, 'offsetLeft'),
        spy(HTMLElement.prototype, 'offsetWidth'),
        spy(Element.prototype, 'scrollWidth'),
      ];
      const gbr = Element.prototype.getBoundingClientRect;
      Element.prototype.getBoundingClientRect = function () {
        reads.push('getBoundingClientRect');
        return gbr.call(this);
      };
      const max = row.scrollWidth - row.clientWidth;
      const carousel = row.closest('[data-carousel]');
      const scripted = ['multi-browse', 'hero'].includes(carousel.dataset.carouselLayout);
      let writes = 0;
      const watch = new MutationObserver((l) => (writes += l.length));
      watch.observe(carousel, { attributes: true, attributeFilter: ['style'], subtree: true });
      // One warm-up scroll first: a row is measured once when it is first shown or resized, which is not what is checked.
      row.style.scrollSnapType = 'none';
      row.scrollLeft = max * 0.1;
      await new Promise((res) => setTimeout(res, 300));
      watch.takeRecords();
      writes = 0;
      reads.length = 0;
      for (const f of [0.25, 0.6, 0.9, 0.3]) {
        row.style.scrollSnapType = 'none';
        row.scrollLeft = max * f;
        await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      }
      writes += watch.takeRecords().length;
      watch.disconnect();
      undo.forEach((u) => u());
      Element.prototype.getBoundingClientRect = gbr;
      row.style.scrollSnapType = '';
      return {
        max,
        reads: [...new Set(reads)],
        writes,
        scripted,
        driven: carousel.dataset.carouselDriven === 'scroll',
        supported: typeof ScrollTimeline === 'function',
      };
    }, k);
    if (r.max > 0 && r.reads.length)
      problems.push(`${label}: carousel ${k} reads ${r.reads.join(', ')} while it scrolls, which forces a layout each frame`);
    if (r.max > 0 && r.scripted && r.supported && !r.driven)
      problems.push(
        `${label}: carousel ${k} is not tied to the scroll by the browser (no data-carousel-driven="scroll"), so its items follow the finger a frame late`,
      );
    if (r.max > 0 && r.scripted && r.supported && r.writes)
      problems.push(
        `${label}: carousel ${k} writes style ${r.writes} times while it scrolls (limit 0): the script runs on every scroll frame and each write costs a style recalculation, a layout of the text and a paint`,
      );
  }
  await page.close();
}

/** A carousel's images are delivered for what each layout draws (owner, 28 Nov 2026: "The carousel page takes too long to load"): on the demo's Carousel page (/blocks/carousel/) the images of the first screen are loaded at once (the first of the first carousel eager with fetchpriority high, the page's largest image, the next ones eager) and every other image waits (lazy); each image has a blurred preview as its background (a `data:` image) so it shows its colours before the file arrives; each image has its width and height (nothing shifts) and the `sizes` of its layout (sizes.mjs: smaller files for multi-browse and uncontained, the base value for the rest); (the still of a video item is the Video component's own, `mo-block-video__facade-image`, and not measured here); and a loaded file is never more than 3 times as wide as the image is drawn (device pixels), the step of the image ladder. A site without that page (the starter) has none to measure. */
async function checkCarouselImages(width, height, scale) {
  const label = `${width}px carousel images`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-carousel.md')))
    return void console.log(`${label}: skipped, the site has no Carousel page, which the demo has.`);
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: scale,
    hasTouch: phone,
    isMobile: phone,
    locale: 'en-US',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const response = await page.goto(new URL('/blocks/carousel/', site).href).catch(() => null);
  if (!response || response.status() >= 400) {
    problems.push(`${label}: /blocks/carousel/ did not open`);
    return page.close();
  }
  const carousels = await page.evaluate(() =>
    [...document.querySelectorAll('[data-carousel]')].map((c) => ({
      layout: c.dataset.carouselLayout
        ? c.dataset.carouselAlignment
          ? `${c.dataset.carouselLayout}-center`
          : c.dataset.carouselLayout
        : 'uncontained',
      images: [...c.querySelectorAll('img:not(.mo-block-video__facade-image img)')].map((img) => ({
        loading: img.getAttribute('loading'),
        priority: img.getAttribute('fetchpriority'),
        sizes: img.getAttribute('sizes'),
        background: getComputedStyle(img).backgroundImage,
        width: img.getAttribute('width'),
        height: img.getAttribute('height'),
        drawn: img.getBoundingClientRect().width,
        natural: img.complete ? img.naturalWidth : 0,
        src: img.currentSrc.split('/').pop(),
      })),
    })),
  );
  if (carousels.length < 5) problems.push(`${label}: only ${carousels.length} carousels were found on the Carousel page`);
  carousels.forEach((c, k) => {
    c.images.forEach((img, i) => {
      const rank = k === 0 ? i : -1;
      const where = `carousel ${k} (${c.layout}), image ${i}`;
      if (rank === 0 && (img.loading !== 'eager' || img.priority !== 'high'))
        problems.push(
          `${label}: ${where} is the page's first image and is not loading="eager" with fetchpriority="high" (${img.loading}, ${img.priority})`,
        );
      if (rank > 0 && rank < EAGER_IMAGES && (img.loading !== 'eager' || img.priority))
        problems.push(`${label}: ${where} is in the first screen and is not loading="eager" (${img.loading}, ${img.priority})`);
      if ((rank < 0 || rank >= EAGER_IMAGES) && (img.loading !== 'lazy' || img.priority))
        problems.push(
          `${label}: ${where} is not lazy (${img.loading}${img.priority ? `, fetchpriority ${img.priority}` : ''}): only the first screen's images are loaded at once`,
        );
      if (!img.background.startsWith('url("data:image/'))
        problems.push(`${label}: ${where} has no blurred preview as its background (${img.background.slice(0, 40)})`);
      // Only multi-browse (and the uncontained layout, whose cards may be cut) has `sizes` of its own; every other layout keeps the base value, so nothing larger is fetched.
      if (c.layout !== 'uncontained' && img.sizes !== sizesOf(c.layout))
        problems.push(`${label}: ${where} has sizes "${img.sizes}", not ${sizesOf(c.layout)}`);
      if (!img.width || !img.height) problems.push(`${label}: ${where} has no width and height, so the page shifts when it loads`);
      if (img.natural && img.drawn > 1 && img.natural > 3 * img.drawn * scale)
        problems.push(
          `${label}: ${where} loaded ${img.src}, ${img.natural} px wide, for an image drawn ${Math.round(img.drawn)} px wide at ${scale}x (more than 3 times what is shown)`,
        );
    });
  });
  const eager = carousels.flatMap((c) => c.images).filter((img) => img.loading === 'eager').length;
  if (eager !== EAGER_IMAGES) problems.push(`${label}: ${eager} images are eager on the Carousel page, expected ${EAGER_IMAGES}`);
  await page.close();
}

/** A carousel draws from the HTML, without its script (owner, 28 Nov 2026: a carousel with a header drew nothing until the script ran): with JavaScript off, every carousel of the Carousel page has its items drawn with a size and its first image inside the row. */
async function checkCarouselNoScript(width, height) {
  const label = `${width}px carousel without script`;
  if (!existsSync(join(ROOT, 'src/content/pages/blocks-carousel.md')))
    return void console.log(`${label}: skipped, the site has no Carousel page, which the demo has.`);
  const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: false, locale: 'en-US' });
  const page = await context.newPage();
  const response = await page.goto(new URL('/blocks/carousel/', site).href).catch(() => null);
  if (!response || response.status() >= 400) problems.push(`${label}: /blocks/carousel/ did not open`);
  else {
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('[data-carousel-block]')].map((block) => {
        const item = block.querySelector('.mo-carousel__item');
        const box = item?.getBoundingClientRect();
        const row = block.querySelector('[data-carousel-items]')?.getBoundingClientRect();
        return {
          header: block.classList.contains('mo-has-header'),
          width: box?.width ?? 0,
          height: box?.height ?? 0,
          rowHeight: row?.height ?? 0,
        };
      }),
    );
    if (rows.length < 5) problems.push(`${label}: only ${rows.length} carousels were found`);
    rows.forEach((r, k) => {
      if (r.width < 50 || r.height < 50 || r.rowHeight < 50)
        problems.push(
          `${label}: carousel ${k}${r.header ? ' (with a header)' : ''} draws no item (item ${Math.round(r.width)}x${Math.round(r.height)}, row ${Math.round(r.rowHeight)} high)`,
        );
    });
  }
  await context.close();
}

/** The gap between two cards of a carousel stays the carousel's gap on the whole way, not only at rest (the owner's phone, 27 Nov 2026: "the distance between cards ... differs": a card that entered or left at the row's edge trailed 16 px from its neighbour, twice the gap, because the item outside the row stood where the padding ends). Every multi-browse and hero carousel on the Blocks page, the row scrolled in steps from its start to its end: the visible edges of two cards next to each other (their masks less the clipped part) are one gap apart. */
async function checkCarouselGap(width, height, rtl = false) {
  const label = `${width}px carousel gap${rtl ? ' (right to left)' : ''}`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('[data-carousel-items]').count();
  for (let k = 0; k < n; k++) {
    const r = await page.evaluate(async (idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const carousel = row.closest('[data-carousel]');
      if (!['multi-browse', 'hero'].includes(carousel.dataset.carouselLayout)) return null;
      const max = row.scrollWidth - row.clientWidth;
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const stripVar = getComputedStyle(carousel).getPropertyValue('--mo-comp-carousel-rest-strip').trim();
      // The item outside the leading end stands SUBPIXEL_TOLERANCE_PX (2 px, theme/ui/carouselLayout.ts) further out than the strip, so its gap may grow that much more.
      const strip =
        parseFloat(stripVar) * (stripVar.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1) + 2;
      const masks = [...carousel.querySelectorAll('[data-carousel-mask]')];
      if (max <= 0 || masks.length < 2) return null;
      row.style.scrollSnapType = 'none';
      row.style.scrollBehavior = 'auto';
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const rtl = getComputedStyle(row).direction === 'rtl';
      let worst = { diff: 0 };
      for (let s = 0; s <= max + 5; s += 5) {
        row.scrollLeft = (rtl ? -1 : 1) * Math.min(s, max);
        await frame();
        const window_ = row.getBoundingClientRect();
        const w = window_.right - window_.left;
        // Each mask's painted box (less its clip-path inset) in the row's reading direction: `start` and `end` measured from the row's leading edge (the left, or the right in right to left).
        const edges = masks.map((m) => {
          const b = m.getBoundingClientRect();
          const inset = Number(/inset\(\S+ (-?[\d.]+)px/.exec(getComputedStyle(m).clipPath)?.[1] ?? 0);
          const [l, r] = [b.left + inset, b.right - inset];
          return rtl ? { start: window_.right - r, end: window_.right - l } : { start: l - window_.left, end: r - window_.left };
        });
        const shown = (e) => e.end - e.start > 1 && e.end > 0 && e.start < w;
        for (let i = 1; i < edges.length; i++) {
          const [a, b] = [edges[i - 1], edges[i]];
          if (!shown(a) || !shown(b)) continue;
          // An item leaving or entering at an end stands further from its neighbour, up to the strip (16 dp, plus the 2 px tolerance) less the gap more: its gap grows from 8 to 16 dp as it slides out
          // (the plan of 2 Dec 2026), at the leading end (the earlier item in the leading strip) and at the trailing end (the later item in the trailing strip; owner, 3 Dec 2026: "The resting state
          // should have 16px right margin"). Between the strips every gap is the carousel's gap.
          const got = b.start - a.end;
          const leaving = a.start < strip - 0.5 || a.end <= strip + 0.5;
          const entering = b.end > w - strip + 0.5 || b.start >= w - strip - 0.5;
          const diff = (leaving || entering) && got >= gap - 0.75 && got <= strip + 0.75 ? 0 : Math.abs(got - gap);
          if (diff > worst.diff) worst = { diff, at: Math.round(Math.abs(row.scrollLeft)), pair: i, gap: got };
        }
      }
      row.style.scrollSnapType = '';
      row.style.scrollBehavior = '';
      return { gap, worst, layout: carousel.dataset.carouselLayout };
    }, k);
    // `Show all` stands at the right under the row, its label on the content's edge (M3's picture of the carousel's accessibility), not centred.
    const all = await page.evaluate((idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const box = row.closest('[data-carousel-block]')?.querySelector('.mo-block-carousel__show-all');
      const button = box?.querySelector('button');
      if (!box || !button || getComputedStyle(box).display === 'none') return null;
      const text = document.createRange();
      text.selectNodeContents(button);
      // The content's end edge: the right, or the left in right to left.
      const end = getComputedStyle(box).direction === 'rtl' ? 'left' : 'right';
      return { label: text.getBoundingClientRect()[end], edge: box.getBoundingClientRect()[end], end };
    }, k);
    if (all && Math.abs(all.label - all.edge) > 1)
      problems.push(
        `${label}: carousel ${k}'s Show all label ends at ${Math.round(all.label)} px, not on the content's ${all.end} edge at ${Math.round(all.edge)} px`,
      );
    if (r && r.worst.diff > 0.75)
      problems.push(
        `${label}: carousel ${k} (${r.layout}) has ${r.worst.gap.toFixed(1)} px between cards ${r.worst.pair - 1} and ${r.worst.pair} with the row at ${r.worst.at}, not its gap of ${r.gap} px`,
      );
  }
  await page.close();
}

/** Every item of a multi-browse or hero carousel but the last two can be the large one where it rests, and the last at the end of the scroll (M3: "items automatically change size and snap into place to maintain the same layout"; the owner, 28 Nov 2026: the last items were never large): the row is scrolled to the place where each item rests, and that item is then the widest one in view, as wide as the large item at the start. */
async function checkCarouselEveryItemLarge(width, height) {
  const label = `${width}px carousel every item large`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('[data-carousel-items]').count();
  let checked = 0;
  for (let k = 0; k < n; k++) {
    const r = await page.evaluate(async (idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const carousel = row.closest('[data-carousel]');
      const layout = carousel.dataset.carouselLayout;
      // A hero aligned to the centre starts with its small item before the large one (M3: "two small carousel items, with a large item centered"): item 0 is small there by design.
      if (!['multi-browse', 'hero'].includes(layout) || carousel.dataset.carouselAlignment === 'center') return null;
      const items = [...row.querySelectorAll('[data-carousel-item]')];
      const masks = items.map((li) => li.querySelector('[data-carousel-mask]'));
      if (items.length < 2 || row.scrollWidth <= row.clientWidth) return null;
      row.scrollIntoView({ block: 'center' });
      row.style.scrollSnapType = 'none';
      row.style.scrollBehavior = 'auto';
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const lead =
        (parseFloat(getComputedStyle(row).scrollPaddingInlineStart) || 0) - (parseFloat(getComputedStyle(row).paddingInlineStart) || 0);
      const widths = () => {
        const w = row.getBoundingClientRect();
        return masks.map((m) => {
          const b = m.getBoundingClientRect();
          const inset = Number(/inset\(\S+ (-?[\d.]+)px/.exec(getComputedStyle(m).clipPath)?.[1] ?? 0);
          return Math.max(0, Math.min(b.right - inset, w.right) - Math.max(b.left + inset, w.left));
        });
      };
      row.scrollLeft = 0;
      await frame();
      const largest = Math.max(...widths());
      const max = row.scrollWidth - row.clientWidth;
      const out = [];
      // The items in view at the end of the scroll (a large one last and the arrangement's others before it): what rests inside that arrangement is not at its own place.
      row.scrollLeft = max;
      await frame();
      const endShown = widths().filter((w) => w >= 20).length;
      for (let i = 0; i < items.length; i++) {
        // The end is its own arrangement (small, medium, large; the owner, 28 Nov 2026): the last item is large at the end of the scroll, the ones before it in that arrangement are not where they would rest.
        const last = i === items.length - 1;
        if (i > items.length - endShown && !last) continue;
        const to = last ? max : items[i].offsetLeft - items[0].offsetLeft - lead;
        row.scrollLeft = Math.min(Math.max(0, to), max);
        await frame();
        const w = widths();
        out.push({ i, reached: Math.abs(row.scrollLeft - to) <= 1 || to < 0, own: Math.round(w[i]), widest: Math.round(Math.max(...w)) });
      }
      row.style.scrollSnapType = '';
      row.style.scrollBehavior = '';
      return { layout, largest: Math.round(largest), out };
    }, k);
    if (!r) continue;
    checked++;
    for (const o of r.out) {
      if (!o.reached) problems.push(`${label}: carousel ${k} (${r.layout}) cannot be scrolled to where item ${o.i} rests`);
      else if (o.own < o.widest - 1 || o.own < r.largest - 1)
        problems.push(
          `${label}: carousel ${k} (${r.layout}) shows item ${o.i} ${o.own} px wide where it rests, the widest in view is ${o.widest} px and a large item ${r.largest} px`,
        );
    }
  }
  if (checked < 2) problems.push(`${label}: only ${checked} multi-browse or hero carousels were checked`);
  await page.close();
}

/** A full-screen carousel is as high as the screen below the sticky header, with no padding above or below, one item as wide as the row and 16 px between items; the page never scrolls sideways
 * (320, 390, 768, 1280 px). From 840 px (and in landscape) it is drawn as a hero, so only the sideways scroll is checked there. */
async function checkCarouselFullScreen(width, height) {
  const label = `${width}px carousel full-screen`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    const header = document.querySelector('.mo-header');
    const rows = [...document.querySelectorAll('.mo-carousel.mo-is-full-screen .mo-carousel__items')].map((row) => {
      const cs = getComputedStyle(row);
      const item = row.querySelector('.mo-carousel__item');
      return {
        height: Math.round(row.getBoundingClientRect().height),
        padTop: cs.paddingTop,
        padBottom: cs.paddingBottom,
        gap: cs.columnGap,
        rowWidth: Math.round(row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)),
        itemWidth: Math.round(item.getBoundingClientRect().width),
        radius: getComputedStyle(item.querySelector('.mo-block-carousel__item') ?? item).borderTopLeftRadius,
      };
    });
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      header: header ? Math.round(header.getBoundingClientRect().height) : 0,
      rows,
      inner: window.innerHeight,
    };
  });
  if (r.scrollWidth > r.clientWidth) problems.push(`${label}: the page scrolls sideways (${r.scrollWidth} px of ${r.clientWidth} px)`);
  if (width < 840) {
    if (!r.rows.length) problems.push(`${label}: no full-screen carousel on the page`);
    for (const row of r.rows) {
      const want = r.inner - r.header;
      if (Math.abs(row.height - want) > 1)
        problems.push(`${label}: a full-screen row is ${row.height} px high, the screen minus the header is ${want} px`);
      if (row.padTop !== '0px' || row.padBottom !== '0px')
        problems.push(`${label}: a full-screen row has padding above or below (${row.padTop}, ${row.padBottom})`);
      if (row.gap !== '16px') problems.push(`${label}: a full-screen row has ${row.gap} between items, not 16px`);
      if (Math.abs(row.itemWidth - row.rowWidth) > 1)
        problems.push(`${label}: a full-screen item is ${row.itemWidth} px of the row's ${row.rowWidth} px`);
      if (phone && isMaterialTheme() && row.radius !== '0px')
        problems.push(`${label}: a full-screen item has corners (${row.radius}) on a phone`);
    }
  }
  await page.close();
}

/** A full-screen carousel snaps (M3, Carousel, Guidelines: "Full-screen layouts must use snap-scrolling"; items snap to the edges of the carousel container): on a phone each item is as wide as the
 * screen with its left edge at 0 (360, 390, 412 px), and a swipe by touch (390 px) leaves every item with its left edge at 0, never between two. */
async function checkCarouselFullScreenSwipe(width, height, swipe) {
  const label = `${width}px carousel full-screen swipe`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const rowSel = '.mo-carousel.mo-is-full-screen .mo-carousel__items';
  if (!(await page.locator(rowSel).count())) {
    problems.push(`${label}: no full-screen carousel on the page`);
    return page.close();
  }
  await page.locator(rowSel).first().scrollIntoViewIfNeeded();
  const read = () =>
    page.evaluate((sel) => {
      const row = document.querySelector(sel);
      const cs = getComputedStyle(row);
      const box = row.getBoundingClientRect();
      const items = [...row.querySelectorAll(':scope > .mo-carousel__item')].map((i) => i.getBoundingClientRect());
      return {
        snap: cs.scrollSnapType,
        stop: getComputedStyle(row.querySelector('.mo-carousel__item')).scrollSnapStop,
        vw: window.innerWidth,
        rowLeft: Math.round(box.left),
        rowWidth: Math.round(box.width),
        lefts: items.map((i) => Math.round(i.left)),
        widths: items.map((i) => Math.round(i.width)),
        at: row.scrollLeft,
      };
    }, rowSel);
  const first = await read();
  if (!/x\s+mandatory/.test(first.snap)) problems.push(`${label}: scroll-snap-type is "${first.snap}", not x mandatory`);
  if (first.stop !== 'always') problems.push(`${label}: scroll-snap-stop is "${first.stop}", not always`);
  if (first.rowLeft !== 0 || first.rowWidth !== first.vw)
    problems.push(`${label}: the row is ${first.rowWidth} px from ${first.rowLeft}, the screen is ${first.vw} px`);
  if (first.lefts[0] !== 0) problems.push(`${label}: the first item starts at ${first.lefts[0]} px, not 0`);
  if (first.widths[0] !== first.vw) problems.push(`${label}: the first item is ${first.widths[0]} px wide, the screen is ${first.vw} px`);
  if (swipe) {
    const cdp = await page.context().newCDPSession(page);
    const row = page.locator(rowSel).first();
    const box = await row.boundingBox();
    const y = Math.round(Math.min(box.y + box.height / 2, height - 200));
    const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    // A finger drags sideways in small steps and lifts: `from` to `to`.
    const drag = async (from, to) => {
      await touch('touchStart', from);
      const n = 10;
      for (let i = 1; i <= n; i++) {
        await touch('touchMove', Math.round(from + ((to - from) * i) / n));
        await page.waitForTimeout(16);
      }
      await touch('touchEnd', to);
    };
    const steps = Math.min(3, first.lefts.length - 1);
    for (let k = 1; k <= steps; k++) {
      // A short swipe from the right to the left (a little over half an item) stops on the next item, not between two.
      await drag(Math.round(width * 0.85), Math.round(width * 0.25));
      await page.waitForTimeout(800);
      const r = await read();
      const at = r.lefts.findIndex((l) => l === 0);
      if (at !== k)
        problems.push(`${label}: after swipe ${k} the item at left 0 is ${at < 0 ? 'none' : at + 1} (lefts ${r.lefts.join(', ')})`);
    }
    // And back: one swipe the other way returns to the item before.
    await drag(Math.round(width * 0.25), Math.round(width * 0.85));
    await page.waitForTimeout(800);
    const back = await read();
    if (back.lefts.findIndex((l) => l === 0) !== steps - 1)
      problems.push(`${label}: after swiping back the item at left 0 is not ${steps} (lefts ${back.lefts.join(', ')})`);
    await cdp.detach();
  }
  await page.close();
}

/** Multi-browse and hero run edge to edge on a phone (owner, 28 Nov 2026: "The carousel needs to go edge to edge. Right now it has a margin."): the row spans the viewport and
 * has no clip at its start padding (only the 16 px end padding, owner, 2 Dec 2026), the first item rests 16 dp from the left (M3: 16dp leading padding), and an item scrolled half out is drawn up to the screen's edge, where the screen cuts it. */
async function checkCarouselEdgeToEdge(width, height) {
  const label = `${width}px carousel edge to edge`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('[data-carousel-items]').count();
  let checked = 0;
  for (let k = 0; k < n; k++) {
    const r = await page.evaluate(async (idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const carousel = row.closest('[data-carousel]');
      const layout = carousel.dataset.carouselLayout;
      if (!['multi-browse', 'hero'].includes(layout)) return null;
      const items = [...row.querySelectorAll('[data-carousel-item]')];
      if (items.length < 3 || row.scrollWidth <= row.clientWidth) return null;
      row.scrollIntoView({ block: 'center' });
      row.style.scrollSnapType = 'none';
      row.style.scrollBehavior = 'auto';
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      row.scrollLeft = 0;
      await frame();
      const box = row.getBoundingClientRect();
      const clip = getComputedStyle(row).clipPath;
      const first = items[0].getBoundingClientRect();
      const mid = box.top + box.height / 2;
      row.scrollLeft = Math.round(first.width / 2);
      await new Promise((res) => setTimeout(res, 700));
      await frame();
      const at = document.elementFromPoint(2, mid);
      const edgeItem = at && at.closest('[data-carousel-item]');
      const atRight = document.elementFromPoint(innerWidth - 2, mid);
      const edgeRight = !!(atRight && atRight.closest('[data-carousel-item]'));
      row.scrollLeft = 0;
      row.style.scrollSnapType = '';
      row.style.scrollBehavior = '';
      return { layout, left: box.left, right: box.right, clip, first: first.left, vw: innerWidth, edgeItem: !!edgeItem, edgeRight };
    }, k);
    if (!r) continue;
    checked++;
    if (Math.abs(r.left) > 1 || Math.abs(r.right - r.vw) > 1)
      problems.push(`${label}: carousel ${k} (${r.layout}) row is ${r.left}..${r.right} of ${r.vw} px, not edge to edge`);
    // Nothing clips the row: the screen cuts what leaves (checkCarouselEdgeBleed); the strips are kept clear by the items' places (checkRestStrips).
    if (r.clip !== 'none') problems.push(`${label}: carousel ${k} (${r.layout}) row clip is ${r.clip}, not none`);
    if (Math.abs(r.first - 16) > 1)
      problems.push(`${label}: carousel ${k} (${r.layout}) first item rests ${r.first} px from the left, not 16`);
  }
  if (!checked) problems.push(`${label}: no multi-browse or hero carousel was checked`);
  await page.close();
}

/** The Lightbox opens and closes as a container transform (M3, Transition patterns, *Container transform*: "seamlessly transform an element to show more detail"; Applying transitions: "Use a container transform
 * transition for hero moments rather than a forward and backward transition"; plan `2026-12-02-0-19-9.md`, batch 8 step 2): from the Carousel, the Image grid and the Show all page, opening an image or video is a view
 * transition of the type `container-transform-in-page` in which the tapped item and the Lightbox's item share the name `mo-hero` (one element at a time), so the item grows to full screen; closing it (the close button,
 * Escape, the browser's or the phone's Back) names the item the Lightbox shows and shrinks back into it, leaves no history entry and gives the focus back to the tapped item. An item that is off screen is not named
 * and the move is the plain fade, never a broken state; with reduced motion nothing is named and only opacity changes. Chromium blocks clicks for the whole view transition, so each click waits for the one before to end. */
async function checkLightboxTransition(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox transition${rtl ? ' (right to left)' : ''}`;
  const SETTLE = 2500;
  const run = async (reducedMotion) => {
    const mode = reducedMotion ? 'reduced motion' : 'motion';
    const page = await browser.newPage({
      viewport: { width, height },
      locale: 'en-US',
      reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${mode}: ${e.message}`));
    if (rtl)
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const res = await route.fetch();
        await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
      });
    if (!(await onTestPage(page, label))) return page.close();
    await page.waitForTimeout(800);
    // Records every view transition of the document: its types, and once it is ready the animations of its pseudo-elements and the elements that carry the name `mo-hero`.
    await page.evaluate(() => {
      window.__moTransitions = [];
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (options) => {
        const transition = start(options);
        const entry = { types: [...transition.types], pseudos: [], moves: [], named: [], ready: false };
        window.__moTransitions.push(entry);
        transition.ready
          .then(
            () => {
              const animations = document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-'));
              entry.pseudos = [...new Set(animations.map((a) => a.effect.pseudoElement))];
              entry.moves = animations
                .filter((a) => !a.effect.pseudoElement.includes('group') && a.effect.getKeyframes().some((f) => 'transform' in f))
                .map((a) => a.effect.pseudoElement);
              entry.named = [...document.querySelectorAll('*')]
                .filter((el) => getComputedStyle(el).viewTransitionName === 'mo-hero')
                .map((el) => `${el.tagName}.${typeof el.className === 'string' ? el.className : ''}`);
              entry.ready = true;
            },
            () => {},
          )
          .catch((e) => (entry.error = String(e)));
        return transition;
      };
    });
    const transitions = () => page.evaluate(() => window.__moTransitions);
    const readyTransition = async (index) => {
      await page.waitForFunction((i) => window.__moTransitions[i]?.ready, index, { timeout: 5000 }).catch(() => {});
      return (await transitions())[index];
    };
    // Where the tapped item is: its block, the image to tap and the dialog.
    const block =
      kind === 'imagegrid'
        ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
        : page
            .locator('[data-carousel-block]:has([data-carousel-image])' + (kind === 'showall' ? ':has([data-carousel-show-all])' : ''))
            .first();
    if (!(await block.count())) {
      problems.push(
        `${label}: ${mode}: no ${kind === 'imagegrid' ? 'Image grid that opens its images' : 'Carousel with a plain image'} on the Blocks page`,
      );
      return page.close();
    }
    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const tapper =
      kind === 'imagegrid'
        ? block.locator('.mo-block-imagegrid__grid li:not([hidden]) a[data-image]').first()
        : block.locator('[data-carousel-image]').first();
    const dialog = block.locator('dialog[data-lightbox]').first();
    const thumb = tapper.locator('img').first();
    const isOpen = () => dialog.evaluate((d) => d.open);
    const stateOpen = () => page.evaluate(() => !!history.state?.moLightbox);
    // The names a move carries: the image in the dialog on the way in, the item's own image on the way out.
    const judge = (at, entry, to) => {
      if (!entry) return problems.push(`${label}: ${mode}: ${at} started no view transition`);
      if (entry.error) problems.push(`${label}: ${mode}: ${at}: reading the animations failed: ${entry.error}`);
      if (entry.types.join() !== 'container-transform-in-page')
        problems.push(
          `${label}: ${mode}: ${at} is a view transition of the type ${JSON.stringify(entry.types)}, not container-transform-in-page`,
        );
      const hero = entry.pseudos.some((p) => p.includes('(mo-hero)'));
      if (reducedMotion) {
        if (hero || entry.named.length)
          problems.push(`${label}: ${mode}: ${at} names the image with reduced motion (${JSON.stringify(entry.named)})`);
        if (entry.moves.length) problems.push(`${label}: ${mode}: ${at} moves with reduced motion (${entry.moves.join(', ')})`);
        return;
      }
      if (to === 'none') {
        if (hero || entry.named.length)
          problems.push(
            `${label}: ${mode}: ${at}: an item that is off screen is named (${JSON.stringify(entry.named)}), not the plain fade`,
          );
        return;
      }
      if (!hero) return problems.push(`${label}: ${mode}: ${at} does not move one image (${JSON.stringify(entry.pseudos)})`);
      if (entry.named.length !== 1)
        problems.push(
          `${label}: ${mode}: ${at}: ${entry.named.length} elements are named mo-hero at once (${JSON.stringify(entry.named)}), not one`,
        );
      const named = entry.named[0] ?? '';
      if (to === 'dialog' ? !/mo-lightbox__(image|video)/.test(named) : /mo-lightbox/.test(named) || !/^(IMG|SPAN|DIV)\./.test(named))
        problems.push(`${label}: ${mode}: ${at} ends on ${named}, not ${to === 'dialog' ? "the Lightbox's item" : 'the tapped item'}`);
      if (entry.moves.length) problems.push(`${label}: ${mode}: ${at} slides the page (${entry.moves.join(', ')}); only the image moves`);
    };
    // Show all: the page of every item opens first (a transition of its own), then the tap is inside it.
    if (kind === 'showall') {
      await block.locator('[data-carousel-show-all]').first().click();
      await page.waitForTimeout(SETTLE);
      if (!(await block.evaluate((el) => el.hasAttribute('data-view')))) {
        problems.push(`${label}: ${mode}: the Show all page did not open`);
        return page.close();
      }
    }
    const closers = reducedMotion ? ['the close button'] : ['the close button', 'Escape', 'Back'];
    for (const closeBy of closers) {
      const before = (await transitions()).length;
      await tapper.click();
      judge(`opening (${closeBy})`, await readyTransition(before), 'dialog');
      await page.waitForTimeout(SETTLE);
      if (!(await isOpen())) {
        problems.push(`${label}: ${mode}: the Lightbox is not open after its transition (${closeBy})`);
        break;
      }
      if (!(await stateOpen())) problems.push(`${label}: ${mode}: opening leaves no history entry (${closeBy})`);
      if (closeBy === 'the close button') await dialog.locator('[data-dialog-close]').click();
      else if (closeBy === 'Escape') await page.keyboard.press('Escape');
      else await page.goBack();
      judge(`closing by ${closeBy}`, await readyTransition(before + 1), 'item');
      await page.waitForTimeout(SETTLE);
      if (await isOpen()) problems.push(`${label}: ${mode}: the Lightbox is still open after ${closeBy}`);
      if (await stateOpen()) problems.push(`${label}: ${mode}: a history entry of the Lightbox is left after ${closeBy}`);
      if (kind === 'showall' && !(await block.evaluate((el) => el.hasAttribute('data-view'))))
        problems.push(`${label}: ${mode}: closing the Lightbox by ${closeBy} also closed the Show all page`);
      if (closeBy !== 'Back') {
        const focus = await page.evaluate(
          (sel) => {
            const item = document.querySelector(sel);
            const at = document.activeElement;
            return !!(item && at && (item === at || item.contains(at) || at.contains(item)) && at !== document.body);
          },
          kind === 'imagegrid'
            ? '[data-imagegrid][data-open] .mo-block-imagegrid__grid li:not([hidden]) a[data-image]'
            : '[data-carousel-image]',
        );
        if (!focus) problems.push(`${label}: ${mode}: the focus did not return to the tapped item after ${closeBy}`);
      }
    }
    // An item that is off screen opens and closes as the plain fade: nothing is named.
    if (!reducedMotion) {
      await thumb.evaluate((img) => (img.style.translate = '0 -5000px'));
      const before = (await transitions()).length;
      await thumb.evaluate((img) => img.click());
      judge('opening from an item off screen', await readyTransition(before), 'none');
      await page.waitForTimeout(SETTLE);
      if (!(await isOpen())) problems.push(`${label}: ${mode}: the Lightbox did not open from an item off screen`);
      await page.keyboard.press('Escape');
      judge('closing into an item off screen', await readyTransition(before + 1), 'none');
      await page.waitForTimeout(SETTLE);
      if (await isOpen()) problems.push(`${label}: ${mode}: the Lightbox is still open after Escape (the item off screen)`);
      await thumb.evaluate((img) => (img.style.translate = ''));
    }
    await page.close();
  };
  await run(false);
  await run(true);
}

/** A1 (plan `2026-12-02-0-19-9.md`, batch 15): the Lightbox opens from and closes into an item whose corners are rounded (28 dp), so the moving group's corners morph from the item's to the image's (M3, Transition patterns,
 * *Container transform*: the container's shape changes as it grows). The item's radius is 28 px on a carousel. Every frame of the moving group (`::view-transition-group(mo-hero)`) is read: the first frame is the item's radius (28 px), the last the target's, and no frame
 * between is 0 while the two differ. */
async function checkLightboxRadius(kind, width, height) {
  const label = `${width}px ${kind} lightbox corner radius`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__moRadii = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const transition = start(options);
      const frames = [];
      let done = false;
      window.__moRadii.push(frames);
      transition.finished.then(
        () => (done = true),
        () => (done = true),
      );
      transition.ready
        .then(() => {
          const read = () => {
            if (done) return;
            frames.push(
              parseFloat(getComputedStyle(document.documentElement, '::view-transition-group(mo-hero)').borderTopLeftRadius) || 0,
            );
            if (frames.length < 600) requestAnimationFrame(read);
          };
          requestAnimationFrame(read);
        })
        .catch(() => {});
      return transition;
    };
  });
  const block =
    kind === 'imagegrid'
      ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
      : page.locator('[data-carousel-block]:has([data-carousel-image])').first();
  if (!(await block.count())) {
    problems.push(`${label}: no block that opens its images on the Blocks page`);
    return page.close();
  }
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const tapper =
    kind === 'imagegrid' ? block.locator('li:not([hidden]) a[data-image]').first() : block.locator('[data-carousel-image]').first();
  const dialog = block.locator('dialog[data-lightbox]').first();
  // The item's corners as it shows them: its own radius, or the nearest ancestor's that cuts it (28 px on a carousel's item, the grid's own on an image grid's).
  const itemRadius = await tapper.evaluate((el) => {
    for (let e = el; e; e = e.parentElement) {
      const r = parseFloat(getComputedStyle(e).borderTopLeftRadius);
      if (r > 0) return r;
    }
    return 0;
  });
  const judge = (at, frames) => {
    if (frames.length < 3) return problems.push(`${label}: ${at}: only ${frames.length} frames of the moving group were read`);
    const first = frames[0];
    const last = frames[frames.length - 1];
    if (at === 'opening' && Math.abs(first - itemRadius) > 0.5)
      problems.push(`${label}: ${at}: the group starts at ${first}px, not the item's ${itemRadius}px`);
    if (at === 'closing' && Math.abs(last - itemRadius) > 0.5)
      problems.push(`${label}: ${at}: the group ends at ${last}px, not the item's ${itemRadius}px`);
    const from = at === 'opening' ? first : last;
    const other = at === 'opening' ? last : first;
    if (from !== other) {
      const inside = frames.slice(1, -1);
      if (inside.some((r) => r === 0 && Math.min(first, last) > 0))
        problems.push(`${label}: ${at}: the group's corners are square (0px) part of the way`);
      if (inside.some((r) => r < Math.min(first, last) - 0.5 || r > Math.max(first, last) + 0.5))
        problems.push(`${label}: ${at}: the group's corners leave the range ${first}px to ${last}px`);
    }
  };
  await tapper.click();
  await page.waitForTimeout(2500);
  judge('opening', (await page.evaluate(() => window.__moRadii))[0] ?? []);
  await dialog.locator('[data-dialog-close]').click();
  await page.waitForTimeout(2500);
  judge('closing', (await page.evaluate(() => window.__moRadii))[1] ?? []);
  // The corner morph belongs to its transition: once the move has ended no animation of the `mo-hero` group is left on the document, or a later transition would see a group it does not have.
  const left = await page.evaluate(() =>
    document
      .getAnimations()
      .map((a) => a.effect?.pseudoElement)
      .filter((p) => p?.includes('mo-hero')),
  );
  if (left.length) problems.push(`${label}: after the move ended ${JSON.stringify(left)} is still on the document`);
  await page.close();
}

/** A2 (plan `2026-12-02-0-19-9.md`, batch 15): the Lightbox opens and closes over a page that stays (M3, Transition patterns, *Container transform*: "seamlessly transform an element to show more detail"; the page is not the element that moves). Every frame of the transition
 * reads the opacity of the root's two snapshots (`::view-transition-old(root)` and `::view-transition-new(root)`): both are 1 all the way, so the page never dips behind the Lightbox. */
async function checkLightboxPageStays(kind, width, height) {
  const label = `${width}px ${kind} lightbox page stays`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    window.__moRoot = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const transition = start(options);
      const frames = [];
      let done = false;
      window.__moRoot.push(frames);
      transition.finished.then(
        () => (done = true),
        () => (done = true),
      );
      transition.ready
        .then(() => {
          const read = () => {
            if (done) return;
            const opacity = (pseudo) => parseFloat(getComputedStyle(document.documentElement, pseudo).opacity);
            frames.push([
              opacity('::view-transition-old(root)'),
              opacity('::view-transition-new(root)'),
              opacity('::view-transition-old(mo-lightbox)'),
              opacity('::view-transition-new(mo-lightbox)'),
            ]);
            if (frames.length < 600) requestAnimationFrame(read);
          };
          requestAnimationFrame(read);
        })
        .catch(() => {});
      return transition;
    };
  });
  const block =
    kind === 'imagegrid'
      ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
      : page.locator('[data-carousel-block]:has([data-carousel-image])').first();
  if (!(await block.count())) {
    problems.push(`${label}: no block that opens its images on the Blocks page`);
    return page.close();
  }
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const tapper =
    kind === 'imagegrid' ? block.locator('li:not([hidden]) a[data-image]').first() : block.locator('[data-carousel-image]').first();
  const dialog = block.locator('dialog[data-lightbox]').first();
  const judge = (at, frames) => {
    if (frames.length < 3) return problems.push(`${label}: ${at}: only ${frames.length} frames of the root were read`);
    const dips = frames.filter(([o, n]) => o !== 1 || n !== 1);
    // The dialog with its scrim is the one picture that fades: in on opening, out on closing.
    const fading = frames.map((f) => (at === 'opening' ? f[3] : f[2])).filter((o) => o < 1);
    if (!fading.length) problems.push(`${label}: ${at}: the dialog and its scrim do not fade`);
    if (dips.length)
      problems.push(
        `${label}: ${at}: the page's snapshots are not drawn at full opacity in ${dips.length} of ${frames.length} frames (first: ${JSON.stringify(dips[0])})`,
      );
  };
  await tapper.click();
  await page.waitForTimeout(2500);
  judge('opening', (await page.evaluate(() => window.__moRoot))[0] ?? []);
  await dialog.locator('[data-dialog-close]').click();
  await page.waitForTimeout(2500);
  judge('closing', (await page.evaluate(() => window.__moRoot))[1] ?? []);
  await page.close();
}

/** A3 (plan `2026-12-02-0-19-9.md`, batch 15): after Next (or a swipe) the Lightbox closes into the item of the image in view, and the focus goes to that item, not to the one that opened it. Opens the first item, moves on to the third, closes (button, Escape
 * and Back): the active element is the third item, and that item is in view (the row is not scrolled back to the first item). */
async function checkLightboxCloseFocus(kind, width, height) {
  const label = `${width}px ${kind} lightbox focus after a swipe`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US', reducedMotion: 'no-preference' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const block =
    kind === 'imagegrid'
      ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
      : page.locator('[data-carousel-block]:has([data-carousel-image])').first();
  if (!(await block.count())) {
    problems.push(`${label}: no block that opens its images on the Blocks page`);
    return page.close();
  }
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const items = kind === 'imagegrid' ? block.locator('li:not([hidden]) a[data-image]') : block.locator('[data-carousel-image]');
  const dialog = block.locator('dialog[data-lightbox]').first();
  await items.evaluateAll((els) => els.forEach((el, i) => el.setAttribute('data-test-index', String(i))));
  for (const closeBy of ['the close button', 'Escape', 'Back']) {
    await items.nth(0).scrollIntoViewIfNeeded();
    await items.nth(0).click();
    await page.waitForTimeout(1200);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(900);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(900);
    if (closeBy === 'the close button') await dialog.locator('[data-dialog-close]').click();
    else if (closeBy === 'Escape') await page.keyboard.press('Escape');
    else await page.goBack();
    await page.waitForTimeout(1800);
    const at = await page.evaluate(() => {
      const mark = (el) => el?.getAttribute('data-test-index');
      const now = document.activeElement;
      return mark(now?.closest('[data-test-index]')) ?? mark(now?.querySelector('[data-test-index]')) ?? `none (${now?.tagName})`;
    });
    if (at !== '2')
      problems.push(`${label}: after ${closeBy} the focus is on item ${at}, not on item 3 that the image in view closed into`);
    // The focus reveals the item it goes to, so the row is not scrolled back to the first item: the third item is in view.
    const seen = await items.nth(2).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
    });
    if (!seen) problems.push(`${label}: after ${closeBy} item 3 is not in view`);
  }
  await page.close();
}

/** The Lightbox's images move laterally (M3, Transition patterns, *Lateral*: "Lateral transitions use a sliding motion similar to a forward and backward pattern, but it does not use a fade or parallax effect.
 * Instead elements are grouped and slide in unison, creating a strong peer relationship"; plan `2026-12-02-0-19-9.md`, batch 8 step 3): Previous, Next, the arrow keys, Home and End are a view transition of the
 * type `lateral-next` or `lateral-previous` in which the track is one named group (`mo-lateral`) that slides, with no fade, towards the inline start (next) or the inline end (previous), mirrored in right to left
 * text, while the Previous and Next buttons are named too so the sliding images never cover them; the page itself does not move. With reduced motion nothing slides: the old image fades out and the new one in.
 * A swipe is the browser's own scroll and starts no transition, a key pressed during a move counts, and nothing keeps its name after the move. Chromium ignores a mouse or touch press for the whole view
 * transition (it hit-tests the transition's layers, not the page, whatever their `pointer-events`), so a button is pressed with a real mouse click once `elementFromPoint` gives it, and quick presses are keys. */
async function checkLightboxLateral(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox lateral move${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    const mode = reducedMotion ? 'reduced motion' : 'motion';
    const page = await browser.newPage({
      viewport: { width, height },
      locale: 'en-US',
      reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${mode}: ${e.message}`));
    if (rtl)
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const res = await route.fetch();
        await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
      });
    if (!(await onTestPage(page, label))) return page.close();
    await page.waitForTimeout(800);
    // Records every view transition: its types, whether it has finished, and once it is ready the pseudo-element animations (which of them move and which fade) and the elements that carry a lateral name.
    await page.evaluate(() => {
      window.__moTransitions = [];
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (options) => {
        const transition = start(options);
        const entry = { types: [...transition.types], moves: [], fades: [], groups: [], named: [], ready: false, finished: false };
        window.__moTransitions.push(entry);
        transition.ready.then(
          () => {
            const animations = document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-'));
            const frames = (a) => a.effect.getKeyframes();
            entry.moves = animations
              .filter((a) => !a.effect.pseudoElement.includes('group') && frames(a).some((f) => 'transform' in f))
              .map((a) => ({
                at: a.effect.pseudoElement,
                to: String(frames(a).at(-1).transform),
                from: String(frames(a)[0].transform),
              }));
            entry.fades = animations
              .filter((a) => !a.effect.pseudoElement.includes('group') && frames(a).some((f) => 'opacity' in f))
              .map((a) => a.effect.pseudoElement);
            entry.groups = animations.filter((a) => a.effect.pseudoElement.includes('group')).map((a) => a.effect.pseudoElement);
            entry.named = [...document.querySelectorAll('*')]
              .filter((el) => el.closest('dialog')?.open)
              .map((el) => [el, getComputedStyle(el).viewTransitionName])
              .filter(([, name]) => name.startsWith('mo-lateral'))
              .map(([el, name]) => `${name}:${typeof el.className === 'string' ? el.className : ''}`);
            entry.ready = true;
          },
          () => {},
        );
        transition.finished.then(
          () => (entry.finished = true),
          () => (entry.finished = true),
        );
        return transition;
      };
    });
    const transitions = () => page.evaluate(() => window.__moTransitions);
    const settled = async (index) => {
      await page.waitForFunction((i) => window.__moTransitions[i]?.finished, index, { timeout: 8000 }).catch(() => {});
      return (await transitions())[index];
    };
    const block =
      kind === 'imagegrid'
        ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
        : page.locator('[data-carousel-block]:has([data-carousel-image])').first();
    if (!(await block.count())) {
      problems.push(
        `${label}: ${mode}: no ${kind === 'imagegrid' ? 'Image grid that opens its images' : 'Carousel with a plain image'} on the Blocks page`,
      );
      return page.close();
    }
    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const tapper =
      kind === 'imagegrid'
        ? block.locator('.mo-block-imagegrid__grid li:not([hidden]) a[data-image]').first()
        : block.locator('[data-carousel-image]').first();
    const dialog = block.locator('dialog[data-lightbox]').first();
    await tapper.click();
    await page
      .waitForFunction(() => window.__moTransitions.length && window.__moTransitions.every((t) => t.finished), null, { timeout: 8000 })
      .catch(() => {});
    await page.waitForTimeout(300);
    if (!(await dialog.evaluate((d) => d.open))) {
      problems.push(`${label}: ${mode}: the Lightbox did not open`);
      return page.close();
    }
    const state = () =>
      dialog.evaluate((d) => {
        const track = d.querySelector('[data-lightbox-track]');
        const at = track.getBoundingClientRect();
        const go = (name) => d.querySelector(name);
        return {
          count: d.querySelector('[data-lightbox-count]')?.textContent ?? '',
          left: track.scrollLeft,
          width: track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0),
          total: track.children.length,
          name: getComputedStyle(track).viewTransitionName,
          previous: !go('[data-lightbox-previous]')?.disabled,
          next: !go('[data-lightbox-next]')?.disabled,
          focusInside: d.contains(document.activeElement),
          at: Math.round(at.left),
        };
      });
    const first = await state();
    if (first.total < 3) {
      problems.push(`${label}: ${mode}: the Lightbox has ${first.total} images, so a lateral move cannot be tried`);
      return page.close();
    }
    const forwardKey = rtl ? 'ArrowLeft' : 'ArrowRight';
    const backKey = rtl ? 'ArrowRight' : 'ArrowLeft';
    // The sign of the slide: towards the inline start is negative in left to right text and positive in right to left text.
    const sign = (value) => {
      const n = parseFloat(/-?\d+(\.\d+)?/.exec(value)?.[0] ?? 'NaN');
      return Number.isNaN(n) ? null : Math.sign(n) * (rtl ? -1 : 1);
    };
    // A real mouse click at the button's centre (not `locator.click()`, which waits until the button can take events and so hides a press the browser lost): the button must be what is under the pointer.
    const clickButton = async (button, what) => {
      const box = await button.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const hit = await button.evaluate((el, [px, py]) => el.contains(document.elementFromPoint(px, py)), [x, y]);
      if (!hit) problems.push(`${label}: ${mode}: ${what} is not under the pointer when it is pressed`);
      await page.mouse.click(x, y);
    };
    // One move: do it, wait for its transition to end, then judge what it was.
    const moveBy = async (at, towards, how) => {
      const before = (await transitions()).length;
      const was = await state();
      await how();
      const entry = await settled(before);
      const now = await state();
      const type = `lateral-${towards}`;
      if (!entry) {
        problems.push(`${label}: ${mode}: ${at} started no view transition`);
        return now;
      }
      if (entry.types.join() !== type)
        problems.push(`${label}: ${mode}: ${at} is a view transition of the type ${JSON.stringify(entry.types)}, not ${type}`);
      const track = (list) => list.filter((m) => (typeof m === 'string' ? m : m.at).includes('(mo-lateral)'));
      if (reducedMotion) {
        if (entry.moves.length) problems.push(`${label}: ${mode}: ${at} moves with reduced motion (${JSON.stringify(entry.moves)})`);
        if (track(entry.fades).length < 2)
          problems.push(`${label}: ${mode}: ${at} does not fade the old and the new image (${JSON.stringify(entry.fades)})`);
      } else {
        const moved = track(entry.moves);
        const old = moved.find((m) => m.at.includes('view-transition-old'));
        const fresh = moved.find((m) => m.at.includes('view-transition-new'));
        if (!old || !fresh)
          problems.push(`${label}: ${mode}: ${at} does not slide the old and the new image as one group (${JSON.stringify(entry.moves)})`);
        else {
          // Next: the old images go towards the inline start and the new ones come from the inline end; previous is the other way.
          const out = towards === 'next' ? -1 : 1;
          if (sign(old.to) !== out)
            problems.push(
              `${label}: ${mode}: ${at}: the old images leave towards ${old.to}, not towards the inline ${out < 0 ? 'start' : 'end'}`,
            );
          if (sign(fresh.from) !== -out)
            problems.push(
              `${label}: ${mode}: ${at}: the new images come in from ${fresh.from}, not from the inline ${out < 0 ? 'end' : 'start'}`,
            );
        }
        if (track(entry.fades).length)
          problems.push(`${label}: ${mode}: ${at} fades the sliding images (${JSON.stringify(entry.fades)}); a lateral move has no fade`);
        if (entry.moves.some((m) => m.at.includes('(root)'))) problems.push(`${label}: ${mode}: ${at} slides the page itself`);
        const names = entry.named.map((n) => n.split(':')[0]).sort();
        if (names.join() !== ['mo-lateral', 'mo-lateral-next', 'mo-lateral-previous'].join())
          problems.push(`${label}: ${mode}: ${at} names ${JSON.stringify(entry.named)}, not the track and the two buttons`);
        if (!/mo-lightbox__track/.test(entry.named.find((n) => n.startsWith('mo-lateral:')) ?? ''))
          problems.push(`${label}: ${mode}: ${at} does not name the track as one group`);
      }
      if (now.name !== 'none') problems.push(`${label}: ${mode}: ${at} leaves the name ${now.name} on the track`);
      // The track is at the image and the count and the buttons show it.
      const index = Math.round(Math.abs(now.left) / now.width);
      if (!new RegExp(`\\b${index + 1}\\b.*\\b${now.total}\\b`).test(now.count))
        problems.push(`${label}: ${mode}: ${at}: the count says "${now.count}" with the track at image ${index + 1} of ${now.total}`);
      if (now.previous !== index > 0 || now.next !== index < now.total - 1)
        problems.push(
          `${label}: ${mode}: ${at}: Previous is ${now.previous ? 'on' : 'off'} and Next ${now.next ? 'on' : 'off'} at image ${index + 1} of ${now.total}`,
        );
      if (was.count === now.count && index !== 0 && index !== now.total - 1)
        problems.push(`${label}: ${mode}: ${at} did not change the image`);
      return { ...now, index };
    };
    const next = dialog.locator('[data-lightbox-next]');
    const previous = dialog.locator('[data-lightbox-previous]');
    // A key goes to the Lightbox from its close button: Previous and Next switch themselves off at the first and the last image, which takes the focus off them.
    const press = async (key) => {
      await dialog.locator('[data-dialog-close]').focus();
      await page.keyboard.press(key);
    };
    // The arrows are drawn from 600 dp (a phone swipes), so on a phone the keys are the only way to move but a swipe.
    const arrows = await next.isVisible();
    let at = first;
    if (arrows) {
      at = await moveBy('Next', 'next', () => clickButton(next, 'Next'));
      if (at.index !== 1) problems.push(`${label}: ${mode}: Next went to image ${at.index + 1}, not 2`);
      if (!at.focusInside) problems.push(`${label}: ${mode}: the focus left the Lightbox after Next`);
      at = await moveBy('Previous', 'previous', () => clickButton(previous, 'Previous'));
      if (at.index !== 0) problems.push(`${label}: ${mode}: Previous went to image ${at.index + 1}, not 1`);
    }
    at = await moveBy(`${forwardKey}`, 'next', () => press(forwardKey));
    if (at.index !== 1) problems.push(`${label}: ${mode}: ${forwardKey} went to image ${at.index + 1}, not 2`);
    at = await moveBy(`${backKey}`, 'previous', () => press(backKey));
    if (at.index !== 0) problems.push(`${label}: ${mode}: ${backKey} went to image ${at.index + 1}, not 1`);
    at = await moveBy('End', 'next', () => press('End'));
    if (at.index !== at.total - 1) problems.push(`${label}: ${mode}: End went to image ${at.index + 1}, not the last`);
    at = await moveBy('Home', 'previous', () => press('Home'));
    if (at.index !== 0) problems.push(`${label}: ${mode}: Home went to image ${at.index + 1}, not the first`);
    // Home at the first image and End at the last one move nothing and start no transition.
    const before = (await transitions()).length;
    await press('Home');
    await page.waitForTimeout(300);
    if ((await transitions()).length !== before) problems.push(`${label}: ${mode}: Home at the first image started a view transition`);
    // A swipe is the browser's own scroll: the count follows and no transition starts.
    await dialog.locator('[data-lightbox-track]').evaluate((track) =>
      track.scrollTo({
        left:
          (getComputedStyle(track).direction === 'rtl' ? -1 : 1) *
          (track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) *
          2,
        behavior: 'auto',
      }),
    );
    await page.waitForTimeout(600);
    const swiped = await state();
    if (Math.round(Math.abs(swiped.left) / swiped.width) < 1 || !/\b[23]\b/.test(swiped.count))
      problems.push(`${label}: ${mode}: a scroll of the track did not change the count ("${swiped.count}")`);
    if ((await transitions()).length !== before) problems.push(`${label}: ${mode}: a scroll of the track started a view transition`);
    // Two quick key presses count two: the second one starts the next move while the first is running.
    if (!reducedMotion) {
      await press('Home');
      await page.waitForTimeout(SETTLE_LATERAL);
      const quick = (await transitions()).length;
      await press(forwardKey);
      await page.waitForTimeout(120);
      await press(forwardKey);
      await page.waitForTimeout(SETTLE_LATERAL);
      const twice = await state();
      if (Math.round(Math.abs(twice.left) / twice.width) !== 2)
        problems.push(
          `${label}: ${mode}: two quick key presses went to image ${Math.round(Math.abs(twice.left) / twice.width) + 1}, not 3`,
        );
      if (!(await transitions()).slice(quick).every((t) => t.finished))
        problems.push(`${label}: ${mode}: a transition has not finished after quick key presses`);
    }
    await page.close();
  };
  await run(false);
  await run(true);
}
const SETTLE_LATERAL = 1500;

/** Opens an image of the Lightbox that can be zoomed, for the zoom and pan checks: the Blocks page's Carousel with a plain image or Image grid that opens its images, an image whose largest copy is larger than it is shown (a small one
 * cannot zoom: its own size is its fit) with another after it, and a few helpers: `read` (the image in view: its zoom, box, the track's box and its scrollable width), `settled` (waits until every view transition has ended),
 * `spot`, a third of the way along the image and a third down, and `tap` and `double` for a real touch (390 px) or a real mouse (1280 px). A press during a view transition is lost by Chromium, so each press waits for the one before to end.
 * Returns null, after a problem is reported, when the Lightbox cannot be opened. */
async function openZoomableLightbox({ kind, width, height, rtl, reducedMotion, label, ratio, pick, scan = 6 }) {
  const touch = width < 600;
  const mode = reducedMotion ? 'reduced motion' : 'motion';
  const page = await browser.newPage({
    viewport: { width, height },
    locale: 'en-US',
    hasTouch: touch,
    // A phone has a pixel ratio of 2 or more and so loads a copy larger than the one shown; at 1 the copy is the shown size and there is nothing to zoom into until the largest copy is loaded (batch 9, step 5).
    deviceScaleFactor: ratio ?? (touch ? 2 : 1),
    reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
  });
  page.on('pageerror', (e) => problems.push(`${label}: ${mode}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  // Records every view transition of the document: whether it has finished and, at the call that starts one, the zoom of the Lightbox's image (the picture is taken after this).
  await page.evaluate(() => {
    window.__moTransitions = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const image = document.querySelector('dialog[data-lightbox][open] .mo-lightbox__image[data-zoomed]');
      const entry = { zoomedAtStart: !!image, scaleAtStart: image ? getComputedStyle(image).scale : null, finished: false };
      window.__moTransitions.push(entry);
      const transition = start(options);
      transition.finished.then(
        () => (entry.finished = true),
        () => (entry.finished = true),
      );
      return transition;
    };
  });
  const settled = async () => {
    await page.waitForFunction(() => window.__moTransitions.every((t) => t.finished), null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(150);
  };
  const block =
    kind === 'imagegrid'
      ? page.locator('[data-imagegrid][data-open]:has(a[data-image])').first()
      : page.locator('[data-carousel-block]:has([data-carousel-image])').first();
  if (!(await block.count())) {
    problems.push(
      `${label}: ${mode}: no ${kind === 'imagegrid' ? 'Image grid that opens its images' : 'Carousel with a plain image'} on the Blocks page`,
    );
    return page.close();
  }
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const tappers =
    kind === 'imagegrid'
      ? block.locator('.mo-block-imagegrid__grid li:not([hidden]) a[data-image]')
      : block.locator('[data-carousel-image]');
  let tapper = tappers.first();
  const dialog = block.locator('dialog[data-lightbox]').first();
  // The image in view: its zoom (the scale the browser draws it at), its box and the track's scrollable width.
  const read = () =>
    dialog.evaluate((d) => {
      const track = d.querySelector('[data-lightbox-track]');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const at = Math.round(Math.abs(track.scrollLeft) / (track.clientWidth + gap));
      const image = track.children[at]?.querySelector('.mo-lightbox__image');
      const box = image?.getBoundingClientRect();
      // The picture the image draws in its box (`object-fit: contain`: the largest size of its own proportions that fits, in the middle), worked out here and not by the code that is tested; a box of another proportion has bars.
      const drawn = (rect) => {
        const k = Math.min(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
        const w = image.naturalWidth * k;
        const h = image.naturalHeight * k;
        return { left: rect.left + (rect.width - w) / 2, top: rect.top + (rect.height - h) / 2, width: w, height: h };
      };
      const scale = image ? getComputedStyle(image).scale : 'none';
      const view = track.getBoundingClientRect();
      return {
        index: at,
        view: { left: view.left, top: view.top, width: view.width, height: view.height },
        translate: image ? getComputedStyle(image).translate : 'none',
        marked: image ? image.hasAttribute('data-zoomed') : null,
        scale: scale === 'none' ? 1 : parseFloat(scale),
        box: box && { left: box.left, top: box.top, width: box.width, height: box.height },
        picture: box && image.naturalWidth > 0 && drawn(box),
        fit: image && {
          // The width of the picture at fit (its layout, which a zoom does not change), not of its box.
          width: drawn({ width: image.offsetWidth, height: image.offsetHeight }).width,
          boxWidth: image.offsetWidth,
          natural: Math.max(0, ...[...image.srcset.matchAll(/\s(\d+)w/g)].map((m) => Number(m[1]))) || image.naturalWidth,
          ratio: devicePixelRatio,
          source: image.currentSrc,
          srcset: image.srcset,
          sizes: image.sizes,
        },
        scrollWidth: track.scrollWidth,
        zoomedImages: track.querySelectorAll('[data-zoomed]').length,
        count: d.querySelector('[data-lightbox-count]')?.textContent ?? '',
        total: track.children.length,
      };
    });
  // The image to try: the first one whose largest copy is larger than it is shown (a small one cannot zoom: its own size is its fit), with another after it to move to.
  const zoomable = (r) => r.picture && r.index + 1 < r.total && r.fit.natural / (r.fit.width * r.fit.ratio) >= 1.05;
  const wanted = (r) => zoomable(r) && (pick ? pick(r) : true);
  let first = null;
  for (let c = 0; c < Math.min(await tappers.count(), scan); c++) {
    tapper = tappers.nth(c);
    await tapper.click();
    await settled();
    await page.waitForTimeout(300);
    if (!(await dialog.evaluate((d) => d.open))) {
      problems.push(`${label}: ${mode}: the Lightbox did not open`);
      return page.close();
    }
    first = await read();
    if (wanted(first)) break;
    await page.keyboard.press('Escape');
    await settled();
  }
  if (!first?.box) {
    problems.push(`${label}: ${mode}: the Lightbox shows no image`);
    return page.close();
  }
  const start = first.index;
  const limit = first.fit.natural / (first.fit.width * first.fit.ratio);
  const expected = Math.min(2, limit);
  if (!wanted(first)) {
    if (pick && zoomable(first)) {
      problems.push(`${label}: ${mode}: none of the first ${scan} images of the ${kind} that can be zoomed is the kind this check needs`);
      return page.close();
    }
    problems.push(
      `${label}: ${mode}: the image's own size (${first.fit.natural} px) is not larger than its shown size (${first.fit.width * first.fit.ratio} px), so a zoom cannot be tried (loaded ${first.fit.source}, srcset "${first.fit.srcset}", sizes "${first.fit.sizes}")`,
    );
    return page.close();
  }
  // The point tapped: a third of the way along the picture, a third down (not its middle), so the fixed point is told from the centre.
  const spot = { x: first.picture.left + first.picture.width / 3, y: first.picture.top + first.picture.height / 3 };
  const near = (a, b, within) => Math.abs(a - b) <= within;
  const tap = (point) => (touch ? page.touchscreen.tap(point.x, point.y) : page.mouse.click(point.x, point.y));
  const double = async (point) => {
    if (touch) {
      await page.touchscreen.tap(point.x, point.y);
      await page.waitForTimeout(60);
      await page.touchscreen.tap(point.x, point.y);
    } else await page.mouse.dblclick(point.x, point.y);
  };
  return { page, mode, touch, dialog, tapper, settled, read, first, start, limit, expected, spot, near, tap, double };
}

/** A double tap or a double click zooms an image of the Lightbox (M3, Gestures, Double tap: "Two quick taps allows people to zoom in and out of content"; plan `2026-12-02-0-19-9.md`, batch 9 step 1): it grows to
 * twice its fit size (never beyond its own size) round the point tapped, which stays under the pointer; another double tap or click, or a move to another image (a key, a swipe) puts it back to fit; closing resets it
 * before the transition's picture is taken, so the shrink into the item starts from the fitted image. A single tap does nothing, a slow second tap is another single tap, and with reduced motion the zoom has no motion.
 * 390 px uses a real touch (two taps of the touch screen), 1280 px a real mouse (`mouse.dblclick`); the track's width does not grow. A press during a view transition is lost by Chromium, so each press waits for the one before to end. */
async function checkLightboxZoom(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox zoom${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    const setup = await openZoomableLightbox({ kind, width, height, rtl, reducedMotion, label });
    if (!setup) return;
    const { page, mode, touch, dialog, tapper, settled, read, first, start, limit, expected, spot, near, tap, double } = setup;
    // One tap and one click do nothing; two taps further apart in time than a double tap are two single taps.
    await tap(spot);
    await page.waitForTimeout(700);
    let now = await read();
    if (now.marked || now.scale !== 1) problems.push(`${label}: ${mode}: a single ${touch ? 'tap' : 'click'} zooms the image`);
    if (touch) {
      await tap(spot);
      await page.waitForTimeout(450);
      await tap(spot);
      await page.waitForTimeout(700);
      now = await read();
      if (now.marked || now.scale !== 1) problems.push(`${label}: ${mode}: two taps 450 ms apart zoom the image (a double tap is quicker)`);
    }
    // A double tap or double click zooms in: twice the fit size, or the image's own size when that is less, round the point tapped, which stays where it is.
    await double(spot);
    if (reducedMotion) {
      const at = await read();
      if (!near(at.scale, expected, 0.02))
        problems.push(
          `${label}: ${mode}: the zoom is not at once (${at.scale} straight after the double ${touch ? 'tap' : 'click'}, not ${expected})`,
        );
    } else await page.waitForTimeout(1200);
    now = await read();
    if (!now.marked)
      problems.push(
        `${label}: ${mode}: a double ${touch ? 'tap' : 'click'} does not zoom the image (limit ${limit.toFixed(2)}: copy ${first.fit.natural} px, shown ${first.fit.width} px at ${first.fit.ratio}x, box ${JSON.stringify(first.box)}, spot ${JSON.stringify(spot)})`,
      );
    else {
      if (!near(now.scale, expected, 0.02))
        problems.push(
          `${label}: ${mode}: the zoom is ${now.scale}, not ${expected} (the image's own size is ${limit.toFixed(2)} times the shown one)`,
        );
      // The point of the image under the pointer before is under it now.
      const fx = (spot.x - first.box.left) / first.box.width;
      const fy = (spot.y - first.box.top) / first.box.height;
      const x = now.box.left + fx * now.box.width;
      const y = now.box.top + fy * now.box.height;
      if (!near(x, spot.x, 3) || !near(y, spot.y, 3))
        problems.push(
          `${label}: ${mode}: the point tapped moved from ${Math.round(spot.x)},${Math.round(spot.y)} to ${Math.round(x)},${Math.round(y)} as the image zoomed`,
        );
      if (now.scrollWidth !== first.scrollWidth)
        problems.push(`${label}: ${mode}: the zoom changed the track's scrollable width (${first.scrollWidth} to ${now.scrollWidth})`);
    }
    // Another double tap or click, anywhere on the image, zooms out.
    const middle = { x: now.box.left + now.box.width / 2, y: now.box.top + now.box.height / 2 };
    const inside = { x: Math.min(Math.max(middle.x, 1), width - 1), y: Math.min(Math.max(middle.y, 1), height - 1) };
    await double(inside);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    now = await read();
    if (now.marked || now.scale !== 1)
      problems.push(`${label}: ${mode}: a second double ${touch ? 'tap' : 'click'} does not zoom out (scale ${now.scale})`);
    // A move to another image puts the zoom back to fit: the key, then back to the first image.
    await double(spot);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    if (!(await read()).marked) problems.push(`${label}: ${mode}: the image did not zoom in again`);
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
    await settled();
    now = await read();
    if (now.index !== start + 1) problems.push(`${label}: ${mode}: the key went to image ${now.index + 1}, not ${start + 2}`);
    if (now.zoomedImages) problems.push(`${label}: ${mode}: an image is still zoomed after moving to the next one`);
    if (now.scale !== 1) problems.push(`${label}: ${mode}: the next image is drawn at ${now.scale}, not at fit`);
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
    await settled();
    now = await read();
    if (now.index !== start || now.zoomedImages || now.scale !== 1)
      problems.push(
        `${label}: ${mode}: back at the image it is zoomed (${now.zoomedImages} zoomed, scale ${now.scale}, image ${now.index + 1})`,
      );
    // A swipe (the track scrolled to the next image) puts it back to fit too.
    await double(spot);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    if (!(await read()).marked) problems.push(`${label}: ${mode}: the image did not zoom in for the swipe`);
    await dialog.locator('[data-lightbox-track]').evaluate(
      (track, at) =>
        track.scrollTo({
          left:
            (getComputedStyle(track).direction === 'rtl' ? -1 : 1) *
            at *
            (track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)),
          behavior: 'auto',
        }),
      start + 1,
    );
    await page.waitForTimeout(700);
    now = await read();
    if (now.zoomedImages) problems.push(`${label}: ${mode}: an image is still zoomed after a swipe to the next one`);
    await dialog.locator('[data-lightbox-track]').evaluate(
      (track, at) =>
        track.scrollTo({
          left:
            (getComputedStyle(track).direction === 'rtl' ? -1 : 1) *
            at *
            (track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)),
          behavior: 'auto',
        }),
      start,
    );
    await page.waitForTimeout(700);
    // Closing while zoomed: the picture the transition takes shows the image at fit.
    now = await read();
    if (now.index !== start)
      problems.push(`${label}: ${mode}: the track did not return to its image (image ${now.index + 1}, not ${start + 1})`);
    await double(spot);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    if (!(await read()).marked) problems.push(`${label}: ${mode}: the image did not zoom in before closing`);
    const before = (await page.evaluate(() => window.__moTransitions)).length;
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press('Escape');
    await settled();
    const closing = (await page.evaluate(() => window.__moTransitions)).slice(before);
    if (!closing.length) problems.push(`${label}: ${mode}: closing a zoomed image started no view transition`);
    else if (closing[0].zoomedAtStart || (closing[0].scaleAtStart ?? 'none') !== 'none')
      problems.push(`${label}: ${mode}: the transition of closing starts from a zoomed image (scale ${closing[0].scaleAtStart})`);
    if (await dialog.evaluate((d) => d.open)) problems.push(`${label}: ${mode}: the Lightbox is still open after Escape`);
    // Opened again, the image is at fit.
    await tapper.click();
    await settled();
    await page.waitForTimeout(300);
    now = await read();
    if (now.marked || now.scale !== 1)
      problems.push(`${label}: ${mode}: the Lightbox opens again with a zoomed image (scale ${now.scale})`);
    await page.close();
  };
  await run(false);
  await run(true);
}

/** The `+` and `-` keys and the two buttons of the Lightbox zoom an image (M3, Desktop interaction, Zooming & panning: "Single-pointer control: Include dedicated + and - icon buttons", and "Support keyboard shortcuts";
 * plan `2026-12-02-0-19-9.md`, batch 9 step 4): one step, the double tap's (twice the fit size, or the image's own size when that is less), round the middle of the picture, which stays where it is; `-` and Zoom out go back to fit.
 * Zoom out is disabled at fit and Zoom in at the step, and a button that holds the focus when it is disabled hands it to the other one, so the keys still reach the dialog. A zoomed image leaves no gap in the track,
 * Ctrl or Cmd with the keys (the browser's own zoom) does nothing, and moving to another image puts the zoom and the buttons back. With reduced motion the zoom has no motion. 390 px uses a real touch for the buttons (a tap),
 * 1280 px a real mouse; the keys are the keyboard's. Chromium ignores a press during a view transition, so each press waits for the one before to end. */
async function checkLightboxZoomKeys(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox zoom keys and buttons${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    const setup = await openZoomableLightbox({ kind, width, height, rtl, reducedMotion, label });
    if (!setup) return;
    const { page, mode, touch, dialog, settled, read, first, start, expected, near } = setup;
    const zoomIn = dialog.locator('[data-lightbox-zoom-in]');
    const zoomOut = dialog.locator('[data-lightbox-zoom-out]');
    const closeButton = dialog.locator('[data-dialog-close]');
    const wait = () => page.waitForTimeout(reducedMotion ? 60 : 1200);
    const state = async () => ({ zoomIn: !(await zoomIn.isDisabled()), zoomOut: !(await zoomOut.isDisabled()) });
    const expectState = async (what, zoomInOn, zoomOutOn) => {
      const now = await state();
      if (now.zoomIn !== zoomInOn || now.zoomOut !== zoomOutOn)
        problems.push(
          `${label}: ${mode}: ${what}: Zoom in is ${now.zoomIn ? 'on' : 'disabled'} and Zoom out ${now.zoomOut ? 'on' : 'disabled'}, not ${zoomInOn ? 'on' : 'disabled'} and ${zoomOutOn ? 'on' : 'disabled'}`,
        );
    };
    // No gap: where the zoomed picture is larger than the track it covers it, and where it is not it stays inside it.
    const gaps = (r) => {
      const p = r.picture;
      const v = r.view;
      const slack = 2;
      const along = (start, size, viewStart, viewSize) =>
        size > viewSize + 1
          ? start <= viewStart + slack && start + size >= viewStart + viewSize - slack
          : start >= viewStart - slack && start + size <= viewStart + viewSize + slack;
      return !along(p.left, p.width, v.left, v.width) || !along(p.top, p.height, v.top, v.height);
    };
    const keyTo = async (key, what) => {
      await closeButton.focus();
      await page.keyboard.press(key);
      await wait();
      return read();
    };
    // The buttons: named, in the window, Zoom out disabled at fit.
    const names = await dialog.evaluate((d) => ({
      zoomIn: d.querySelector('[data-lightbox-zoom-in]')?.getAttribute('aria-label') ?? '',
      zoomOut: d.querySelector('[data-lightbox-zoom-out]')?.getAttribute('aria-label') ?? '',
    }));
    if (!names.zoomIn || !names.zoomOut || names.zoomIn === names.zoomOut)
      problems.push(`${label}: ${mode}: the zoom buttons' names are "${names.zoomIn}" and "${names.zoomOut}"`);
    for (const [name, button] of [
      ['Zoom in', zoomIn],
      ['Zoom out', zoomOut],
    ]) {
      const box = await button.boundingBox();
      if (!box || box.x < 0 || box.x + box.width > width || box.y < 0 || box.y + box.height > height)
        problems.push(`${label}: ${mode}: the ${name} button is not inside the window (${JSON.stringify(box)})`);
    }
    await expectState('at fit', true, false);
    // `-` at fit does nothing.
    let now = await keyTo('-', 'minus at fit');
    if (now.marked || now.scale !== 1) problems.push(`${label}: ${mode}: - at fit zoomed the image (scale ${now.scale})`);
    // The browser's own zoom keys are not ours.
    now = await keyTo('Control+Equal', 'Ctrl and plus');
    if (now.marked || now.scale !== 1) problems.push(`${label}: ${mode}: Ctrl and + zoomed the image (scale ${now.scale})`);
    // `+` zooms to the step, round the middle of the picture, which stays where it is.
    await closeButton.focus();
    await page.keyboard.press('+');
    if (reducedMotion) {
      const at = await read();
      if (!near(at.scale, expected, 0.02))
        problems.push(`${label}: ${mode}: the zoom is not at once (${at.scale} straight after +, not ${expected})`);
    } else await page.waitForTimeout(1200);
    now = await read();
    if (!now.marked || !near(now.scale, expected, 0.02))
      problems.push(`${label}: ${mode}: + zooms to ${now.scale}${now.marked ? '' : ' (not marked)'}, not ${expected}`);
    else {
      const was = { x: first.picture.left + first.picture.width / 2, y: first.picture.top + first.picture.height / 2 };
      const is = { x: now.picture.left + now.picture.width / 2, y: now.picture.top + now.picture.height / 2 };
      if (!near(was.x, is.x, 3) || !near(was.y, is.y, 3))
        problems.push(
          `${label}: ${mode}: the middle of the picture moved from ${Math.round(was.x)},${Math.round(was.y)} to ${Math.round(is.x)},${Math.round(is.y)} as + zoomed`,
        );
      if (gaps(now))
        problems.push(
          `${label}: ${mode}: + leaves a gap in the track (picture ${JSON.stringify(now.picture)}, track ${JSON.stringify(now.view)})`,
        );
    }
    await expectState('at the step', false, true);
    // `+` again, and `=` (the same key without Shift), do nothing more.
    const stepped = now;
    now = await keyTo('=', 'equal');
    if (!near(now.scale, stepped.scale, 0.02))
      problems.push(`${label}: ${mode}: = at the step went on to ${now.scale} from ${stepped.scale}`);
    // The numpad's minus goes back to fit.
    now = await keyTo('NumpadSubtract', 'numpad minus');
    if (now.marked || now.scale !== 1 || (now.translate !== '0px 0px' && now.translate !== 'none'))
      problems.push(`${label}: ${mode}: - did not zoom out (scale ${now.scale}, translate ${now.translate}, marked ${now.marked})`);
    await expectState('back at fit', true, false);
    // The buttons: Zoom in zooms to the step, and the focus it had goes to Zoom out, which is the one that works now.
    await zoomIn.focus();
    await page.keyboard.press('Enter');
    await wait();
    now = await read();
    if (!now.marked || !near(now.scale, expected, 0.02)) problems.push(`${label}: ${mode}: Zoom in zooms to ${now.scale}, not ${expected}`);
    else if (gaps(now)) problems.push(`${label}: ${mode}: Zoom in leaves a gap in the track`);
    await expectState('after Zoom in', false, true);
    let at = await page.evaluate(() => document.activeElement?.getAttribute('data-lightbox-zoom-out') !== null);
    if (!at) problems.push(`${label}: ${mode}: the focus did not go to Zoom out when Zoom in was disabled`);
    await page.keyboard.press('Enter');
    await wait();
    now = await read();
    if (now.marked || now.scale !== 1) problems.push(`${label}: ${mode}: Zoom out did not go back to fit (scale ${now.scale})`);
    await expectState('after Zoom out', true, false);
    at = await page.evaluate(() => document.activeElement?.getAttribute('data-lightbox-zoom-in') !== null);
    if (!at) problems.push(`${label}: ${mode}: the focus did not go to Zoom in when Zoom out was disabled`);
    // The pointer: a click or a tap on the buttons does the same.
    if (touch) await zoomIn.tap();
    else await zoomIn.click();
    await wait();
    now = await read();
    if (!now.marked || !near(now.scale, expected, 0.02))
      problems.push(`${label}: ${mode}: a ${touch ? 'tap' : 'click'} on Zoom in zooms to ${now.scale}, not ${expected}`);
    // A double tap or click, which also zooms out, keeps the buttons in step.
    if (touch) await zoomOut.tap();
    else await zoomOut.click();
    await wait();
    now = await read();
    if (now.marked || now.scale !== 1)
      problems.push(`${label}: ${mode}: a ${touch ? 'tap' : 'click'} on Zoom out did not go back to fit (scale ${now.scale})`);
    // Moving to another image puts the zoom and the buttons back.
    await keyTo('+', 'plus');
    await expectState('before moving', false, true);
    await closeButton.focus();
    await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
    await settled();
    now = await read();
    if (now.index !== start + 1) problems.push(`${label}: ${mode}: the key went to image ${now.index + 1}, not ${start + 2}`);
    if (now.zoomedImages || now.scale !== 1)
      problems.push(`${label}: ${mode}: the next image is zoomed (${now.zoomedImages} zoomed, scale ${now.scale})`);
    const next = await state();
    if (next.zoomOut) problems.push(`${label}: ${mode}: Zoom out is on at the next image, which is at fit`);
    await closeButton.focus();
    await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
    await settled();
    await page.close();
  };
  await run(false);
  await run(true);
}

/** A zoomed image of the Lightbox shows the largest copy of its `srcset` (plan `2026-12-02-0-19-9.md`, batch 9 step 5): the copy whose width is the zoom limit, the image's own size, so it is sharp and not the softer copy that fit
 * loaded; back at fit the normal copy is used again, with no new request for it. The image keeps the copy it shows until the large one is decoded (the large copy is held back 1.5 s here: until then `currentSrc` is the normal one, the
 * image is drawn and nothing blank or moved), and the swap changes neither the image's box nor its proportions. A move to another image and back leaves it at the normal copy. 390 px uses a real touch (a double tap), 1280 px a real
 * mouse at 1024 px: from 1200 px on, at a pixel ratio of 1, the browser already shows the 1600 px copy at fit, so there is nothing to sharpen there. An image with no larger copy than the one it shows (the demo's portraits, 640 px) is not tried: nothing changes on it. Chromium ignores a press during a view transition, so each press waits for the one before to end. */
async function checkLightboxZoomSharp(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox sharp zoom${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    // The image to try is one that shows a copy other than its largest at fit.
    const largestOf = (srcset) => {
      let largest = null;
      for (const candidate of srcset.split(',')) {
        const m = /^(\S+)\s+(\d+)w$/.exec(candidate.trim());
        if (m && (!largest || Number(m[2]) > largest.width)) largest = { url: m[1], width: Number(m[2]) };
      }
      return largest;
    };
    const named = (source, url) => source.endsWith(url.split('/').pop());
    const setup = await openZoomableLightbox({
      kind,
      width,
      height,
      rtl,
      reducedMotion,
      label,
      pick: (r) => {
        const largest = largestOf(r.fit.srcset);
        return !!largest && !named(r.fit.source, largest.url);
      },
    });
    if (!setup) return;
    const { page, mode, dialog, settled, read, first, start, spot, double } = setup;
    const largest = largestOf(first.fit.srcset);
    const file = largest.url.split('/').pop();
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    // The image in view: the copy it shows, whether it is drawn, its layout box and its proportions.
    const look = () =>
      dialog.evaluate((d) => {
        const track = d.querySelector('[data-lightbox-track]');
        const at = Math.round(Math.abs(track.scrollLeft) / (track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)));
        const image = track.children[at].querySelector('.mo-lightbox__image');
        return {
          source: image.currentSrc,
          srcset: image.getAttribute('srcset'),
          drawn: image.complete && image.naturalWidth > 0,
          box: [image.offsetWidth, image.offsetHeight],
          ratio: image.naturalWidth / image.naturalHeight,
        };
      });
    const until = (test, arg, ms = 6000) =>
      page.waitForFunction(test, arg, { timeout: ms }).then(
        () => true,
        () => false,
      );
    // The zoomed image shows the file / the Lightbox has no zoomed image (a function, not a string: the page's policy forbids evaluating one).
    const zoomedShows = () => (n) =>
      document.querySelector('dialog[data-lightbox][open] .mo-lightbox__image[data-zoomed]')?.currentSrc.endsWith(n) ?? false;
    const noneZoomed = () => !document.querySelector('dialog[data-lightbox][open] .mo-lightbox__image[data-zoomed]');
    const wait = () => page.waitForTimeout(reducedMotion ? 60 : 1200);
    const fitSource = first.fit.source;
    const fit = await look();
    if (!fit.drawn || named(fit.source, largest.url))
      problems.push(
        `${label}: ${mode}: at fit the image shows ${fit.source}, which is its largest copy or not drawn (${file} is the largest)`,
      );
    // The large copy is held back, so the image must keep the normal one until it is there.
    await page.route(`**/${file}*`, async (route) => {
      const response = await route.fetch();
      await new Promise((done) => setTimeout(done, 1500));
      await route.fulfill({ response });
    });
    const before = requests.length;
    await double(spot);
    await page.waitForTimeout(500);
    let now = await look();
    if (named(now.source, largest.url))
      problems.push(`${label}: ${mode}: the largest copy was shown before it was decoded (it is held back 1.5 s)`);
    if (!now.drawn) problems.push(`${label}: ${mode}: the image is blank while the largest copy loads`);
    if (!(await until(zoomedShows(), file)))
      problems.push(`${label}: ${mode}: the zoomed image never took the largest copy (${file}; it shows ${(await look()).source})`);
    await wait();
    now = await look();
    if (!now.drawn) problems.push(`${label}: ${mode}: the image is not drawn with the largest copy`);
    if (now.box[0] !== fit.box[0] || now.box[1] !== fit.box[1])
      problems.push(`${label}: ${mode}: taking the largest copy moved the image's layout box from ${fit.box} to ${now.box}`);
    if (Math.abs(now.ratio - fit.ratio) > 0.01)
      problems.push(`${label}: ${mode}: the largest copy has other proportions (${now.ratio.toFixed(3)}, not ${fit.ratio.toFixed(3)})`);
    // The zoom limit is the same with the large copy: the image's own size.
    const zoomed = await read();
    if (!zoomed.marked) problems.push(`${label}: ${mode}: the image is not zoomed`);
    // Back at fit: the copy it showed before.
    await double(spot);
    await wait();
    if (!(await until(noneZoomed))) problems.push(`${label}: ${mode}: the image did not go back to fit`);
    now = await look();
    if (!now.source.endsWith(fitSource.split('/').pop()))
      problems.push(`${label}: ${mode}: at fit again the image shows ${now.source}, not ${fitSource}`);
    if (!now.drawn) problems.push(`${label}: ${mode}: the image is blank at fit again`);
    // With the browser's cache back on (a route switches it off), going back to fit again asks for no new copy of the normal one.
    await page.unroute(`**/${file}*`);
    // One round to fill the cache, which the route kept off, and then the round that is measured.
    let asks = 0;
    for (const round of ['fill', 'measure']) {
      if (round === 'measure') await page.waitForTimeout(300);
      if (round === 'measure') asks = requests.length;
      await double(spot);
      await until(zoomedShows(), file);
      await page.waitForTimeout(300);
      if (round === 'fill') {
        await double(spot);
        await wait();
        await until(noneZoomed);
      }
    }
    await double(spot);
    await wait();
    await until(noneZoomed);
    now = await look();
    if (!now.source.endsWith(fitSource.split('/').pop()) || !now.drawn)
      problems.push(
        `${label}: ${mode}: at fit the second time the image shows ${now.source}${now.drawn ? '' : ' (not drawn)'}, not ${fitSource}`,
      );
    // The normal copy, which fit shows, is never asked for again (the large copy is counted at the end).
    const again = requests.slice(asks).filter((url) => url.endsWith(fitSource.split('/').pop()));
    if (again.length) problems.push(`${label}: ${mode}: going back to fit asked for the normal copy again: ${again.join(', ')}`);
    // Zoomed again the large copy is there at once (it is loaded), and a move to another image and back leaves the first at the normal copy.
    await double(spot);
    await until(zoomedShows(), file);
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
    await settled();
    await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
    await settled();
    const back = await read();
    now = await look();
    if (back.index !== start) problems.push(`${label}: ${mode}: the key went to image ${back.index + 1}, not ${start + 1}`);
    if (back.marked || !now.source.endsWith(fitSource.split('/').pop()))
      problems.push(`${label}: ${mode}: after moving away and back the image shows ${now.source}, not its normal copy`);
    // The large copy is kept while the Lightbox is open: zoomed in again after the move it is there at once, and over every zoom of this image it was asked for once.
    await double(spot);
    if (!(await until(zoomedShows(), file)))
      problems.push(`${label}: ${mode}: zoomed in again after a move the image never took the largest copy (${file})`);
    const asked = requests.slice(before).filter((url) => url.includes(`/${file}`)).length;
    if (asked !== 1)
      problems.push(`${label}: ${mode}: the largest copy ${file} was asked for ${asked} times while the Lightbox was open, not once`);
    await page.close();
  };
  await run(false);
  await run(true);
}

/** A drag pans a zoomed image of the Lightbox (M3, Desktop interaction, Zooming & panning: "People should be able to swipe, scroll, or click and drag to pan zoomed-in content"; plan `2026-12-02-0-19-9.md`, batch 9 step 2): the
 * image follows the pointer at once (no spring behind it), on the axes where it is larger than the track (on the other there is nothing to pan), and stops where its edge meets the track's, so no gap opens in the track. A drag does
 * not swipe to the next image (the track's count and scroll stay), does not scroll the page behind, starts no view transition and does not zoom out. Zooming out, and moving to another image, put the pan back to the middle; zooming in
 * again starts from where the zoom puts it. At fit a mouse drag moves nothing and a real touch swipe still moves to the next image. 390 px is a real touch (CDP touch events, since a swipe is the browser's own scroll), 1280 px a real
 * mouse, 390 px rtl is mirrored. A press during a view transition is lost by Chromium, so each press waits for the one before to end. */
async function checkLightboxPan(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox pan${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    const setup = await openZoomableLightbox({ kind, width, height, rtl, reducedMotion, label });
    if (!setup) return;
    const { page, mode, touch, dialog, settled, read, first, start, spot, double } = setup;
    const track = dialog.locator('[data-lightbox-track]');
    const cdp = touch ? await page.context().newCDPSession(page) : null;
    const state = async () => ({
      scroll: await track.evaluate((t) => t.scrollLeft),
      page: await page.evaluate(() => Math.round(window.scrollY + document.scrollingElement.scrollTop)),
      transitions: await page.evaluate(() => window.__moTransitions.length),
    });
    const near = (a, b, within = 1.5) => Math.abs(a - b) <= within;
    const centre = { x: first.view.left + first.view.width / 2, y: first.view.top + first.view.height / 2 };
    // One drag by (dx, dy) from `from`: the pointer goes down, moves in steps, is read while it is still down (the image must follow it at once) and goes up.
    const drag = async (from, dx, dy) => {
      const steps = 8;
      const point = (i) => ({ x: from.x + (dx * i) / steps, y: from.y + (dy * i) / steps });
      const send = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] });
      if (touch) await send('touchStart', from);
      else {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
      }
      for (let i = 1; i <= steps; i++) {
        if (touch) await send('touchMove', point(i));
        else await page.mouse.move(point(i).x, point(i).y);
        await page.waitForTimeout(16);
      }
      const during = await read();
      if (touch) await send('touchEnd');
      else await page.mouse.up();
      await page.waitForTimeout(200);
      return { during, after: await read() };
    };
    // At fit: a mouse drag moves nothing; a real touch swipe still moves to the next image (the track's scroll is off only while an image is zoomed).
    const before = await state();
    if (touch) {
      const sign = rtl ? 1 : -1;
      await drag(centre, sign * first.view.width * 0.6, 0);
      await page.waitForTimeout(900);
      const swiped = await read();
      if (swiped.index !== start + 1)
        problems.push(
          `${label}: ${mode}: a touch swipe at fit went to image ${swiped.index + 1}, not ${start + 2}: the zoom's guard must not hold at fit`,
        );
      await dialog.locator('[data-dialog-close]').focus();
      await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
      await settled();
      await page.waitForTimeout(1500);
      if ((await read()).index !== start) problems.push(`${label}: ${mode}: the key did not go back to the first image after the swipe`);
    } else {
      const { after } = await drag(centre, 120, 60);
      if (!near(after.box.left, first.box.left) || !near(after.box.top, first.box.top))
        problems.push(
          `${label}: ${mode}: a drag at fit moved the image (${Math.round(first.box.left)},${Math.round(first.box.top)} to ${Math.round(after.box.left)},${Math.round(after.box.top)})`,
        );
      if (after.marked) problems.push(`${label}: ${mode}: a drag at fit zoomed the image`);
    }
    await page.waitForTimeout(300);
    // Zoom in and see which axes can be panned: the ones where the zoomed image is larger than the track.
    await double(spot);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    const z = await read();
    if (!z.marked) {
      problems.push(`${label}: ${mode}: the image did not zoom, so it cannot be panned`);
      return page.close();
    }
    const px = z.picture.width > z.view.width + 1;
    const py = z.picture.height > z.view.height + 1;
    if (!px && !py) {
      problems.push(
        `${label}: ${mode}: the zoomed image (${Math.round(z.picture.width)}x${Math.round(z.picture.height)}) is not larger than the track (${Math.round(z.view.width)}x${Math.round(z.view.height)}) on either axis, so nothing can be panned`,
      );
      return page.close();
    }
    const base = await state();
    // No gap opens inside the track on a side where the zoom left none.
    const noGap = (at, r) => {
      if (px && z.picture.left <= z.view.left + 1 && r.picture.left > r.view.left + 1.5)
        problems.push(`${label}: ${mode}: ${at}: a gap of ${Math.round(r.picture.left - r.view.left)} px opens at the start of the track`);
      if (
        px &&
        z.picture.left + z.picture.width >= z.view.left + z.view.width - 1 &&
        r.picture.left + r.picture.width < r.view.left + r.view.width - 1.5
      )
        problems.push(`${label}: ${mode}: ${at}: a gap opens at the end of the track`);
      if (py && z.picture.top <= z.view.top + 1 && r.picture.top > r.view.top + 1.5)
        problems.push(`${label}: ${mode}: ${at}: a gap of ${Math.round(r.picture.top - r.view.top)} px opens at the top of the track`);
      if (
        py &&
        z.picture.top + z.picture.height >= z.view.top + z.view.height - 1 &&
        r.picture.top + r.picture.height < r.view.top + r.view.height - 1.5
      )
        problems.push(`${label}: ${mode}: a gap opens at the bottom of the track`);
    };
    // Nothing else moves: the image stays zoomed at the same size, the track does not scroll (no swipe to the next image), the page behind does not scroll, no transition starts.
    const still = async (at) => {
      const now = await state();
      const r = await read();
      if (!r.marked || r.index !== start || !near(r.scale, z.scale, 0.02))
        problems.push(
          `${label}: ${mode}: ${at}: the image is no longer the one zoomed (image ${r.index + 1}, zoomed ${r.marked}, scale ${r.scale}, was ${z.scale})`,
        );
      if (now.scroll !== base.scroll)
        problems.push(
          `${label}: ${mode}: ${at}: the track scrolled from ${base.scroll} to ${now.scroll} (a pan must not swipe to the next image)`,
        );
      if (now.page !== base.page) problems.push(`${label}: ${mode}: ${at}: the page behind scrolled from ${base.page} to ${now.page}`);
      if (now.transitions !== base.transitions) problems.push(`${label}: ${mode}: ${at}: a view transition started`);
    };
    // A small drag in both directions: the image follows by the same distance on the axes it can pan and does not move on the other.
    const room = (side, axis) => {
      const [low, high] =
        axis === 'x'
          ? [z.picture.left - z.view.left, z.picture.left + z.picture.width - (z.view.left + z.view.width)]
          : [z.picture.top - z.view.top, z.picture.top + z.picture.height - (z.view.top + z.view.height)];
      return side > 0 ? -low : high;
    };
    const stepX = px ? (room(-1, 'x') >= 30 ? -30 : 30) : 30;
    const stepY = py ? (room(-1, 'y') >= 30 ? -30 : 30) : 30;
    const small = await drag(centre, stepX, stepY);
    const want = { left: z.box.left + (px ? stepX : 0), top: z.box.top + (py ? stepY : 0) };
    if (!near(small.during.box.left, want.left) || !near(small.during.box.top, want.top))
      problems.push(
        `${label}: ${mode}: while the pointer is down the image is at ${Math.round(small.during.box.left)},${Math.round(small.during.box.top)}, not ${Math.round(want.left)},${Math.round(want.top)} (a drag of ${stepX},${stepY}; pannable x ${px}, y ${py})`,
      );
    if (!near(small.after.box.left, want.left) || !near(small.after.box.top, want.top))
      problems.push(
        `${label}: ${mode}: after the drag the image is at ${Math.round(small.after.box.left)},${Math.round(small.after.box.top)}, not ${Math.round(want.left)},${Math.round(want.top)}`,
      );
    if (!px && !near(small.after.box.left, z.box.left))
      problems.push(`${label}: ${mode}: the image moved along an axis where it is not larger than the track`);
    if (!py && !near(small.after.box.top, z.box.top))
      problems.push(`${label}: ${mode}: the image moved along an axis where it is not larger than the track`);
    noGap('a small drag', small.after);
    await still('a small drag');
    // A long drag a few times in each direction: the image stops at the edge of the track, with no gap, and is not moved on past it.
    const push = async (sx, sy) => {
      let last = null;
      for (let i = 0; i < 8; i++) last = (await drag(centre, sx * z.view.width * 0.35, sy * z.view.height * 0.35)).after;
      return last;
    };
    for (const [name, sx, sy] of [
      ['towards the start', 1, 1],
      ['towards the end', -1, -1],
    ]) {
      const edge = await push(sx, sy);
      noGap(`a long drag ${name}`, edge);
      if (px) {
        const expected =
          sx > 0
            ? Math.max(edge.view.left, z.picture.left)
            : Math.min(edge.view.left + edge.view.width, z.picture.left + z.picture.width) - edge.picture.width;
        if (!near(edge.picture.left, expected, 2))
          problems.push(
            `${label}: ${mode}: a long drag ${name} stops with the image at ${Math.round(edge.picture.left)}, not at ${Math.round(expected)} (the edge of the track)`,
          );
      }
      if (py) {
        const expected =
          sy > 0
            ? Math.max(edge.view.top, z.picture.top)
            : Math.min(edge.view.top + edge.view.height, z.picture.top + z.picture.height) - edge.picture.height;
        if (!near(edge.picture.top, expected, 2))
          problems.push(
            `${label}: ${mode}: a long drag ${name} stops with the image at ${Math.round(edge.picture.top)}, not at ${Math.round(expected)} (the edge of the track)`,
          );
      }
      await still(`a long drag ${name}`);
    }
    // Zoomed out by a double tap or click, the image is at fit with no pan left; zoomed in again it starts where the zoom puts it, not where the pan left it.
    await double(centre);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    let now = await read();
    if (
      now.marked ||
      now.scale !== 1 ||
      now.translate !== 'none' ||
      !near(now.box.left, first.box.left) ||
      !near(now.box.top, first.box.top)
    )
      problems.push(
        `${label}: ${mode}: zoomed out the image is not at fit (zoomed ${now.marked}, scale ${now.scale}, translate ${now.translate}, at ${Math.round(now.box.left)},${Math.round(now.box.top)}, not ${Math.round(first.box.left)},${Math.round(first.box.top)})`,
      );
    await double(spot);
    await page.waitForTimeout(reducedMotion ? 60 : 1200);
    now = await read();
    if (!near(now.box.left, z.box.left) || !near(now.box.top, z.box.top))
      problems.push(
        `${label}: ${mode}: zoomed in again the image is at ${Math.round(now.box.left)},${Math.round(now.box.top)}, not where the zoom puts it (${Math.round(z.box.left)},${Math.round(z.box.top)})`,
      );
    // Panned, then moved to another image and back: both are at fit with no pan.
    await drag(centre, stepX, stepY);
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
    await settled();
    await page.waitForTimeout(1500);
    now = await read();
    if (now.index !== start + 1 || now.zoomedImages || now.scale !== 1 || now.translate !== 'none')
      problems.push(
        `${label}: ${mode}: the next image after a pan is not at fit (image ${now.index + 1}, ${now.zoomedImages} zoomed, scale ${now.scale}, translate ${now.translate})`,
      );
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
    await settled();
    await page.waitForTimeout(1500);
    now = await read();
    if (
      now.index !== start ||
      now.zoomedImages ||
      now.scale !== 1 ||
      now.translate !== 'none' ||
      !near(now.box.left, first.box.left) ||
      !near(now.box.top, first.box.top)
    )
      problems.push(
        `${label}: ${mode}: back at the panned image it is not at fit (image ${now.index + 1}, ${now.zoomedImages} zoomed, scale ${now.scale}, translate ${now.translate})`,
      );
    void before;
    await page.close();
  };
  await run(false);
  await run(true);
}

// One pinch about `c`, from the fingers `span` apart to `to` apart (a touch screen), or the same change of zoom by the wheel (a touchpad), read while it is still going on and after it ends.
async function pinchGesture({ page, cdp, touch, read, spring }, c, span, to) {
  const steps = 10;
  const spanAt = (i) => span + ((to - span) * i) / steps;
  if (touch) {
    const points = (i) => [
      { x: c.x - spanAt(i) / 2, y: c.y, id: 1 },
      { x: c.x + spanAt(i) / 2, y: c.y, id: 2 },
    ];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(0) });
    for (let i = 1; i <= steps; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(i) });
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(40);
    const during = await read();
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(spring);
    return { during, after: await read() };
  }
  await page.mouse.move(c.x, c.y);
  await page.keyboard.down('Control');
  for (let i = 1; i <= steps; i++) {
    await page.mouse.wheel(0, -100 * Math.log(spanAt(i) / spanAt(i - 1)));
    await page.waitForTimeout(16);
  }
  await page.keyboard.up('Control');
  await page.waitForTimeout(40);
  const during = await read();
  await page.waitForTimeout(spring);
  return { during, after: await read() };
}

// Where the picture (the image as it is drawn in its box: bars are not the image) goes when the zoom is `ratio` times larger about `c`: the point of the picture nearest `c` stays where it is (under `c` when `c` is on the picture; a centre on the bars does not make the picture jump), then the picture is kept so it leaves no gap in the track (the test's own model).
function zoomedPicture(box, c, ratio, view) {
  const axis = (start, size, at, viewStart, viewSize) => {
    const anchor = Math.min(start + size, Math.max(start, at));
    const next = size * ratio;
    const raw = anchor - ((anchor - start) / size) * next;
    const low = next >= viewSize ? viewStart + viewSize - next : viewStart;
    const high = next >= viewSize ? viewStart : viewStart + viewSize - next;
    return { start: Math.min(high, Math.max(low, raw)), size: next };
  };
  const x = axis(box.left, box.width, c.x, view.left, view.width);
  const y = axis(box.top, box.height, c.y, view.top, view.height);
  return { left: x.start, top: y.start, width: x.size, height: y.size };
}

/** A pinch zooms an image of the Lightbox round the centre of the pinch (M3, Gestures, Pinch: "People can scale surfaces"; plan `2026-12-02-0-19-9.md`, batch 9 step 3): two fingers on a touch screen (390 px: CDP touch events with two
 * touch points) and a touchpad (1280 px: `wheel` events with `ctrlKey`, which is how Chromium reports a touchpad's pinch, with the real mouse's Control held). The image follows the pinch at once (no spring behind it), the point under the
 * centre of the pinch stays under it, the zoom stops at the image's own size (the limit of the double tap, without its 2x cap) and the image never leaves a gap in the track: pinching in about the far side of an image that was grown
 * about the near side must not open one (the clamp, `pinchPan`: without it this unit fails). A pinch does not swipe to the next image, does not scroll the page behind and starts no view transition; the browser takes no touch for itself
 * while the image is zoomed (`touch-action: none`) and none of the pinch at fit (`pan-x`). A pinch in below fit puts the image back at the middle; moving to another image puts the zoom back to fit. */
async function checkLightboxPinch(kind, width, height, rtl) {
  const label = `${width}px ${kind} lightbox pinch${rtl ? ' (right to left)' : ''}`;
  const run = async (reducedMotion) => {
    const setup = await openZoomableLightbox({ kind, width, height, rtl, reducedMotion, label });
    if (!setup) return;
    const { page, mode, touch, dialog, settled, read, first, start, limit, spot } = setup;
    const track = dialog.locator('[data-lightbox-track]');
    const cdp = touch ? await page.context().newCDPSession(page) : null;
    const state = async () => ({
      scroll: await track.evaluate((t) => t.scrollLeft),
      page: await page.evaluate(() => Math.round(window.scrollY + document.scrollingElement.scrollTop)),
      transitions: await page.evaluate(() => window.__moTransitions.length),
    });
    const near = (a, b, within = 2.5) => Math.abs(a - b) <= within;
    const spring = reducedMotion ? 100 : 1500;
    const base = await state();
    // The image at fit as it is now (the Lightbox has settled since it was first read).
    const fit = await read();
    const touchAction = () => track.evaluate((t) => getComputedStyle(t).touchAction);
    const pinch = (c, span, to) => pinchGesture({ page, cdp, touch, read, spring }, c, span, to);
    const model = zoomedPicture;
    const noGap = (at, r) => {
      const side = (start, size, viewStart, viewSize, name) => {
        if (
          size > viewSize
            ? start > viewStart + 1.5 || start + size < viewStart + viewSize - 1.5
            : start < viewStart - 1.5 || start + size > viewStart + viewSize + 1.5
        )
          problems.push(
            `${label}: ${mode}: ${at}: the image leaves a gap at the ${name} (${Math.round(start)} to ${Math.round(start + size)}, the track ${Math.round(viewStart)} to ${Math.round(viewStart + viewSize)})`,
          );
      };
      side(r.picture.left, r.picture.width, r.view.left, r.view.width, 'sides of the track');
      side(r.picture.top, r.picture.height, r.view.top, r.view.height, 'top and bottom of the track');
    };
    const still = async (at) => {
      const now = await state();
      const r = await read();
      if (r.index !== start)
        problems.push(`${label}: ${mode}: ${at}: the image in view is ${r.index + 1}, not ${start + 1} (a pinch must not swipe)`);
      if (now.scroll !== base.scroll) problems.push(`${label}: ${mode}: ${at}: the track scrolled from ${base.scroll} to ${now.scroll}`);
      if (now.page !== base.page) problems.push(`${label}: ${mode}: ${at}: the page behind scrolled from ${base.page} to ${now.page}`);
      if (now.transitions !== base.transitions) problems.push(`${label}: ${mode}: ${at}: a view transition started`);
    };
    const compare = (at, r, want) => {
      for (const [name, got, expected] of [
        ['left', r.picture.left, want.left],
        ['top', r.picture.top, want.top],
        ['width', r.picture.width, want.width],
        ['height', r.picture.height, want.height],
      ])
        if (!near(got, expected))
          problems.push(
            `${label}: ${mode}: ${at}: the image's ${name} is ${Math.round(got)}, not ${Math.round(expected)} (the point under the centre of the pinch must stay under it; track ${Math.round(r.view.top)} to ${Math.round(r.view.top + r.view.height)}, image ${Math.round(r.box.top)} to ${Math.round(r.box.top + r.box.height)}, was ${Math.round(fit.box.top)} to ${Math.round(fit.box.top + fit.box.height)}, ratio ${ratio.toFixed(2)})`,
          );
    };

    // At fit the browser takes only a swipe along the track.
    if ((await touchAction()) !== 'pan-x')
      problems.push(`${label}: ${mode}: at fit the track's touch-action is ${await touchAction()}, not pan-x`);

    // 1. Pinch out about a point that is not the middle: the zoom is the ratio of the fingers' distance, the point under the centre stays under it.
    const ratio = Math.min(2, limit);
    const span = 60;
    let { during, after } = await pinch(spot, span, span * ratio);
    if (!during.marked) {
      problems.push(`${label}: ${mode}: a pinch out did not zoom the image`);
      return page.close();
    }
    compare('a pinch out, while it goes on', during, model(fit.picture, spot, ratio, fit.view));
    compare('a pinch out, after it', after, model(fit.picture, spot, ratio, fit.view));
    if (!near(during.scale, ratio, 0.03)) problems.push(`${label}: ${mode}: a pinch out by ${ratio.toFixed(2)} zoomed to ${during.scale}`);
    if ((await touchAction()) !== 'none')
      problems.push(`${label}: ${mode}: zoomed, the track's touch-action is ${await touchAction()}, not none`);
    noGap('a pinch out', after);
    await still('a pinch out');
    const grown = after;

    // 2. Pinch in about the far corner of the track: the image grown about the near side must not leave a gap there.
    const corner = { x: grown.view.left + grown.view.width - 80, y: grown.view.top + grown.view.height - 80 };
    const smaller = 1 + (ratio - 1) / 2;
    ({ during, after } = await pinch(corner, 100, (100 * smaller) / ratio));
    compare('a pinch in about the far side, while it goes on', during, model(grown.picture, corner, smaller / ratio, grown.view));
    noGap('a pinch in about the far side, while it goes on', during);
    noGap('a pinch in about the far side', after);
    if (!near(after.scale, smaller, 0.03))
      problems.push(`${label}: ${mode}: a pinch in to ${smaller.toFixed(2)} left the zoom at ${after.scale}`);
    await still('a pinch in');

    // 3. Pinch out far beyond the image's own size: the zoom stops at the limit, and no gap opens.
    const centre = { x: after.view.left + after.view.width / 2, y: after.view.top + after.view.height / 2 };
    ({ after } = await pinch(centre, 40, 40 * limit * 3));
    if (!near(after.scale, limit, 0.03))
      problems.push(`${label}: ${mode}: a pinch far out zoomed to ${after.scale}, not to the image's own size (${limit.toFixed(2)} times)`);
    noGap('a pinch far out', after);
    await still('a pinch far out');

    // 4. Pinch in below fit: the image goes back to the middle, at fit.
    ({ after } = await pinch(centre, 280, 20));
    if (
      after.marked ||
      after.scale !== 1 ||
      after.translate !== 'none' ||
      !near(after.box.left, fit.box.left) ||
      !near(after.box.top, fit.box.top)
    )
      problems.push(
        `${label}: ${mode}: pinched in below fit the image is not at the middle at fit (zoomed ${after.marked}, scale ${after.scale}, translate ${after.translate}, at ${Math.round(after.box.left)},${Math.round(after.box.top)}, not ${Math.round(fit.box.left)},${Math.round(fit.box.top)})`,
      );
    await still('a pinch below fit');

    // 5. A zoom by a pinch goes back to fit when the image changes.
    await pinch(spot, span, span * ratio);
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
    await settled();
    await page.waitForTimeout(1500);
    let now = await read();
    if (now.index !== start + 1 || now.zoomedImages || now.scale !== 1 || now.translate !== 'none')
      problems.push(
        `${label}: ${mode}: the next image after a pinch is not at fit (image ${now.index + 1}, ${now.zoomedImages} zoomed, scale ${now.scale}, translate ${now.translate})`,
      );
    await dialog.locator('[data-dialog-close]').focus();
    await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
    await settled();
    await page.waitForTimeout(1500);
    now = await read();
    if (now.index !== start || now.zoomedImages || now.scale !== 1 || now.translate !== 'none')
      problems.push(
        `${label}: ${mode}: back at the pinched image it is not at fit (image ${now.index + 1}, ${now.zoomedImages} zoomed, scale ${now.scale}, translate ${now.translate})`,
      );
    await page.close();
  };
  await run(false);
  await run(true);
}

/** A portrait image zooms as well as a landscape one (batch 9, step 3, the bug of portrait images: a double tap, a double click and a pinch did nothing on them): an image is drawn inside its box with `object-fit: contain`, so
 * a portrait image in a box as wide as the window has bars at its sides, and the zoom's limit (the image's own size over the size it is shown at) is the picture's, not the box's. Measured on the box the portrait image of the Image
 * grid (`andromeda-portrait.webp`, 640 px wide copy, shown 507 px wide in a box 640 px wide) had a limit of 1 and did not zoom. Each shape, one portrait and one landscape image of the first Image grid of the Blocks page, is
 * zoomed by a double click (a double tap at 390 px, where the pixel ratio is 1 so that the image's largest copy is larger than the picture), which grows it to `min(2, limit)` round the point tapped, which stays under the pointer;
 * by a pinch (a touchpad's, or two touches at 390 px) about a point, to the same place as the pinch's model; and by a pinch far out, which stops at the limit, and leaves no gap. The picture and its limit are worked out by the check
 * itself, from the image's own proportions, never read from the code it tests. */
async function checkLightboxPortrait(width, height) {
  const shapes = [
    ['portrait', (r) => r.picture.height > r.picture.width],
    ['landscape', (r) => r.picture.width > r.picture.height],
  ];
  for (const [shape, pick] of shapes) {
    const label = `${width}px lightbox zoom of a ${shape} image`;
    const setup = await openZoomableLightbox({ kind: 'imagegrid', width, height, label, ratio: 1, pick, scan: 12 });
    if (!setup) continue;
    const { page, mode, touch, read, first, limit, expected, spot, double } = setup;
    const near = (a, b, within = 2.5) => Math.abs(a - b) <= within;
    const cdp = touch ? await page.context().newCDPSession(page) : null;
    const spring = 1500;
    // The image at fit as it is now: the Lightbox has settled since it was first read.
    const fit = await read();
    const pinch = (c, span, to) => pinchGesture({ page, cdp, touch, read, spring }, c, span, to);
    const gap = (at, r) => {
      const side = (start, size, viewStart, viewSize, name) => {
        if (
          size > viewSize
            ? start > viewStart + 1.5 || start + size < viewStart + viewSize - 1.5
            : start < viewStart - 1.5 || start + size > viewStart + viewSize + 1.5
        )
          problems.push(
            `${label}: ${at}: the picture leaves a gap at the ${name} (${Math.round(start)} to ${Math.round(start + size)}, the track ${Math.round(viewStart)} to ${Math.round(viewStart + viewSize)})`,
          );
      };
      side(r.picture.left, r.picture.width, r.view.left, r.view.width, 'sides of the track');
      side(r.picture.top, r.picture.height, r.view.top, r.view.height, 'top and bottom of the track');
    };
    const shown = `${shape} picture ${Math.round(first.picture.width)}x${Math.round(first.picture.height)} in a box ${Math.round(first.box.width)}x${Math.round(first.box.height)}, copy ${first.fit.natural} px at ${first.fit.ratio}x, limit ${limit.toFixed(2)}`;

    // 1. A double click or tap zooms to `min(2, limit)` round the point tapped, and the next one puts the image back.
    await double(spot);
    await page.waitForTimeout(spring);
    let now = await read();
    if (!now.marked) {
      problems.push(`${label}: ${mode}: a double ${touch ? 'tap' : 'click'} does not zoom the image (${shown})`);
      await page.close();
      continue;
    }
    if (!near(now.scale, expected, 0.03))
      problems.push(`${label}: ${mode}: a double ${touch ? 'tap' : 'click'} zooms to ${now.scale}, not ${expected.toFixed(2)} (${shown})`);
    const fx = (spot.x - fit.picture.left) / fit.picture.width;
    const fy = (spot.y - fit.picture.top) / fit.picture.height;
    if (!near(now.picture.left + fx * now.picture.width, spot.x, 2.5) || !near(now.picture.top + fy * now.picture.height, spot.y, 2.5))
      problems.push(
        `${label}: ${mode}: the point tapped moved from ${Math.round(spot.x)},${Math.round(spot.y)} to ${Math.round(now.picture.left + fx * now.picture.width)},${Math.round(now.picture.top + fy * now.picture.height)}`,
      );
    await double(spot);
    await page.waitForTimeout(spring);
    now = await read();
    if (now.marked || now.scale !== 1)
      problems.push(
        `${label}: ${mode}: a second double ${touch ? 'tap' : 'click'} does not put the image back (zoomed ${now.marked}, scale ${now.scale})`,
      );

    // 2. A pinch about the same point: the picture goes where the pinch's model says, the point under the centre stays under it.
    const wanted = Math.min(2, limit);
    const span = 60;
    let result = await pinch(spot, span, span * wanted);
    if (!result.during.marked) {
      problems.push(`${label}: ${mode}: a pinch out does not zoom the image (${shown})`);
      await page.close();
      continue;
    }
    const model = zoomedPicture(fit.picture, spot, wanted, fit.view);
    for (const [name, got, want] of [
      ['left', result.after.picture.left, model.left],
      ['top', result.after.picture.top, model.top],
      ['width', result.after.picture.width, model.width],
      ['height', result.after.picture.height, model.height],
    ])
      if (!near(got, want, 2.5))
        problems.push(
          `${label}: ${mode}: after a pinch out the picture's ${name} is ${Math.round(got)}, not ${Math.round(want)} (${shown})`,
        );
    if (!near(result.during.scale, wanted, 0.03))
      problems.push(`${label}: ${mode}: a pinch out by ${wanted.toFixed(2)} zoomed to ${result.during.scale} (${shown})`);
    gap('a pinch out', result.after);

    // 3. A pinch far out stops at the limit, which is the picture's, and leaves no gap; a pinch far in puts the image back at fit.
    const centre = { x: result.after.view.left + result.after.view.width / 2, y: result.after.view.top + result.after.view.height / 2 };
    result = await pinch(centre, 40, 40 * limit * 3);
    if (!near(result.after.scale, limit, 0.03))
      problems.push(
        `${label}: ${mode}: a pinch far out zoomed to ${result.after.scale}, not to the image's own size (${limit.toFixed(2)} times, ${shown})`,
      );
    gap('a pinch far out', result.after);
    result = await pinch(centre, 280, 20);
    if (
      result.after.marked ||
      result.after.scale !== 1 ||
      !near(result.after.box.left, fit.box.left) ||
      !near(result.after.box.top, fit.box.top)
    )
      problems.push(
        `${label}: ${mode}: pinched in below fit the image is not at the middle at fit (zoomed ${result.after.marked}, scale ${result.after.scale}, at ${Math.round(result.after.box.left)},${Math.round(result.after.box.top)}, not ${Math.round(fit.box.left)},${Math.round(fit.box.top)})`,
      );
    await page.close();
  }
}

/** The Show all page slides (M3, Transition patterns, *Forward and backward*: "A horizontal sliding motion indicates moving forward or backward between screens"; plan `2026-12-01-carousel-show-all-page.md`, 4, and
 * `2026-12-01-page-transitions.md`, table row 4): it opens as a `forward` view transition and Back (the phone's, the browser's, and its back arrow) closes it as `backward`, the new page coming in from the
 * inline end (the inline start in right to left text) and the old one going out the other way, both on the same slow spatial spring and with the same length, so they move as one group (M3, Applying transitions,
 * *Unified direction*), and a quick fade at the same time. With reduced motion nothing slides: only opacity changes (M3: "Use subtle fades instead of intense sliding or scaling animations").
 * Chromium blocks clicks for the whole view transition, so each click waits for the one before to end. */
async function checkCarouselShowAllSlide(width, height, rtl) {
  const label = `${width}px carousel show all slide${rtl ? ' (right to left)' : ''}`;
  const SETTLE = 2500;
  const run = async (reducedMotion) => {
    const mode = reducedMotion ? 'reduced motion' : 'motion';
    const page = await browser.newPage({
      viewport: { width, height },
      locale: 'en-US',
      reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    if (rtl)
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const res = await route.fetch();
        await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
      });
    if (!(await onTestPage(page, label))) return page.close();
    await page.waitForTimeout(800);
    // Records every view transition of the document: its types, and once it is ready the animations of its pseudo-elements.
    await page.evaluate(() => {
      window.__moTransitions = [];
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = (options) => {
        const transition = start(options);
        const entry = { types: [...transition.types], animations: [], ready: false };
        window.__moTransitions.push(entry);
        transition.ready
          .then(
            () => {
              entry.animations = document
                .getAnimations()
                .filter((a) => a.effect?.pseudoElement?.startsWith('::view-transition-') && !a.effect.pseudoElement.includes('group'))
                .map((a) => {
                  const frames = a.effect.getKeyframes();
                  return {
                    at: a.effect.pseudoElement,
                    name: a.animationName,
                    duration: a.effect.getComputedTiming().duration,
                    properties: [
                      ...new Set(
                        frames
                          .flatMap((f) => Object.keys(f))
                          .filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)),
                      ),
                    ].sort(),
                    start: frames[0]?.transform ?? null,
                  };
                });
            },
            () => {},
          )
          .catch((e) => (entry.error = String(e)));
        return transition;
      };
    });
    const block = page.locator('[data-carousel-block]:has([data-carousel-show-all])').first();
    await block.scrollIntoViewIfNeeded();
    const transitions = () => page.evaluate(() => window.__moTransitions);
    // The transition at `index`, once the browser has made its snapshot and its animations run (a large page takes a while).
    const readyTransition = async (index) => {
      await page.waitForFunction((i) => window.__moTransitions[i]?.ready, index, { timeout: 5000 }).catch(() => {});
      return (await transitions())[index];
    };
    const judge = (at, entry, type, from) => {
      if (entry.error) problems.push(`${label}: ${mode}: ${at}: reading the animations failed: ${entry.error}`);
      const slides = entry.animations.filter((a) => a.properties.includes('transform'));
      if (entry.types.join() !== type)
        problems.push(`${label}: ${mode}: ${at} is a view transition of the type ${JSON.stringify(entry.types)}, not ${type}`);
      if (reducedMotion) {
        if (slides.length) problems.push(`${label}: ${mode}: ${at} slides with reduced motion (${slides.map((a) => a.name).join(', ')})`);
        const faded = entry.animations.filter((a) => a.properties.join() === 'opacity');
        if (faded.length < 2)
          problems.push(
            `${label}: ${mode}: ${at} fades the old and the new page in and out with reduced motion (${JSON.stringify(entry.animations)})`,
          );
        return;
      }
      const newer = slides.find((a) => a.at === '::view-transition-new(root)');
      const older = slides.find((a) => a.at === '::view-transition-old(root)');
      if (!newer || !older)
        return problems.push(`${label}: ${mode}: ${at} does not slide both the new and the old page (${JSON.stringify(entry.animations)})`);
      if (newer.duration !== older.duration)
        problems.push(`${label}: ${mode}: ${at}: the two pages slide for ${older.duration} and ${newer.duration} ms, not as one group`);
      // Forward: the new page comes from the inline end (right, left in right to left), Back: from the inline start. The old page's own start is none.
      const side = (from === 'end') === !rtl ? 1 : -1;
      const x = Number.parseFloat(newer.start?.match(/translateX\((-?[\d.]+)px\)/)?.[1] ?? 'NaN');
      if (!(Math.sign(x) === side))
        problems.push(`${label}: ${mode}: ${at}: the new page starts at ${newer.start}, not from the inline ${from}`);
      if (!entry.animations.some((a) => a.properties.join() === 'opacity'))
        problems.push(`${label}: ${mode}: ${at} has no quick fade with the slide`);
      if (entry.animations.some((a) => a.properties.some((p) => !['opacity', 'transform'].includes(p))))
        problems.push(`${label}: ${mode}: ${at} animates more than opacity and transform (${JSON.stringify(entry.animations)})`);
    };
    // Open by `Show all` (or the header's arrow), close by the browser's Back, then again and close by the page's own back arrow.
    for (const closeBy of ['Back', 'the back arrow']) {
      const before = (await transitions()).length;
      await block.locator('[data-carousel-show-all]').first().click();
      const opened = await readyTransition(before);
      if (!opened) {
        problems.push(`${label}: ${mode}: opening the Show all page started no view transition`);
        break;
      }
      judge('opening', opened, 'forward', 'end');
      await page.waitForTimeout(SETTLE);
      if (!(await block.evaluate((el) => el.hasAttribute('data-view'))))
        problems.push(`${label}: ${mode}: the Show all page is not open after its transition`);
      if (closeBy === 'Back') await page.goBack();
      else await block.locator('[data-carousel-back]').click();
      const closed = await readyTransition(before + 1);
      if (!closed) {
        problems.push(`${label}: ${mode}: closing the Show all page by ${closeBy} started no view transition`);
        break;
      }
      judge(`closing by ${closeBy}`, closed, 'backward', 'start');
      await page.waitForTimeout(SETTLE);
      if (await block.evaluate((el) => el.hasAttribute('data-view')))
        problems.push(`${label}: ${mode}: the Show all page is still open after ${closeBy}`);
    }
    await page.close();
  };
  await run(false);
  await run(true);
}

/** `Show all` (or the header's arrow) opens the Show all page, the items of every layout in the theme's grid, each a sensible size (QA #1330, test 4: at 840 and 1280 px Multi-browse, Hero and Full-screen items collapsed to 24 x 16 px).
 * Every carousel block on the Blocks page that has a `Show all` button is opened at the width, and every item of it must be at least 96 x 64 px and inside the page, and the back arrow closes the page.
 * It is opened three ways, the paths the old bug could take: a plain click, after a swipe to the end of the row, and after the page was loaded at 390 px and resized to the width
 * (and back to 390 px, where it is opened again). */
async function checkCarouselShowAll(width, height) {
  const label = `${width}px carousel show all`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const blocks = '[data-carousel-block]:has([data-carousel-show-all])';
  const count = await page.locator(blocks).count();
  if (!count) problems.push(`${label}: no carousel with Show all on the Blocks page`);
  // Opens the block, measures every item, closes it again.
  const openAndMeasure = async (k, how) => {
    const root = page.locator(blocks).nth(k);
    await root.scrollIntoViewIfNeeded();
    const button = root.locator('[data-carousel-show-all]');
    if (!(await button.isVisible())) return;
    const kind = await root.evaluate((el) => el.querySelector('[data-carousel-layout]')?.dataset.carouselLayout ?? 'uncontained');
    const at = `carousel ${k + 1} (${kind}) ${how}`;
    await button.click();
    await page.waitForTimeout(400);
    const m = await root.evaluate((el) => ({
      expanded: el.hasAttribute('data-view'),
      items: [...el.querySelectorAll('[data-carousel-item]')].map((li) => {
        const b = li.getBoundingClientRect();
        return { w: Math.round(b.width), h: Math.round(b.height), left: Math.round(b.left), right: Math.round(b.right) };
      }),
      vw: innerWidth,
    }));
    if (!m.expanded) problems.push(`${label}: ${at} did not open`);
    const bad = m.items.findIndex((i) => i.w < 96 || i.h < 64 || i.left < -1 || i.right > m.vw + 1);
    if (bad >= 0) {
      const i = m.items[bad];
      problems.push(`${label}: ${at}: item ${bad + 1} is ${i.w} x ${i.h} px at ${i.left}..${i.right} of ${m.vw} after Show all`);
    }
    await root.locator('[data-carousel-back]').click();
    await page.waitForTimeout(300);
    if (await root.evaluate((el) => el.hasAttribute('data-view'))) problems.push(`${label}: ${at} did not close`);
  };
  for (let k = 0; k < count; k++) await openAndMeasure(k, 'by a click');
  // After a swipe to the end of the row.
  for (let k = 0; k < count; k++) {
    const row = page.locator(blocks).nth(k).locator('[data-carousel-items]');
    await row.evaluate((el) => {
      el.style.scrollSnapType = 'none';
      el.style.scrollBehavior = 'auto';
      el.scrollLeft = el.scrollWidth;
    });
    await page.waitForTimeout(500);
    await openAndMeasure(k, 'after a swipe to the end');
    await row.evaluate((el) => {
      el.style.scrollSnapType = '';
      el.style.scrollBehavior = '';
    });
  }
  // After a resize from 390 px to the width, and back to 390 px.
  await page.setViewportSize({ width: 390, height });
  await page.reload();
  await page.waitForTimeout(800);
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(800);
  for (let k = 0; k < count; k++) await openAndMeasure(k, `after a resize from 390 to ${width}`);
  await page.setViewportSize({ width: 390, height });
  await page.waitForTimeout(800);
  for (let k = 0; k < count; k++) await openAndMeasure(k, `after a resize back to 390`);
  await page.close();
}

/** A multi-browse or hero carousel never changes after its first visible frame (owner, 28 Nov 2026: "The multi browse carousel flickered on load. Small card started hidden."): the page is
 * loaded on a phone with the CPU slowed 4 times, every frame is sampled from the first one, and the drawn box and clip of every item (the mask: moved and clipped by the layout script) of every
 * multi-browse and hero carousel must be the same in every frame where the row is visible as it is at rest. The row stays `visibility: hidden` until the layout script has shaped it. */
async function checkCarouselFirstPaint(width, height) {
  const label = `${width}px carousel first paint`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__paint = [];
    const t0 = performance.now();
    const tick = () => {
      const rows = [
        ...document.querySelectorAll(
          '[data-carousel][data-carousel-layout="multi-browse"] [data-carousel-items], [data-carousel][data-carousel-layout="hero"] [data-carousel-items]',
        ),
      ];
      if (rows.length) {
        window.__paint.push({
          t: Math.round(performance.now() - t0),
          rows: rows.map((row) => {
            const left = row.getBoundingClientRect().left;
            return {
              layout: row.closest('[data-carousel]').dataset.carouselLayout,
              visible: getComputedStyle(row).visibility === 'visible',
              items: [...row.querySelectorAll('[data-carousel-item]')].map((li) => {
                const mask = li.querySelector('[data-carousel-mask]') ?? li;
                const box = mask.getBoundingClientRect();
                const clip = getComputedStyle(mask).clipPath;
                return {
                  x: Math.round((box.left - left) * 2) / 2,
                  w: Math.round(box.width * 2) / 2,
                  clip: clip.replace(/[\d.]+/g, (v) => String(Math.round(parseFloat(v)))),
                };
              }),
            };
          }),
        });
      }
      if (performance.now() - t0 < 6000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(6200);
  const frames = await page.evaluate(() => window.__paint);
  const last = frames.at(-1);
  if (!last) problems.push(`${label}: no multi-browse or hero carousel was sampled`);
  else {
    for (let r = 0; r < last.rows.length; r++) {
      const rest = last.rows[r];
      const seen = frames.filter((f) => f.rows[r]?.visible);
      if (!rest.visible || !seen.length) {
        problems.push(`${label}: the ${rest.layout} carousel (${r + 1}) was never visible`);
        continue;
      }
      for (const f of seen) {
        const bad = f.rows[r].items.findIndex(
          (it, i) =>
            !rest.items[i] ||
            Math.abs(it.x - rest.items[i].x) > 1 ||
            Math.abs(it.w - rest.items[i].w) > 1 ||
            // An item wholly off the screen draws nothing, so its clip may settle late.
            (it.clip !== rest.items[i].clip && rest.items[i].x < width && rest.items[i].x + rest.items[i].w > 0),
        );
        if (bad >= 0) {
          const a = f.rows[r].items[bad];
          const b = rest.items[bad];
          problems.push(
            `${label}: the ${rest.layout} carousel (${r + 1}) changes after its first visible frame: item ${bad + 1} is at ${a.x}/${a.w} ${a.clip} at ${f.t} ms and at ${b.x}/${b.w} ${b.clip} at rest`,
          );
          break;
        }
      }
    }
  }
  await page.close();
}

/** At rest (owner, 2 Dec 2026: "the 8px strip shouldn't be visible", "rest with an image at the left side"; plan 2026-12-02-carousel-rest-and-image-fill): after a scroll to five places
 * of the row, an item's leading edge is 16 px in (at the right when the page is right to left), no box of the previous item lies in the 16 px leading strip, and nothing is clipped
 * (no clip-path on the row or an item). The trailing side is not checked: the screen cuts the next item of an uncontained row, as M3 prints. Checked by geometry (every item's drawn box:
 * its mask less the clipped part in Multi-browse and Hero, else what the item holds, with its shift), not by pixels. */
async function checkRestStrips(page, idx, at, width, rows = '[data-carousel-items]') {
  for (const x of [0, 0.3, 0.55, 0.8, 'end']) {
    const r = await page.evaluate(
      async ([i, x, rows]) => {
        const row = document.querySelectorAll(rows)[i];
        row.scrollIntoView({ block: 'center' });
        const room = row.scrollWidth - row.clientWidth;
        const rtl = getComputedStyle(row).direction === 'rtl';
        const left = (x === 'end' ? room : Math.round(room * x)) * (rtl ? -1 : 1);
        row.scrollTo({ left, behavior: 'instant' });
        await new Promise((res) => setTimeout(res, 1000));
        const carousel = row.closest('[data-carousel]');
        const vw = innerWidth;
        const rowBox = row.getBoundingClientRect();
        // The row's own leading edge (the scrollport's: the screen's on a phone, the text column's for a carousel in the text).
        const edge = rtl ? rowBox.right : rowBox.left;
        const probe = getComputedStyle(carousel).getPropertyValue('--mo-comp-carousel-rest-strip').trim();
        const strip = parseFloat(probe) * (probe.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
        const bad = [];
        const tail = [];
        const edges = [];
        // Multi-browse and hero (not in the text): the trailing strip is clear at rest too (owner, 3 Dec 2026: "The resting state should have 16px right margin"); an uncontained row peeks there by design.
        const keyline =
          /^(multi-browse|hero)$/.test(carousel.dataset.carouselLayout ?? '') && !carousel.classList.contains('mo-is-in-text');
        const far = rtl ? rowBox.left : rowBox.right;
        let clipped = getComputedStyle(row).clipPath;
        for (const li of row.querySelectorAll('[data-carousel-item]')) {
          const mask = li.querySelector('[data-carousel-mask]');
          const b = (mask ?? li.firstElementChild ?? li).getBoundingClientRect();
          const inset = mask ? parseFloat(getComputedStyle(mask).getPropertyValue('--mo-comp-carousel-mask-inset') || '0') || 0 : 0;
          const l = b.left + inset;
          const rt = b.right - inset;
          if (rt - l < 1) continue;
          if (getComputedStyle(li).clipPath !== 'none') clipped = getComputedStyle(li).clipPath;
          // The leading strip is at the left, or at the right in right to left.
          const lead = rtl ? edge - rt : l - edge;
          const trail = rtl ? edge - l : rt - edge;
          if (lead < strip - 0.5 && trail > 2) bad.push(`${Math.round(l)}..${Math.round(rt)}`);
          // The trailing strip: how far the item's trailing end is from the row's far edge, and whether any of it is on the screen.
          const toFar = rtl ? l - far : far - rt;
          const onScreen = rtl ? rt - far > 0.5 : far - l > 0.5;
          if (keyline && toFar < strip - 0.5 && onScreen) tail.push(`${Math.round(l)}..${Math.round(rt)}`);
          if (trail > strip + 0.5) edges.push(lead);
        }
        // The first item that is wholly in rests with its leading edge at the strip's inner edge.
        const first = edges.length ? Math.min(...edges.filter((e) => e >= strip - 0.5)) : NaN;
        // Scrolled to the row's last stop the last item rests at the trailing padding and the items before it stand where they fall (M3's end arrangement); the rule is for every other rest.
        return { bad, tail, clip: clipped, vw, strip, first, atEnd: Math.abs(Math.abs(row.scrollLeft) - room) < 2 };
      },
      [idx, x, rows],
    );
    if (r.clip !== 'none') problems.push(`${at}: something at rest is clipped (clip-path ${r.clip}); nothing is cut except by the screen`);
    if (r.bad.length && !r.atEnd)
      problems.push(`${at}: at rest (${x}) a box lies in the ${r.strip} px leading strip of the ${r.vw} px screen: ${r.bad.join(', ')}`);
    if (r.tail.length)
      problems.push(`${at}: at rest (${x}) a box lies in the ${r.strip} px trailing strip of the ${r.vw} px screen: ${r.tail.join(', ')}`);
    if (!r.atEnd && Number.isFinite(r.first) && Math.abs(r.first - r.strip) > 1)
      problems.push(`${at}: at rest (${x}) the first whole item starts ${Math.round(r.first)} px in, not ${r.strip}`);
  }
}

/** Every carousel on the Blocks page, whatever its layout (read from the page, so a layout added later is checked too), rests and slides as Material 3 prints (owner, 28 Nov 2026: "All the
 * carousels should stick to right", "So it should check it for all"): the row spans the viewport; the first item rests 16 dp from the left (a full-screen one at 0); scrolled part-way,
 * an item reaches the screen's left edge and another the right edge, nothing is cut at the page margin; scrolled to the end, the last item's right edge is 16 dp from the right
 * edge (full-screen: at it), and in a multi-browse carousel the last three visible items read small, medium, large. A failure names the layout and the width. */
async function checkCarouselRest(width, height) {
  const label = `${width}px carousel rest`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('[data-carousel-items]').count();
  const seen = new Set();
  for (let k = 0; k < n; k++) {
    const r = await page.evaluate(async (idx) => {
      const row = document.querySelectorAll('[data-carousel-items]')[idx];
      const carousel = row.closest('[data-carousel]');
      if (!carousel || carousel.closest('[data-view]')) return null;
      const items = [...row.querySelectorAll('[data-carousel-item]')];
      if (items.length < 3 || row.scrollWidth <= row.clientWidth + 1) return null;
      // A full-screen carousel is drawn as a hero from 840 px and in landscape (carouselLayout.ts swaps its class), and then rests as a hero does.
      const declared =
        carousel.dataset.carouselLayout ?? (carousel.classList.contains('mo-is-multi-aspect') ? 'multi-aspect-ratio' : 'uncontained');
      const layout =
        (declared === 'full-screen' && carousel.classList.contains('mo-is-hero') ? 'hero' : declared) +
        (carousel.dataset.carouselAlignment === 'center' ? '-center' : '');
      const vw = innerWidth;
      row.scrollIntoView({ block: 'center' });
      row.style.scrollSnapType = 'none';
      row.style.scrollBehavior = 'auto';
      const frame = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
      const settle = async (ms = 700) => {
        await new Promise((res) => setTimeout(res, ms));
        await frame();
      };
      // What is drawn of an item: its mask moved and clipped by the layout script (multi-browse, hero), else the item itself.
      const shown = (li) => {
        const mask = li.querySelector('[data-carousel-mask]');
        const box = (mask ?? li).getBoundingClientRect();
        const inset = mask ? parseFloat(getComputedStyle(mask).getPropertyValue('--mo-comp-carousel-mask-inset') || '0') || 0 : 0;
        return { left: box.left + inset, right: box.right - inset };
      };
      row.scrollLeft = 0;
      await settle();
      const box = row.getBoundingClientRect();
      const starts = items.map(shown);
      const largest = Math.max(...starts.map((i) => i.right - i.left));
      // Scrolled part-way: at some place an item is cut by each screen edge (one scroll position shows a leaving item at one stage of its way out only).
      const mid = [];
      const keyline = layout.startsWith('multi-browse') || layout.startsWith('hero');
      for (let x = keyline ? 30 : Infinity; x < row.scrollWidth - row.clientWidth; x += 30) {
        row.scrollLeft = x;
        await settle(200);
        mid.push(...items.map(shown));
      }
      if (!keyline) {
        // An item is cut by the right edge at some scroll positions only (the row may be only a little wider than the screen): try a few.
        const room = row.scrollWidth - row.clientWidth;
        for (const part of [0.5, 0.25, 0.75]) {
          row.scrollLeft = Math.min(Math.round(items[0].getBoundingClientRect().width * part), Math.round(room * part));
          await settle();
          mid.push(...items.map(shown));
        }
      }
      // Multi-browse: every item has a rest where it is the large one (the owner, 1 Dec 2026: "Between these two positions we need [Golden hour] to be large").
      const turns = [];
      if (layout === 'multi-browse') {
        const room = row.scrollWidth - row.clientWidth;
        for (let i = 0; i < items.length; i++) {
          const want = Math.round(items[i].offsetLeft - items[0].offsetLeft);
          row.scrollLeft = Math.min(room, want);
          await settle(250);
          const own = shown(items[i]);
          // `final`: the row ends before this item can be first (several large items fit): it rests in the end arrangement.
          // `grown`: at Multi-browse's second last rest the large ones share the row less two small ones, so they are wider than a large one (--mo-comp-carousel-mask-grow).
          // Only the first such item has that rest as its own; the ones after it rest in the end arrangement.
          const grows = (li) => !!li && parseFloat(getComputedStyle(li).getPropertyValue('--mo-comp-carousel-mask-grow')) > 0;
          const grown = grows(items[i]) && !grows(items[i - 1]);
          turns.push({
            i,
            width: own.right - own.left,
            left: own.left,
            right: own.right,
            final: want >= room - 1,
            grown,
            before: i > 0 ? shown(items[i - 1]).left : NaN,
          });
        }
      }
      row.scrollLeft = row.scrollWidth;
      await settle();
      const end = items.map(shown);
      row.scrollLeft = 0;
      row.style.scrollSnapType = '';
      row.style.scrollBehavior = '';
      const lastThree = end
        .filter((i) => i.right > 1 && i.left < vw - 1 && i.right - i.left > 1)
        .sort((a, b) => a.left - b.left)
        .slice(-3)
        .map((i) => Math.round((i.right - i.left) * 10) / 10);
      return {
        layout,
        inBlock: !!carousel.closest('.mo-block-carousel'),
        vw,
        rowLeft: box.left,
        rowRight: box.right,
        firstLeft: starts[0].left,
        // A row only a few px wider than the screen (all its items fit between the 16 px paddings) has nothing to slide out.
        slides: row.scrollWidth - row.clientWidth > 32,
        gap: starts.length > 1 ? starts[1].left - starts[0].right : 8,
        sw: row.scrollWidth,
        cw: row.clientWidth,
        lefts: starts.map((i) => Math.round(i.left)).join(','),
        leftTouch: mid.some((i) => i.left <= 1 && i.right > 1),
        rightTouch: mid.some((i) => i.right >= vw - 1 && i.left < vw - 1),
        lastRight: end[end.length - 1].right,
        largest,
        turns,
        lastThree,
      };
    }, k);
    if (!r) continue;
    seen.add(r.layout);
    if (r.layout !== 'full-screen') await checkRestStrips(page, k, `${label}: ${r.layout} carousel ${k}`, width);
    const at = `${label}: ${r.layout} carousel ${k}`;
    const fail = (msg) => problems.push(msg);
    const full = r.layout === 'full-screen';
    if (Math.abs(r.rowLeft) > 1 || Math.abs(r.rowRight - r.vw) > 1)
      problems.push(`${at}: row is ${r.rowLeft}..${r.rowRight} of ${r.vw} px, not edge to edge`);
    if (Math.abs(r.firstLeft - (full ? 0 : 16)) > 1)
      problems.push(`${at}: first item rests ${r.firstLeft} px from the left, not ${full ? 0 : 16}`);
    if (!full && Math.abs(r.gap - 8) > 1) problems.push(`${at}: the first two items are ${r.gap} px apart, not 8`);
    if (r.slides && !r.leftTouch) fail(`${at}: scrolled part-way, no item reaches the screen's left edge`);
    if (r.slides && !r.rightTouch)
      fail(`${at}: scrolled part-way, no item reaches the screen's right edge (row ${r.sw}/${r.cw} px, items at ${r.lefts})`);
    // Item i rests large. Up to the last item it starts 16 px from the left edge; the final items follow the end arrangement (M3, Specs: 16dp trailing padding), so the last one ends 16 px from the right.
    r.turns.forEach((t, i) => {
      const at1 = `${at}: item ${i + 1}`;
      if (t.grown ? t.width < r.largest - 1 : Math.abs(t.width - r.largest) > 1)
        problems.push(`${at1} never rests large (${Math.round(t.width)} px, the large one is ${Math.round(r.largest)})`);
      // At Multi-browse's second last rest (`grown`) a small item comes back before it (small, large, small): that one starts 16 px from the left.
      else if (t.grown && Math.abs(t.before - 16) > 1)
        problems.push(`${at1} rests large with the item before it ${Math.round(t.before)} px from the left, not 16`);
      else if (!t.grown && !t.final && i < r.turns.length - 1 && Math.abs(t.left - 16) > 1)
        problems.push(`${at1} rests large ${Math.round(t.left)} px from the left, not 16`);
    });
    const wantRight = r.vw - (full ? 0 : 16);
    if (Math.abs(r.lastRight - wantRight) > 1)
      fail(`${at}: scrolled to the end, the last item's right edge is ${r.lastRight} px, not ${wantRight}`);
    // How the last items read (small, medium, large) is Material 3's phone picture; larger screens show more large items and have their own rules (the larger-screens plan).
    const shapes = width < 600;
    if (shapes && r.layout === 'hero') {
      const [a, b] = r.lastThree.slice(-2);
      if (r.lastThree.length < 2 || !(a <= 57 && b >= r.largest - 2))
        fail(
          `${at}: at the end the last visible items are ${r.lastThree.join(', ')} px wide, not a small one and then the large one (large is ${r.largest})`,
        );
    }
    if (shapes && r.layout === 'multi-browse') {
      const [a, b, c] = r.lastThree;
      const ok = r.lastThree.length === 3 && a <= 57 && b > a + 2 && b < c - 2 && c >= r.largest - 2;
      if (!ok)
        fail(
          `${at}: at the end the last three visible items are ${r.lastThree.join(', ')} px wide, not small, medium, large (large is ${r.largest})`,
        );
    }
  }
  if (!seen.size) problems.push(`${label}: no scrolling carousel was found`);
  await page.close();
}

/** The Carousel block (the demo's Blocks page, /blocks/carousel/), on every screen size: at 375 px the row scrolls sideways with one card whole and the next peeking in, as Material 3's uncontained carousel is measured (gap 8, 8 above and below, 16 from the edge, corners 28), labelled, with no page indicator (M3 prints none); each layout the block offers (`layout`: multi-browse, hero, center-aligned hero, full-screen) is on the page, its items with M3's 28dp corners, and `Show all` is under every one but the full-screen one; `Show all` stacks the cards in place and `Show fewer` returns them, focus kept; the arrow keys move between the cards. At 840 and 1280 px it is the same row, with more cards in view (the hero keeps one small item), `Show all` under it, and a full-screen carousel is the hero. */
async function checkCarousel(width, height) {
  const label = `${width}px carousel`;
  const phone = width < 600;
  // A full-screen carousel is a hero from 840 px and in landscape (FULL_SCREEN_AS_HERO); below that, in portrait, it is one item at a time.
  const stillFullScreen = width < 840 && height > width;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('[data-carousel-block]:not(.mo-has-cards):not(.mo-has-header):not(:has([data-carousel-layout]))').first();
  if (!(await root.count())) return (problems.push(`${label}: no carousel on the Blocks page`), page.close());
  await root.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  // The page is in the site's language, whatever the browser's: the expected texts are the site's own, from its language files. The language is the
  // served `<html lang>`: the live attribute is rewritten to the browser's locale by the site's client script.
  const { lang, live, where } = await pageLanguage(page);
  // The browser is en-US, the site's language is not necessarily: the live attribute must equal the served one (the client script must not rewrite it).
  if (live !== lang) problems.push(`${label}: the live <html lang> is "${live}" but the server sent "${lang}"`);
  const say = blocksOf(lang).carousel;
  const m = await root.evaluate((el) => {
    const row = el.querySelector('[data-carousel-items]');
    const items = [...el.querySelectorAll('[data-carousel-item]')];
    const rowBox = row.getBoundingClientRect();
    const [a, b] = items.map((i) => i.getBoundingClientRect());
    const rs = getComputedStyle(row);
    const show = el.querySelector('[data-carousel-show-all]');
    return {
      display: rs.display,
      overflowX: rs.overflowX,
      scrolls: row.scrollWidth > row.clientWidth + 1,
      gap: rs.columnGap,
      padTop: rs.paddingTop,
      padBottom: rs.paddingBottom,
      padLeft: rs.paddingLeft,
      firstLeft: Math.round(a.left - rowBox.left),
      widths: items.map((i) => Math.round(i.getBoundingClientRect().width)),
      // The card fills its item even with a short text (a flex item would shrink to its text and leave an empty gap).
      cardWidths: items.map((i) => {
        const card = i.querySelector('.mo-block-carousel__item');
        const saved = [...card.querySelectorAll('.mo-block-carousel__item-text')].map((p) => [p, p.textContent]);
        saved.forEach(([p]) => (p.textContent = 'Short'));
        const w = Math.round(card.getBoundingClientRect().width);
        saved.forEach(([p, t]) => (p.textContent = t));
        return w;
      }),
      gaps: items.slice(1).map((i, n) => Math.round(i.getBoundingClientRect().left - items[n].getBoundingClientRect().right)),
      firstRight: Math.round(a.right),
      secondLeft: Math.round(b.left),
      radius: getComputedStyle(items[0].querySelector('.mo-block-carousel__item')).borderTopLeftRadius,
      // M3, Carousel: an item has no card surface and no outline, and its label sits inside it on the image (Overview: "Contain visual items like images or video, along with optional label text").
      surfaces: items.map((i) => {
        const item = i.querySelector('.mo-block-carousel__item');
        const s = getComputedStyle(item);
        const b = item.getBoundingClientRect();
        const label = item.querySelector('.mo-block-carousel__item-label')?.getBoundingClientRect();
        const media = item.querySelector('.mo-block-carousel__item-media')?.getBoundingClientRect();
        return {
          border: s.borderTopWidth,
          shadow: s.boxShadow,
          card: !!i.querySelector('.mo-card'),
          labelInside: !!label && label.left >= b.left - 1 && label.right <= b.right + 1 && label.bottom <= b.bottom + 1,
          mediaFills: !media || (Math.abs(media.width - b.width) < 1 && Math.abs(media.height - b.height) < 1),
          height: Math.round(b.height),
        };
      }),
      indicators: el.querySelectorAll('[data-carousel-indicator], [data-carousel-dot]').length,
      items: items.length,
      showAll: getComputedStyle(show.closest('.mo-block-carousel__show-all')).display,
      region: el.querySelector('[role="region"]')?.getAttribute('aria-label') ?? null,
      itemLabels: items.map((i) => i.getAttribute('aria-label')),
      pageOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  if (phone) {
    if (m.overflowX !== 'auto' || !m.scrolls) problems.push(`${label}: the row does not scroll sideways (${m.overflowX}, ${m.scrolls})`);
    if (m.firstRight > width || m.secondLeft >= width)
      problems.push(`${label}: the first card is not whole with the next peeking in (${m.firstRight}, ${m.secondLeft})`);
    if (isMaterialTheme() && m.gap !== '8px') problems.push(`${label}: the gap is ${m.gap}, not 8px`);
    if (isMaterialTheme() && (m.padTop !== '8px' || m.padBottom !== '8px'))
      problems.push(`${label}: the padding above and below is ${m.padTop} and ${m.padBottom}, not 8px`);
    if (isMaterialTheme() && m.padLeft !== '16px') problems.push(`${label}: the leading padding is ${m.padLeft}, not 16px`);
    // A card is the carousel's item and takes M3's item shape: extra-large, 28dp (Carousel, Specs: md.comp.carousel-item.container.shape; owner, 24 Nov 2026: "Follow md3").
    if (isMaterialTheme() && m.radius !== '28px')
      problems.push(`${label}: the card's corners are ${m.radius}, not Material 3's 28px for a carousel item`);
    if (m.surfaces.some((x) => x.card || x.border !== '0px' || x.shadow !== 'none'))
      problems.push(
        `${label}: an item has a card surface, an outline or a shadow (${JSON.stringify(m.surfaces[0])}), which Material 3's carousel item does not`,
      );
    if (m.surfaces.some((x) => !x.labelInside)) problems.push(`${label}: an item's label is not inside the item on the image`);
    if (m.surfaces.some((x) => !x.mediaFills)) problems.push(`${label}: an item's image does not fill the whole item`);
    // Uncontained (M3): every item is as wide as the others, no empty gap between them, and the next one peeks in.
    if (new Set(m.widths).size !== 1) problems.push(`${label}: the cards are not all as wide (${m.widths})`);
    if (m.cardWidths.some((w, i) => w !== m.widths[i]))
      problems.push(`${label}: a card is narrower than its item with a short text (${m.cardWidths} in ${m.widths}), leaving an empty gap`);
    if (m.widths[0] < width * 0.6) problems.push(`${label}: the first card is only ${m.widths[0]}px of ${width}px`);
    if (isMaterialTheme() && m.gaps.some((g) => g !== 8)) problems.push(`${label}: the gaps between the cards are ${m.gaps}, not 8px`);
    if (isMaterialTheme() && m.firstLeft !== 16) problems.push(`${label}: the first card is ${m.firstLeft}px from the edge, not 16px`);
    if (isMaterialTheme() && m.indicators)
      problems.push(`${label}: the carousel has a page indicator, which Material 3's carousel does not have`);
    if (!m.region) problems.push(`${label}: the carousel has no label`);
    if (m.itemLabels.join() !== m.itemLabels.map((_, i) => say.slideOf(i + 1, m.items)).join())
      problems.push(
        `${label}: the cards are labelled "${m.itemLabels}", not "${say.slideOf('n', m.items)}" (the page's language is "${lang}", read from ${where})`,
      );
    if (m.pageOverflow) problems.push(`${label}: the page scrolls sideways`);
    // The arrow keys move between the cards.
    await root
      .locator('[data-carousel-item]')
      .first()
      .evaluate((el) => (el.tabIndex === 0 ? el : el.querySelector('a[href], button')).focus());
    await page.keyboard.press('ArrowRight');
    const at = await root.evaluate((el) =>
      [...el.querySelectorAll('[data-carousel-item]')].indexOf(document.activeElement?.closest('[data-carousel-item]')),
    );
    if (at !== 1) problems.push(`${label}: ArrowRight moved the focus to card ${at}, not card 1`);
    await page.screenshot({ path: join(shots, `carousel-${width}.png`) });
  } else {
    // 0.19.8: the carousel is on every screen size, so a computer shows the row too, not the grid (owner: carousels on every screen size).
    if (m.display !== 'flex') problems.push(`${label}: on a computer the carousel is not a row (${m.display})`);
    if (m.overflowX !== 'auto') problems.push(`${label}: on a computer the row does not scroll sideways (${m.overflowX})`);
    if (m.pageOverflow) problems.push(`${label}: the page scrolls sideways`);
  }
  // "Show all" is under the carousel at every width (M3, Carousel, Accessibility) and opens the Show all page: a page of its own, the focus on its title, its back arrow closes it.
  const button = root.locator('[data-carousel-show-all]');
  const shown = (await button.textContent())?.trim();
  if (shown !== say.showAll)
    problems.push(`${label}: the button says "${shown}", not "${say.showAll}" (the page's language is "${lang}", read from ${where})`);
  await button.click();
  await page.waitForTimeout(300);
  const open = await root.evaluate((el) => {
    const bar = el.querySelector('.mo-block-carousel__bar');
    const box = el.getBoundingClientRect();
    return {
      view: el.hasAttribute('data-view'),
      grid: getComputedStyle(el.querySelector('[data-carousel-items]')).display,
      title: bar.querySelector('.mo-top-app-bar__headline').textContent.trim(),
      focus: document.activeElement === bar.querySelector('.mo-top-app-bar__headline'),
      whole: Math.abs(box.width - innerWidth) < 1 && Math.abs(box.height - innerHeight) < 1,
      address: location.href,
      state: history.state?.moView ?? null,
    };
  });
  const addressBefore = await page.evaluate(() => location.href);
  if (!open.view || open.grid !== 'grid' || !open.focus || !open.whole || open.state !== 'all' || open.address !== addressBefore)
    problems.push(
      `${label}: "Show all" did not open the page of its own with the focus on its title and the address unchanged (${JSON.stringify(open)}; the page's language is "${lang}", read from ${where})`,
    );
  await page.goBack();
  await page.waitForTimeout(300);
  const back = await root.evaluate((el) => ({
    view: el.hasAttribute('data-view'),
    focus: document.activeElement === el.querySelector('[data-carousel-show-all]'),
  }));
  if (back.view || !back.focus)
    problems.push(`${label}: Back did not close the Show all page with the focus on "Show all" (${JSON.stringify(back)})`);
  // Every layout the block offers is on the page (the examples of the demo's Carousel page), each measured as Material 3 prints it.
  const layouts = await page.evaluate(() =>
    [...document.querySelectorAll('[data-carousel-block]')].map((el) => {
      const c = el.querySelector('[data-carousel]');
      const row = el.querySelector('[data-carousel-items]');
      row.scrollLeft = 0;
      const first = el.querySelector('[data-carousel-item]');
      const mask = el.querySelector('[data-carousel-mask]');
      const rb = row.getBoundingClientRect();
      const fb = first.getBoundingClientRect();
      return {
        cards: el.classList.contains('mo-has-cards'),
        layout:
          (c.getAttribute('data-carousel-layout') ?? 'uncontained') +
          (c.getAttribute('data-carousel-alignment') === 'center' ? '-center' : ''),
        scrolls: row.scrollWidth > row.clientWidth + 1,
        radius: getComputedStyle(mask ?? first.firstElementChild).borderTopLeftRadius,
        itemWidth: Math.round(fb.width),
        widths: [...el.querySelectorAll('[data-carousel-item]')].map((i) => Math.round(i.getBoundingClientRect().width)),
        // A video item's box is the item (the video fills it: no empty area below or beside the still), and in the multi-aspect ratio layout as wide as its video.
        videoGaps: [...el.querySelectorAll('[data-carousel-item]')]
          // A Multi-browse item whose mask reaches beyond it (--mo-comp-carousel-mask-grow at each side) is drawn that much wider, and its video with it.
          .map((i) => [
            i.getBoundingClientRect(),
            i.querySelector('[data-video]')?.getBoundingClientRect(),
            2 * (parseFloat(getComputedStyle(i).getPropertyValue('--mo-comp-carousel-mask-grow')) || 0),
          ])
          .filter(([, v]) => v)
          .filter(([i, v, g]) => Math.abs(i.width + g - v.width) > 1 || Math.abs(i.height - v.height) > 1)
          .map(([i, v]) => `${Math.round(v.width)}x${Math.round(v.height)} in ${Math.round(i.width)}x${Math.round(i.height)}`),
        itemLeft: Math.round(fb.left),
        rowLeft: Math.round(rb.left),
        rowWidth: Math.round(rb.width),
        showAll: (() => {
          const box = el.querySelector('.mo-block-carousel__show-all');
          return !!box && getComputedStyle(box).display !== 'none';
        })(),
        header: !!el.querySelector('.mo-block-carousel__header'),
        indicators: el.querySelectorAll('[data-carousel-indicator], [data-carousel-dot]').length,
        count: el.querySelectorAll('[data-carousel-item]').length,
      };
    }),
  );
  for (const want of ['uncontained', 'multi-aspect-ratio', 'multi-browse', 'hero', 'hero-center', 'full-screen'])
    if (!layouts.some((l) => l.layout === want)) problems.push(`${label}: no ${want} carousel on the Blocks page`);
  for (const l of layouts) {
    const at = `${label} (${l.layout})`;
    if (l.count >= 8 && !l.scrolls) problems.push(`${at}: the row does not scroll sideways`);
    if (isMaterialTheme() && l.indicators) problems.push(`${at}: it has a page indicator, which Material 3's carousel does not`);
    // Full-screen items go edge to edge without corners on a phone (the theme's M3 rule); every other item has the 28dp item shape.
    // An item that is a card keeps the Card component's own shape (the uncontained layouts only).
    if (isMaterialTheme() && !l.cards && !(stillFullScreen && l.layout === 'full-screen') && l.radius !== '28px')
      problems.push(`${at}: the item's corners are ${l.radius}, not 28px`);
    // M3, Carousel, Accessibility: a Show all button below the carousel, at every width. A full-screen one shows it from 840 px, where it is the hero.
    // With a header the arrow beside it does the same and the button under the row is not drawn (the header's own unit below).
    const wantShow = !l.header && !(stillFullScreen && l.layout === 'full-screen');
    if (l.showAll !== wantShow) problems.push(`${at}: ${l.showAll ? 'it has' : 'it has no'} "Show all" (wanted: ${wantShow})`);
    if (phone) {
      // Multi-aspect ratio: leading padding 16dp, the cards of different widths (each as wide as its image's aspect ratio makes it).
      if (l.layout === 'multi-aspect-ratio') {
        if (l.itemLeft !== 16 || l.rowLeft !== 0) problems.push(`${at}: the first item is ${l.itemLeft}px from the edge, not 16px`);
        if (new Set(l.widths).size < 2)
          problems.push(`${at}: the items have the same width (${l.widths.join(', ')}px), not their images' aspect ratios`);
      }
      if (['multi-browse', 'hero', 'hero-center'].includes(l.layout) && (l.itemLeft !== 16 || l.rowLeft !== 0))
        problems.push(
          `${at}: the first item is ${l.itemLeft}px from the edge (the row starts at ${l.rowLeft}px), not 16px from the screen's edge`,
        );
      if (l.layout === 'full-screen' && Math.abs(l.itemWidth - l.rowWidth) > 1)
        problems.push(`${at}: a full-screen item is ${l.itemWidth}px of the row's ${l.rowWidth}px`);
    }
    if (l.videoGaps.length) problems.push(`${at}: a video does not fill its item (${l.videoGaps.join('; ')})`);
    if (l.layout === 'hero' && l.itemWidth <= l.rowWidth / 3)
      problems.push(`${at}: the hero's large item is only ${l.itemWidth}px of ${l.rowWidth}px`);
  }
  // Down from a card leaves the carousel to its own `Show all` (M3, Accessibility: "use the up and down arrow keys to leave the carousel"), in every carousel
  // with one, not to the next carousel's first card; Up goes to the control before the carousel.
  const carousels = page.locator('[data-carousel-block]');
  for (let i = 0; i < (await carousels.count()); i++) {
    const one = carousels.nth(i);
    const kind = await one.evaluate((el) => el.querySelector('[data-carousel]')?.getAttribute('data-carousel-layout') ?? 'uncontained');
    if (
      !(await one.evaluate((el) => {
        const box = el.querySelector('.mo-block-carousel__show-all');
        return !!box && getComputedStyle(box).display !== 'none';
      }))
    )
      continue;
    await one.scrollIntoViewIfNeeded();
    const card = one.locator('[data-carousel-item]').first();
    await card.evaluate((el) => (el.querySelector('a[href], button') ?? el).focus());
    await page.keyboard.press('ArrowDown');
    const onShowAll = await one.evaluate(
      (el) => document.activeElement === el.querySelector('.mo-block-carousel__show-all [data-carousel-show-all]'),
    );
    if (!onShowAll)
      problems.push(`${label} (${kind}, carousel ${i + 1}): Down from a card did not move the focus to that carousel's "Show all"`);
  }
  // Center-aligned hero (M3, Specs: "at least one large item and two small items"): scrolled to the start it is small, large, small, and to the end its last item, the large one, stands
  // 16 dp from the right edge with the small ones before it (the owner, 28 Nov 2026: "Always sticks to the right").
  const centre = page.locator('[data-carousel-block]:has([data-carousel-alignment="center"])').first();
  if (await centre.count()) {
    await centre.scrollIntoViewIfNeeded();
    for (const at of ['start', 'end']) {
      await centre
        .locator('[data-carousel-items]')
        .evaluate((row, to) => row.scrollTo({ left: to === 'start' ? 0 : row.scrollWidth, behavior: 'instant' }), at);
      await page.waitForTimeout(400);
      const { seen, rowMid, endEdge } = await centre.evaluate((el) => {
        const row = el.querySelector('[data-carousel-items]').getBoundingClientRect();
        // A mask keeps the large width; the theme shrinks it with its inset on both sides.
        const seen = [...el.querySelectorAll('[data-carousel-mask]')]
          .map((m) => {
            const b = m.getBoundingClientRect();
            const inset = parseFloat(m.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0;
            return { left: b.left + inset, right: b.right - inset };
          })
          // Whole items: a card peeking in at the other end does not count, nor the item outside the row, which has no width.
          .filter((b) => b.right - b.left > 1 && b.left >= row.left - 1 && b.right <= row.right + 1);
        return {
          seen,
          rowMid: (row.left + row.right) / 2,
          // 16 dp from the row's right edge (its padding grows by the room the last stop needs, so it is not the end edge).
          endEdge: row.right - 16,
        };
      });
      const widths = seen.map((b) => Math.round(b.right - b.left));
      // At the start the first item is the small one, then the large one, centred, and a small one after it; at the end the last item is the large one, its right edge on the row's trailing padding.
      const big = at === 'start' ? 1 : seen.length - 1;
      const mid = seen[big] ? (seen[big].left + seen[big].right) / 2 : NaN;
      const ok =
        at === 'start'
          ? seen.length === 3 && widths[1] > widths[0] && widths[2] < widths[1] && Math.abs(mid - rowMid) <= 1
          : seen.length >= 2 && widths[big] > widths[big - 1] && Math.abs(seen[big].right - endEdge) <= 1;
      if (!ok)
        problems.push(
          `${label} (hero-center): at the ${at} the visible items are ${widths.join(', ')}px wide (the large one's centre ${Math.round(mid)}, the carousel's ${Math.round(rowMid)}, the end edge ${Math.round(endEdge)}), not ${at === 'start' ? 'a small, one large one centred and a small one' : 'small ones and the last, large one on the trailing padding'}`,
        );
    }
  }
  // M3, Specs: "Small item width 40-56dp, dynamic": scrolled to the start, the small items of multi-browse, hero and center-aligned hero are 40 to 56 wide.
  for (const kind of ['multi-browse', 'hero', 'hero-center']) {
    const one = page
      .locator(
        kind === 'hero-center'
          ? '[data-carousel-block]:has([data-carousel-alignment="center"])'
          : `[data-carousel-block]:has([data-carousel-layout="${kind}"]:not([data-carousel-alignment]))`,
      )
      .first();
    if (!(await one.count())) continue;
    await one.scrollIntoViewIfNeeded();
    await one.locator('[data-carousel-items]').evaluate((row) => row.scrollTo({ left: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const widths = await one.evaluate((el) => {
      const row = el.querySelector('[data-carousel-items]').getBoundingClientRect();
      return [...el.querySelectorAll('[data-carousel-mask]')]
        .map((m) => {
          const b = m.getBoundingClientRect();
          const inset = parseFloat(m.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0;
          return { left: b.left + inset, right: b.right - inset };
        })
        .filter((b) => b.right - b.left > 1 && b.left >= row.left - 1 && b.right <= row.right + 1)
        .map((b) => Math.round(b.right - b.left));
    });
    const smalls = kind === 'hero-center' ? [widths[0], widths[2]] : [Math.min(...widths)];
    if (isMaterialTheme() && smalls.some((w) => !(w >= 39 && w <= 57)))
      problems.push(`${label} (${kind}): the small items are ${smalls}px wide (visible items ${widths}), not 40 to 56 (M3, Specs)`);
  }
  // M3, Guidelines: "Carousel items must be fully visible on-screen (except for the uncontained layout)": resting at the start and at the end, no item of
  // multi-browse, hero or center-aligned hero is cut off by the carousel's edge (or shows as a sliver in its padding).
  for (const kind of ['multi-browse', 'hero', 'hero-center']) {
    const one = page
      .locator(
        kind === 'hero-center'
          ? '[data-carousel-block]:has([data-carousel-alignment="center"])'
          : `[data-carousel-block]:has([data-carousel-layout="${kind}"]:not([data-carousel-alignment]))`,
      )
      .first();
    if (!(await one.count())) continue;
    await one.scrollIntoViewIfNeeded();
    for (const at of ['start', 'end']) {
      await one
        .locator('[data-carousel-items]')
        .evaluate((row, where) => row.scrollTo({ left: where === 'end' ? row.scrollWidth : 0, behavior: 'instant' }), at);
      await page.waitForTimeout(500);
      const cut = await one.evaluate((el) => {
        const row = el.querySelector('[data-carousel-items]');
        const box = row.getBoundingClientRect();
        const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
        const from = Math.max(0, box.left + pad);
        const to = Math.min(innerWidth, box.right - pad);
        // What the row shows reaches its padding too: an item may stand in the window, or be wholly outside what the row shows.
        const shownFrom = Math.max(0, box.left);
        const shownTo = Math.min(innerWidth, box.right);
        return [...el.querySelectorAll('[data-carousel-mask]')]
          .map((m) => {
            const b = m.getBoundingClientRect();
            const inset = parseFloat(m.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0;
            return { left: b.left + inset, right: b.right - inset };
          })
          .filter((b) => {
            const seen = Math.min(b.right, shownTo) - Math.max(b.left, shownFrom);
            if (seen <= 1) return false;
            // The item waiting outside the window stands in the padding and reaches the screen's edge (owner, 28 Nov 2026: items slide off the screen's edges): wholly in the padding, it is
            // not cut by the window. One that straddles the window's edge is.
            if (Math.max(b.left, shownFrom) >= to - 1 || Math.min(b.right, shownTo) <= from + 1) return false;
            return b.left < from - 1 || b.right > to + 1;
          })
          .map((b) => `${Math.round(b.left)}-${Math.round(b.right)} in ${Math.round(from)}-${Math.round(to)}`);
      });
      if (cut.length)
        problems.push(
          `${label} (${kind}): at the ${at} an item is cut off (${cut}); M3 prints "Carousel items must be fully visible on-screen (except for the uncontained layout)"`,
        );
    }
  }
  // M3, Guidelines, Adaptive design: "Consider adapting the text to use brief labels on smaller carousel items": scrolled to the start, a large item shows its title and text,
  // a medium one hides the title and keeps the text, a small one shows no text.
  {
    const one = page.locator('[data-carousel-block]:has([data-carousel-layout="multi-browse"]:not([data-carousel-alignment]))').first();
    if (await one.count()) {
      await one.scrollIntoViewIfNeeded();
      await one.locator('[data-carousel-items]').evaluate((row) => row.scrollTo({ left: 0, behavior: 'instant' }));
      await page.waitForTimeout(500);
      const seen = await one.evaluate((el) =>
        [...el.querySelectorAll('[data-carousel-mask]')]
          .map((m) => {
            const b = m.getBoundingClientRect();
            const inset = parseFloat(m.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0;
            const title = m.querySelector('.mo-block-carousel__item-title');
            const text = m.querySelector('.mo-block-carousel__item-text');
            const label = m.querySelector('.mo-block-carousel__item-label');
            const opacity = (n) =>
              n ? parseFloat(getComputedStyle(n).opacity) * (label ? parseFloat(getComputedStyle(label).opacity) : 1) : 0;
            return {
              width: Math.round(b.width - 2 * inset),
              left: b.left + inset,
              right: b.right - inset,
              title: opacity(title),
              text: opacity(text),
            };
          })
          .filter((b) => b.left >= 0 && b.right <= innerWidth + 1),
      );
      const large = seen[0];
      const small = seen.at(-1);
      const medium = seen.find((b) => large && b.width > 60 && b.width < large.width * 0.85);
      if (large && medium && small && small !== large) {
        if (large.title < 0.9 || large.text < 0.9)
          problems.push(`${label} (multi-browse): the large item hides its title or text (${large.title}, ${large.text})`);
        if (medium.title > 0.1 || medium.text < 0.9)
          problems.push(
            `${label} (multi-browse): the ${medium.width}px medium item shows title ${medium.title} and text ${medium.text}; M3 hides the title and keeps the label`,
          );
        if (small.text > 0.1 || small.title > 0.1)
          problems.push(`${label} (multi-browse): the ${small.width}px small item still shows text (${small.title}, ${small.text})`);
      }
    }
  }
  // A card item's media (image or video still) sits flush against the card's top and sides: no padding or margin above it.
  const flush = await page.evaluate(() =>
    [...document.querySelectorAll('.mo-block-carousel__card')].flatMap((card) => {
      const media = card.querySelector('.mo-block-carousel__card .mo-card__media-slot');
      if (!media) return [];
      const c = card.getBoundingClientRect();
      const m = media.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(card).borderTopWidth);
      const gaps = [m.top - c.top - border, m.left - c.left - border, c.right - border - m.right].map((n) => Math.round(n * 10) / 10);
      return gaps.some((g) => Math.abs(g) > 0.5)
        ? [`${card.querySelector('.mo-block-carousel__card .mo-card__headline')?.textContent}: top, left, right gaps ${gaps}`]
        : [];
    }),
  );
  for (const f of flush) problems.push(`${label}: a card item's media is not flush with the card (${f})`);
  await page.close();
}

/** A carousel with a header (M3, Carousel, Accessibility: "If the carousel has a header, you can use an arrow icon button instead. Place the arrow icon directly next to the header or in the same row. Make sure the header is also displayed on the page of all carousel items."): the arrow is on the header's row and named after it, it opens the Show all page with the header as its title, the keyboard works it, the back arrow closes the page, and no `Show all` is drawn under the row. */
async function checkCarouselHeader(width, height) {
  const label = `${width}px carousel header`;
  const phone = width < 600;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('[data-carousel-block].mo-has-header').first();
  if (!(await root.count())) return (problems.push(`${label}: no carousel with a header on the Blocks page`), page.close());
  await root.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const { lang, where } = await pageLanguage(page);
  const say = blocksOf(lang).carousel;
  const state = () =>
    root.evaluate((el) => {
      const arrow = el.querySelector('[data-carousel-arrow]');
      const head = el.querySelector('.mo-block-carousel__heading');
      const a = arrow?.getBoundingClientRect();
      const h = head?.getBoundingClientRect();
      const visible = (n) => !!n && getComputedStyle(n).display !== 'none' && getComputedStyle(n).visibility !== 'hidden';
      return {
        header: head?.textContent.trim() ?? null,
        name: arrow?.getAttribute('aria-label') ?? null,
        isButton: arrow?.tagName === 'BUTTON',
        sameRow: !!a && !!h && Math.abs(a.top + a.height / 2 - (h.top + h.height / 2)) <= 4,
        headerFirst: !!a && !!h && (getComputedStyle(el).direction === 'rtl' ? h.left > a.left : h.left < a.left),
        headerLeft: h ? Math.round(h.left) : null,
        firstLeft: Math.round(el.querySelector('[data-carousel-item]').getBoundingClientRect().left),
        forward: visible(arrow),
        showAll: !!el.querySelector('.mo-block-carousel__show-all'),
        stacked: el.hasAttribute('data-view'),
        title: el.querySelector('.mo-top-app-bar__headline')?.textContent.trim() ?? null,
        titleFocus: document.activeElement === el.querySelector('.mo-top-app-bar__headline'),
        columns: getComputedStyle(el.querySelector('[data-carousel-items]')).gridTemplateColumns.split(' ').length,
        focus: document.activeElement === arrow,
        headerShown: !!el.querySelector('.mo-top-app-bar__headline') && visible(el.querySelector('.mo-top-app-bar')),
      };
    });
  const closed = await state();
  const wantName = say.showAllOf(closed.header ?? '');
  if (!closed.header || !closed.isButton) problems.push(`${label}: the header or its arrow button is missing (${JSON.stringify(closed)})`);
  if (!closed.sameRow || !closed.headerFirst)
    problems.push(`${label}: the arrow is not on the header's row after the header (${JSON.stringify(closed)})`);
  if (isMaterialTheme() && closed.headerLeft !== closed.firstLeft)
    problems.push(`${label}: the header is at ${closed.headerLeft}px, not on the first card's leading edge (${closed.firstLeft}px)`);
  if (closed.name !== wantName)
    problems.push(
      `${label}: the arrow is named "${closed.name}", not "${wantName}" (the page's language is "${lang}", read from ${where})`,
    );
  if (!closed.forward || closed.stacked)
    problems.push(`${label}: the arrow is not drawn, or the page is open already (${JSON.stringify(closed)})`);
  if (closed.showAll) problems.push(`${label}: a "Show all" is drawn under the row of a carousel whose header has the arrow`);
  // The keyboard works it: Enter opens the Show all page with the header as its title and the focus on it; the back arrow closes it and the focus returns to the arrow.
  await root.locator('[data-carousel-arrow]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const open = await state();
  if (!open.stacked || open.columns !== (width >= 1200 ? 4 : width >= 600 ? 3 : 2))
    problems.push(`${label}: the arrow did not open the page with the items in the theme's grid (${JSON.stringify(open)})`);
  if (!open.headerShown || open.title !== closed.header || !open.titleFocus)
    problems.push(`${label}: the Show all page does not have the header as its title with the focus on it (${JSON.stringify(open)})`);
  if (open.showAll) problems.push(`${label}: the Show all page has a "Show all" under the cards`);
  await root.locator('[data-carousel-back]').click();
  await page.waitForTimeout(300);
  const again = await state();
  if (again.stacked || !again.focus || again.name !== wantName)
    problems.push(`${label}: the back arrow did not close the page with the focus on the arrow (${JSON.stringify(again)})`);
  // A tap on an image of the page opens the Lightbox; Back closes it and returns to the page, and Back again to the carousel, with no entry left behind (the Lightbox's own button goes back as well).
  await root.locator('[data-carousel-arrow]').click();
  await page.waitForTimeout(300);
  const image = root.locator('[data-carousel-image]').first();
  if (await image.count()) {
    await image.click();
    await page.waitForTimeout(400);
    const lightboxOpen = () => root.evaluate((el) => el.querySelector('dialog[data-lightbox]')?.open === true);
    if (!(await lightboxOpen())) problems.push(`${label}: a tap on an image of the Show all page did not open the Lightbox`);
    await page.goBack();
    await page.waitForTimeout(500);
    if ((await lightboxOpen()) || !(await root.evaluate((el) => el.hasAttribute('data-view'))))
      problems.push(`${label}: Back from the Lightbox did not return to the Show all page`);
    await image.click();
    await page.waitForTimeout(400);
    await root.locator('dialog[data-lightbox] [data-dialog-close]').click();
    await page.waitForTimeout(600);
    if (!(await root.evaluate((el) => el.hasAttribute('data-view'))))
      problems.push(`${label}: the Lightbox's close button left the Show all page`);
  }
  await page.goBack();
  await page.waitForTimeout(300);
  if (await root.evaluate((el) => el.hasAttribute('data-view'))) problems.push(`${label}: Back did not close the Show all page`);
  if ((await page.evaluate(() => history.state)) !== null) problems.push(`${label}: a history entry is left behind after the page closed`);
  // Up from a card goes to the arrow above the row.
  await root
    .locator('[data-carousel-item]')
    .first()
    .evaluate((el) => (el.querySelector('a[href], button') ?? el).focus());
  await page.keyboard.press('ArrowUp');
  if (!(await root.evaluate((el) => document.activeElement === el.querySelector('[data-carousel-arrow]'))))
    problems.push(`${label}: Up from a card did not move the focus to the header's arrow`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
    problems.push(`${label}: the page scrolls sideways`);
  await page.close();
}

/** The media sheet of a carousel item (the owner's PM, 27 Nov 2026: alt text and crop stay editable): a tap on the item's Image slot, then Image and a picked image, opens the sheet with Change media, Change image, Alt text and Remove under the image, as a card's sheet has, for a plain item; in the multi-aspect ratio layout it also has Crop, cut to the item's own aspect ratio. */
async function checkCarouselMediaSheet(width, height) {
  const label = `${width}px carousel media sheet`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Images, videos or cards swiped sideways.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.keyboard.type('One');
  await page.waitForTimeout(300);
  await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Image"]').click();
  await page.waitForTimeout(1000);
  await chooseKind(page, 'Image');
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Select image$/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  await page.waitForTimeout(800);
  const sheet = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  const names = async () => (await sheet().locator('button').allTextContents()).map((b) => b.trim()).filter(Boolean);
  const plain = await names();
  for (const want of ['Change media', 'Change image', 'Alt text', 'Remove'])
    if (!plain.includes(want)) problems.push(`${label}: the sheet of a plain item's image has no "${want}" (${plain.join(', ')})`);
  if (plain.includes('Crop'))
    problems.push(`${label}: a plain item's image, which fills the item, has a Crop (there is nothing to cut it to)`);
  // Alt text is typed in the sheet and kept on the item.
  await sheet().getByRole('button', { name: 'Alt text', exact: true }).click();
  await page.waitForTimeout(400);
  // The aspect ratio is the item's own only in the multi-aspect ratio layout: in Multi-browse the Alt text view has no Aspect ratio row.
  if (/Aspect ratio/i.test(await sheet().innerText()))
    problems.push(
      `${label}: the Alt text view of a plain item in Multi-browse has an Aspect ratio, which only the multi-aspect ratio layout has`,
    );
  await sheet().getByLabel('Alt text').first().fill('A test picture');
  await page.waitForTimeout(500);
  if (!(await page.evaluate(() => /A test picture/.test(document.querySelector('.mo-site-block-inline')?.innerHTML ?? ''))))
    problems.push(`${label}: the alt text typed in the sheet is not on the item's image`);
  // In the multi-aspect ratio layout the image is cut to the item's own aspect ratio: the sheet has Crop, and the Alt text view has the aspect ratio.
  await page
    .locator('dialog[open] button[aria-label="Close"], .mo-editor-side-sheet:not([hidden]) [data-side-sheet-close]')
    .first()
    .click({ timeout: 2000 })
    .catch(() => {});
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Block settings' }).first().click();
  await page.waitForTimeout(900);
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Multi-browse$/ })
    .first()
    .click();
  await page.waitForTimeout(300);
  await page
    .locator('dialog[open] *, .mo-editor-menu *, [role="listbox"] *', { hasText: /^Uncontained$/ })
    .last()
    .click();
  await page.waitForTimeout(500);
  // Multi-aspect ratio is a setting of Uncontained (M3's design "Uncontained multi-aspect ratio").
  await sheet().getByRole('switch', { name: 'Multi-aspect ratio' }).first().check();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await page.locator('.mo-editor-inline-card-media').first().dispatchEvent('click');
  await page.waitForTimeout(900);
  // A plain item shows its whole image in this layout, so there is nothing to cut: no Crop (a card keeps its Crop).
  const whole = await names();
  if (whole.includes('Crop'))
    problems.push(
      `${label}: in the multi-aspect ratio layout the sheet of a plain item's image has a Crop, but the whole image shows (${whole.join(', ')})`,
    );
  await page.close();
}

// An item becomes a card with the Card button in an uncontained layout, and the block's variant (Outlined, Filled, Elevated) changes it; switching the kind back
// to Image or Video makes it a plain item again, and the buttons stored on it return when it is a card again.
async function checkCarouselCardSwitch(width, height) {
  const label = `${width}px carousel card switch`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Images, videos or cards swiped sideways.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  const slot = (name) => page.locator(`.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="${name}"]`);
  // In Multi-browse an item cannot be a card: no Card button.
  if ((await slot('Card').count()) > 0) problems.push(`${label}: Multi-browse has a Card button, which only the uncontained layouts have`);
  await page.getByRole('button', { name: 'Block settings' }).first().click();
  await page.waitForTimeout(900);
  await page
    .locator('dialog[open] button, .mo-editor-side-sheet:not([hidden]) button', { hasText: /^Multi-browse$/ })
    .first()
    .click();
  await page.waitForTimeout(300);
  await page
    .locator('dialog[open] *, .mo-editor-menu *, [role="listbox"] *', { hasText: /^Uncontained$/ })
    .last()
    .click();
  await page.waitForTimeout(500);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const isCard = () =>
    page.evaluate(
      () => !!document.querySelector('.mo-editor-inline-carousel .mo-card, .mo-editor-inline-carousel [class*="mo-block-carousel__card"]'),
    );
  if (await isCard()) problems.push(`${label}: a plain item is drawn as a card before the Card button is pressed`);
  await slot('Card').click();
  await page.waitForTimeout(500);
  if (!(await isCard())) problems.push(`${label}: the Card button does not make the item a card in the Uncontained layout`);
  if ((await slot('Card').getAttribute('aria-pressed')) !== 'true') problems.push(`${label}: the Card button is not pressed on a card`);
  // The block's variant changes the card.
  for (const [name, cls] of [
    ['Filled', 'mo-is-filled'],
    ['Elevated', 'mo-is-elevated'],
    ['Outlined', 'mo-is-outlined'],
  ]) {
    await page.getByRole('button', { name: 'Block settings' }).first().click();
    await page.waitForTimeout(700);
    await page.getByRole('radio', { name, exact: true }).dispatchEvent('click');
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    if ((await page.locator(`.mo-editor-inline-carousel .mo-card.${cls}`).count()) === 0)
      problems.push(`${label}: ${name} does not change the card`);
  }
  // Switching the media kind keeps the item a card.
  for (const kind of ['Video', 'Image']) {
    await slot(kind).dispatchEvent('click');
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    if (!(await isCard())) problems.push(`${label}: ${kind} makes the card a plain item`);
  }
  await slot('Card').click();
  await page.waitForTimeout(500);
  if (await isCard()) problems.push(`${label}: the Card button pressed again does not make the card a plain item`);
  await page.close();
}

/** The editor draws each carousel's items in the frame the site draws them in (QA, 2 Dec 2026). Every carousel of the demo's carousel and cards pages, in the editor's preview and on the site,
 * at the width. The editor's column is narrower than the site's page column, so what is compared is what the editor can honestly show: the item's aspect ratio (width / height) within 0.02, and its
 * height too where the item is as wide as on the site (an item wider than the column is the same ratio, scaled to it). A card's height follows its text, which the editor draws as fields, so a card is
 * compared by its width and by its image's ratio (the image is on top, in the Card's media box). A full-screen item on a phone is a viewport high on the site: the editor draws it the column's
 * width and the carousel's height (deviation, recorded in the pull request), so only its width is compared; from 840 px it is a hero, compared as one. */
async function checkCarouselEditorFrames(width, height) {
  const label = `${width}px carousel editor frames`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const measure = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-carousel], .mo-editor-inline-carousel')].map((root) => {
        const editor = root.classList.contains('mo-editor-inline-carousel');
        const items = [...root.querySelectorAll(editor ? ':scope > li > *' : '.mo-carousel__item')].map((el) => {
          const r = el.getBoundingClientRect();
          const media = el.querySelector('.mo-card__media')?.getBoundingClientRect();
          return {
            w: r.width,
            h: r.height,
            card: !!el.querySelector('.mo-card__media') || el.classList.contains('mo-card'),
            media: media && { w: media.width, h: media.height },
          };
        });
        const full = root.classList.contains('mo-is-full-screen');
        const multi = editor ? root.classList.contains('mo-is-multi-aspect-ratio') : root.classList.contains('mo-is-multi-aspect');
        return { multi, full, items, column: root.getBoundingClientRect().width };
      }),
    );
  for (const name of ['carousel', 'cards']) {
    if (!existsSync(join(ROOT, `src/content/pages/blocks-${name}.md`))) continue;
    await page.goto(new URL(`/blocks/${name}/`, site).href);
    await page.waitForTimeout(800);
    // The Cards page has carousels once Cards can be shown as one (Display: Carousel); until then there is nothing to compare there.
    if ((await page.locator('[data-carousel-item]').count()) === 0) continue;
    const onSite = (await measure()).filter((c) => c.items.length);
    await openEditor(page, site);
    await page.evaluate((n) => (location.hash = `#src/content/pages/blocks-${n}.md`), name);
    await page.waitForSelector('.mo-editor-inline-carousel', { state: 'attached' });
    await page.waitForTimeout(1500);
    const inEditor = (await measure()).filter((c) => c.items.length);
    if (onSite.length !== inEditor.length) {
      problems.push(`${label} (${name}): ${onSite.length} carousels on the site, ${inEditor.length} in the editor`);
      continue;
    }
    onSite.forEach((s, n) => {
      const e = inEditor[n];
      const at = `${label} (${name} ${n + 1})`;
      if (s.multi !== e.multi) return void problems.push(`${at}: Multi-aspect ratio is ${s.multi} on the site, ${e.multi} in the editor`);
      if (s.items.length !== e.items.length)
        return void problems.push(`${at}: ${s.items.length} items on the site, ${e.items.length} in the editor`);
      s.items.forEach((a, i) => {
        const b = e.items[i];
        const item = `${at}, item ${i + 1}`;
        if (a.card !== b.card)
          return void problems.push(
            `${item}: ${a.card ? 'a card' : 'a plain item'} on the site, ${b.card ? 'a card' : 'a plain item'} in the editor`,
          );
        if (a.card) {
          if (Math.abs(a.w - b.w) > 1.5)
            problems.push(`${item}: the card is ${a.w.toFixed(0)} px wide on the site, ${b.w.toFixed(0)} in the editor`);
          if (!a.media || !b.media)
            return void (
              a.media === b.media || problems.push(`${item}: the card's image is ${a.media ? 'only on the site' : 'only in the editor'}`)
            );
          if (Math.abs(a.media.w / a.media.h - b.media.w / b.media.h) > 0.02)
            problems.push(
              `${item}: the card's image has ratio ${(a.media.w / a.media.h).toFixed(2)} on the site, ${(b.media.w / b.media.h).toFixed(2)} in the editor`,
            );
          return;
        }
        if (s.full && e.full)
          return void (
            Math.abs(e.items[i].w - e.column) > 1.5 &&
            problems.push(`${item}: a full-screen item is ${b.w.toFixed(0)} px wide, the column ${e.column.toFixed(0)}`)
          );
        if (Math.abs(a.w / a.h - b.w / b.h) > 0.02)
          problems.push(`${item}: ratio ${(a.w / a.h).toFixed(2)} on the site, ${(b.w / b.h).toFixed(2)} in the editor`);
        else if (Math.abs(a.w - b.w) <= 1.5 && Math.abs(a.h - b.h) > 1.5)
          problems.push(
            `${item}: ${a.w.toFixed(0)} px wide in both, ${a.h.toFixed(0)} px high on the site, ${b.h.toFixed(0)} in the editor`,
          );
      });
    });
  }
  await page.close();
}

/** A video item takes its own thumbnail, as the Video block does: Media set to Video shows a Thumbnail in the item's sheet, Alt text only once one is set; the image chosen is the item's still. */
async function checkCarouselVideoThumbnail(width, height) {
  const label = `${width}px carousel video thumbnail`;
  if (!has('src/data/files')) return void console.log(`${label}: skipped, the site has no images in its Library, which the demo has.`);
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#new/pages'));
  await page.waitForSelector('.ProseMirror');
  await page.click('.ProseMirror');
  await page.keyboard.type('Hello');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  await pressInsert(page, 'click');
  await page.locator('dialog[open] button', { hasText: 'Images, videos or cards swiped sideways.' }).first().click();
  await page.waitForSelector('.mo-editor-inline-list-row-active [data-field="title"]');
  await page.locator('.mo-editor-inline-list-row-active .mo-editor-inline-list-slot[aria-label="Video"]').dispatchEvent('click');
  await page.waitForTimeout(900);
  await chooseKind(page, 'Video');
  await page.waitForTimeout(600);
  const sheet = () => page.locator('dialog[open], .mo-editor-side-sheet:not([hidden])').last();
  const text = async () => (await sheet().innerText()).replace(/\s+/g, ' ');
  if (!/Thumbnail/.test(await text())) problems.push(`${label}: the sheet of a video item has no Thumbnail`);
  if (/Alt text/.test(await text())) problems.push(`${label}: the video item has an Alt text before it has a thumbnail`);
  await sheet().getByLabel('Video link').first().fill('https://www.youtube.com/watch?v=aqz-KE-bpKQ');
  await page.waitForTimeout(700);
  if (/Alt text/.test(await text())) problems.push(`${label}: the video item has an Alt text before it has a thumbnail (with a link)`);
  // Change link has the link and the Thumbnail.
  await sheet().getByRole('button', { name: 'Change link', exact: true }).click();
  await page.waitForTimeout(500);
  await sheet()
    .locator('button', { hasText: /^Select image$/ })
    .first()
    .click();
  await page.waitForSelector('dialog[open] [data-media-tile]', { timeout: 8000 });
  await page.locator('dialog[open] [data-media-tile]').first().click();
  const use = page.locator('dialog[open]').getByRole('button', { name: /^(Use|Choose|Select)/ });
  if (await use.count()) await use.first().click();
  await page.waitForTimeout(900);
  if (!/Alt text/.test(await text())) problems.push(`${label}: the video item has no Alt text once it has a thumbnail (${await text()})`);
  const still = () => page.locator('.mo-editor-inline-carousel .mo-block-video__facade-image img').first().getAttribute('src');
  const src = await still();
  const host = (() => {
    try {
      return new URL(src ?? '', 'http://localhost').hostname;
    } catch {
      return '';
    }
  })();
  if (!src || host === 'ytimg.com' || host.endsWith('.ytimg.com') || src.includes('/_video/'))
    problems.push(`${label}: the item draws "${src}", not the chosen thumbnail`);
  await page.screenshot({ path: join(shots, `carousel-video-thumbnail-${width}.png`) });
  // Removing it (the image field's own Remove, in Change link) brings the video's own still back, and the Alt text goes.
  await sheet().getByRole('button', { name: 'Change link', exact: true }).click();
  await page.waitForTimeout(500);
  await sheet()
    .getByRole('button', { name: /^Remove/ })
    .first()
    .click({ timeout: 3000 })
    .catch(() => {});
  await page.waitForTimeout(700);
  if (/Alt text/.test(await text())) problems.push(`${label}: the Alt text stays after the thumbnail is removed`);
  if ((await still().catch(() => '')) === src) problems.push(`${label}: the item still draws the thumbnail after it is removed`);
  await page.close();
}

/** On the site a video item with a thumbnail draws it, with the play button and the title, and asks YouTube and Vimeo for nothing before a click (the Blocks page of the carousel, the last video item). */
async function checkCarouselVideoThumbnailSite(width, height) {
  const label = `${width}px carousel video thumbnail (site)`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  const asked = [];
  page.on('request', (r) => {
    if (/(^|\.)(youtube(-nocookie)?\.com|ytimg\.com|youtu\.be|vimeo\.com|vimeocdn\.com)$/.test(new URL(r.url()).hostname))
      asked.push(r.url());
  });
  if (!(await onTestPage(page, label))) return page.close();
  const item = page.locator('.mo-block-carousel .mo-block-video__facade-image img[src*="braies"]').first();
  if (!(await item.count())) problems.push(`${label}: no video item draws its own thumbnail on the carousel's Blocks page`);
  else {
    const frame = item.locator('xpath=ancestor::a[contains(concat(" ",normalize-space(@class)," ")," mo-block-video__facade ")][1]');
    if (!(await frame.locator('svg').count())) problems.push(`${label}: the video item with a thumbnail has no play button`);
    if (!/own thumbnail/.test((await frame.textContent()) ?? ''))
      problems.push(`${label}: the video item with a thumbnail has lost its title`);
    if (typeof (await item.getAttribute('alt')) !== 'string' || !(await item.getAttribute('alt')))
      problems.push(`${label}: the thumbnail has no alt text from the item`);
  }
  if (asked.length) problems.push(`${label}: YouTube or Vimeo was asked before a click (${asked[0]})`);
  await page.close();
}

/** Multi-aspect ratio: each item is as wide as its own picture, within 9:16 to 16:9, one row height for all, and the whole picture is shown (contained, never cut). */
async function checkCarouselMultiAspect(width, height) {
  const label = `${width}px carousel multi-aspect ratio`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('.mo-block-carousel:has(img[alt^="A mountain, "])').first();
  if (!(await root.count())) {
    problems.push(`${label}: no carousel with the ratio images on the Blocks page`);
    return page.close();
  }
  await root.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const items = await root.evaluate((el) =>
    [...el.querySelectorAll('[data-carousel-item] img[alt^="A mountain, "]')].map((img) => {
      const li = img.closest('[data-carousel-item]').getBoundingClientRect();
      return {
        alt: img.alt,
        w: li.width,
        h: li.height,
        fit: getComputedStyle(img).objectFit,
        cropped: img.style.transform !== '',
        natural: img.naturalWidth / img.naturalHeight,
      };
    }),
  );
  const want = { '9:16': 9 / 16, '1:1': 1, '4:3': 4 / 3, '16:9': 16 / 9, '21:9': 16 / 9, '1:3': 9 / 16 };
  if (items.length !== 6) problems.push(`${label}: expected 6 images, found ${items.length}`);
  const row = items[0]?.h;
  for (const it of items) {
    const key = /A mountain, ([\d:]+)/.exec(it.alt)?.[1] ?? '';
    const ratio = it.w / it.h;
    if (!(key in want) || Math.abs(ratio - want[key]) > 0.03)
      problems.push(`${label}: ${key} is ${ratio.toFixed(2)} wide / high, not ${want[key]?.toFixed(2)}`);
    if (Math.abs(it.h - row) > 1) problems.push(`${label}: ${key} is ${it.h}px high, the row is ${row}px`);
    // An item is as wide as its image's real ratio (the stored one is not used), within 9:16 to 16:9, and the image fills it.
    const real = Math.min(16 / 9, Math.max(9 / 16, it.natural));
    if (Math.abs(ratio - real) > 0.03)
      problems.push(`${label}: ${key} is ${ratio.toFixed(2)} wide / high, its image is ${real.toFixed(2)}`);
    if (it.fit !== 'cover') problems.push(`${label}: ${key} is drawn with object-fit ${it.fit}, not cover`);
    if (it.cropped) problems.push(`${label}: ${key} is cut`);
  }
  await page.close();
}

/** Images fill their items (owner, 2 Dec 2026: "The images don't fill their boxes"; plan 2026-12-02-carousel-rest-and-image-fill): in every multi-aspect ratio carousel of the Blocks page an
 * image item is as wide as its image's real ratio (kept within 9:16 to 16:9), its media box is its item's box within 1 px, the image fills the media box (object-fit cover), and nothing but the
 * image is drawn in it (no band, no blurred preview), at rest and scrolled part-way. */
async function checkCarouselImageFill(width, height) {
  const label = `${width}px carousel image fill`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const n = await page.locator('.mo-carousel.mo-is-multi-aspect [data-carousel-items]').count();
  if (!n) problems.push(`${label}: no multi-aspect ratio carousel on the Blocks page`);
  for (let k = 0; k < n; k++) {
    for (const part of [0, 0.5]) {
      const r = await page.evaluate(
        async ([k, part]) => {
          const row = document.querySelectorAll('.mo-carousel.mo-is-multi-aspect [data-carousel-items]')[k];
          row.scrollIntoView({ block: 'center' });
          row.scrollTo({ left: Math.round((row.scrollWidth - row.clientWidth) * part), behavior: 'instant' });
          // Every image has to have loaded (lazy ones are near now): scroll through the row once.
          await new Promise((res) => setTimeout(res, 1200));
          const bad = [];
          let seen = 0;
          for (const li of row.querySelectorAll('[data-carousel-item]')) {
            const media = li.querySelector('.mo-block-carousel__item-media');
            const img = media?.querySelector('img');
            if (!media || !img) continue;
            // A video keeps its own ratio; a leaving item's contents are shifted as a whole (its child), so the box to hold the media to is the child's.
            if (!img.complete || !img.naturalWidth || img.closest('.mo-block-video__facade')) continue;
            seen++;
            const a = (li.firstElementChild ?? li).getBoundingClientRect();
            const m = media.getBoundingClientRect();
            const i = img.getBoundingClientRect();
            const near = (x, y) => Math.abs(x - y) <= 1;
            const real = Math.min(16 / 9, Math.max(9 / 16, img.naturalWidth / img.naturalHeight));
            const name = img.alt || img.getAttribute('src');
            if (!near(a.left, m.left) || !near(a.right, m.right) || !near(a.top, m.top) || !near(a.bottom, m.bottom))
              bad.push(
                `${name}: the media box ${Math.round(m.left)}..${Math.round(m.right)} is not its item's ${Math.round(a.left)}..${Math.round(a.right)}`,
              );
            if (!near(m.left, i.left) || !near(m.right, i.right) || !near(m.top, i.top) || !near(m.bottom, i.bottom))
              bad.push(`${name}: the image does not fill its media box`);
            if (Math.abs(a.width / a.height - real) > 0.03)
              bad.push(`${name}: the item is ${(a.width / a.height).toFixed(2)} wide / high, its image is ${real.toFixed(2)}`);
            if (getComputedStyle(img).objectFit !== 'cover')
              bad.push(`${name}: object-fit is ${getComputedStyle(img).objectFit}, not cover`);
          }
          return { bad, seen };
        },
        [k, part],
      );
      for (const b of r.bad) problems.push(`${label}: carousel ${k} (${part}): ${b}`);
    }
  }
  await page.close();
}

/** The home page's first picture is loaded first: on the demo's home page (/) the first image of the first section is loading="eager" with fetchpriority="high" (the page's largest image), and every other image of the page's text is lazy. */
async function checkHomeFirstImage(width, height) {
  const label = `${width}px home first image`;
  if (!existsSync(join(ROOT, 'src/content/pages/home.md')))
    return void console.log(`${label}: skipped, the site has no home page content.`);
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.goto(new URL('/', site).href);
  const imgs = await page.evaluate(() =>
    [...document.querySelectorAll('main img, .mo-markdown img')].map((i) => ({
      src: i.getAttribute('src'),
      loading: i.getAttribute('loading'),
      priority: i.getAttribute('fetchpriority'),
    })),
  );
  if (imgs.length) {
    const [first, ...rest] = imgs;
    if (first.loading !== 'eager' || first.priority !== 'high')
      problems.push(
        `${label}: the first image (${first.src}) is not loading="eager" with fetchpriority="high" (${first.loading}, ${first.priority})`,
      );
    const wrong = rest.filter((i) => i.priority === 'high');
    if (wrong.length) problems.push(`${label}: ${wrong.length} later images also have fetchpriority="high"`);
  }
  await page.close();
}

/** A video item's box is the video's box, and no item is wider than the page's content (the owner's phone, 28 Nov 2026: a grey band above the video from the text's margin, and a 16:9 item wider than the screen): in the multi-aspect ratio carousel of videos every item's video starts at the item's top and is as high as the item, and the item is at most as wide as the carousel. */
async function checkCarouselVideoBox(width, height) {
  const label = `${width}px carousel video box`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('.mo-block-carousel:has(.mo-is-multi-aspect .mo-block-video__facade)').first();
  if (!(await root.count())) {
    problems.push(`${label}: no multi-aspect ratio carousel of videos on the Blocks page`);
    return page.close();
  }
  await root.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const m = await root.evaluate((el) => {
    const room = el.querySelector('.mo-carousel').getBoundingClientRect().width;
    const items = [...el.querySelectorAll('[data-carousel-item]')].map((li) => {
      const box = li.getBoundingClientRect();
      const video = li.querySelector('.mo-block-video__facade')?.getBoundingClientRect();
      return { w: box.width, h: box.height, videoTop: video ? video.top - box.top : null, videoH: video?.height ?? null };
    });
    return { room, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, items };
  });
  const videos = m.items.filter((i) => i.videoH !== null);
  if (!videos.length) problems.push(`${label}: no video item in it`);
  for (const [i, it] of videos.entries()) {
    if (Math.abs(it.videoTop) > 1) problems.push(`${label}: video ${i + 1} starts ${Math.round(it.videoTop)}px below its item's top`);
    if (Math.abs(it.videoH - it.h) > 1)
      problems.push(`${label}: video ${i + 1} is ${Math.round(it.videoH)}px high, its item ${Math.round(it.h)}px`);
  }
  for (const [i, it] of m.items.entries())
    if (it.w > m.room + 1) problems.push(`${label}: item ${i + 1} is ${Math.round(it.w)}px wide, the carousel ${Math.round(m.room)}px`);
  if (m.sw > m.vw) problems.push(`${label}: the page is ${m.sw}px wide on a ${m.vw}px screen`);
  await page.close();
}

/** A row of images and videos (owner, 1 Dec 2026): in every layout the video fills its item's media box exactly, as an image does (no bar, margin or offset), and at rest the next item peeks at the right edge (not in full-screen, which shows one item edge to edge). */
async function checkCarouselMixedRow(width, height) {
  const label = `${width}px carousel mixed row`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const count = await page
    .locator('.mo-block-carousel:has(.mo-block-video__facade):has(.mo-block-carousel__item-media img):not(:has(.mo-is-multi-aspect))')
    .count();
  if (count < 4)
    problems.push(`${label}: ${count} mixed image and video carousels on the Blocks page (expected one for each fixed layout)`);
  for (let n = 0; n < count; n++) {
    const root = page
      .locator('.mo-block-carousel:has(.mo-block-video__facade):has(.mo-block-carousel__item-media img):not(:has(.mo-is-multi-aspect))')
      .nth(n);
    await root.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const m = await root.evaluate((el) => {
      const vw = document.documentElement.clientWidth;
      const items = [...el.querySelectorAll('[data-carousel-item]')].map((li) => {
        const box = li.getBoundingClientRect();
        const media = li.querySelector('.mo-block-carousel__item-media')?.getBoundingClientRect();
        const facade = li.querySelector('.mo-block-video__facade')?.getBoundingClientRect();
        const play = li.querySelector('.mo-block-video__facade button, .mo-block-video__facade svg');
        return {
          x: box.left,
          w: box.width,
          video: !!facade,
          hasPlay: !!play,
          dx: facade && media ? Math.max(Math.abs(facade.left - media.left), Math.abs(facade.right - media.right)) : null,
          dy: facade && media ? Math.max(Math.abs(facade.top - media.top), Math.abs(facade.bottom - media.bottom)) : null,
        };
      });
      return { vw, items, layout: el.querySelector('.mo-carousel')?.className ?? '' };
    });
    const name = `carousel ${n + 1} (${m.layout.replace(/.*mo-is-([\w-]+).*/, '$1')})`;
    const videos = m.items.filter((i) => i.video);
    if (!videos.length) problems.push(`${label}: ${name} has no video item`);
    for (const [i, it] of videos.entries())
      if (it.dx > 1 || it.dy > 1)
        problems.push(
          `${label}: ${name}, video ${i + 1} is off its media box by ${Math.round(it.dx)}px across, ${Math.round(it.dy)}px down`,
        );
    // The rest rule (the leading strip clear, a whole item 16 px in) is checked on every row at every stop by checkRestStrips.
    if (process.env.MIXED_DEBUG)
      console.log(label, name, JSON.stringify(m.items.map((i) => ({ x: Math.round(i.x), w: Math.round(i.w), v: i.video, p: i.hasPlay }))));
  }
  await page.close();
}

/** A tap on a plain image opens it full screen (owner, 1 Dec 2026): the Lightbox opens at the tapped image, an item with a page does not open it, Escape closes it and the focus goes back; on a phone the images fill the screen edge to edge with 16 dp between two. */
// An item that links to a page is the shared element of the container transform (`ui/transitions.ts`). An element whose contents `content-visibility: auto` skips when the page
// appears again with Back has no captured new state, so its photo would fade instead of shrinking into the item. Every item with `data-mo-hero` is drawn, the lazy rows keep their rest.
async function checkCarouselHeroDrawn(width, height) {
  const label = `${width}px carousel hero drawn`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const m = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.mo-block-carousel [data-carousel-item]')];
    const skipped = (el) => getComputedStyle(el).contentVisibility === 'auto';
    const linked = items.filter((el) => el.querySelector('img[data-mo-hero]'));
    return {
      linked: linked.length,
      plain: linked.filter((el) => !el.closest('.mo-has-cards')).length,
      skippedLinked: linked.filter(skipped).length,
      lazy: items.filter((el) => !el.querySelector('img[data-mo-hero]')).filter(skipped).length,
    };
  });
  if (!m.linked) problems.push(`${label}: no carousel item with a page on the Blocks page`);
  if (!m.plain) problems.push(`${label}: no plain row with an item that links to a page`);
  if (m.skippedLinked)
    problems.push(
      `${label}: ${m.skippedLinked} items that link to a page skip their contents (content-visibility: auto), so Back cannot move their photo`,
    );
  if (!m.lazy) problems.push(`${label}: no item of a lazy row keeps content-visibility: auto`);
  await page.close();
}

// A move to a page and Back leave the note of the container transform in the tab (`ui/transitions.ts`, kept for Back). A later click in the same tab on an item that is cut off by its row
// names nothing, so the move is forward and Back is backward: a note left over must not name the page's image (QA of 0.19.9, step 4). Real Chromium, the plain row of the test page.
async function checkCarouselHeroStaleNote(width, height) {
  const label = `${width}px carousel stale note`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.addInitScript(() => {
    addEventListener('pagereveal', (e) => {
      const vt = e.viewTransition;
      if (!vt) return;
      const log = (types) => {
        const pseudos = document
          .getAnimations()
          .map((a) => a.effect?.pseudoElement ?? '')
          .filter((p) => p.includes('mo-hero'));
        const list = JSON.parse(sessionStorage.getItem('reveals') || '[]');
        list.push({ types, hero: pseudos.length > 0 });
        sessionStorage.setItem('reveals', JSON.stringify(list));
      };
      vt.ready.then(
        () => log([...vt.types]),
        () => log([...vt.types]),
      );
    });
  });
  if (!(await onTestPage(page, label))) return page.close();
  const test = page.url();
  const reveals = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('reveals') || '[]'));
  const link = page.locator('.mo-block-carousel:not(.mo-has-cards) a[href$="/saturn/"]').first();
  if (!(await link.count())) {
    problems.push(`${label}: no plain row with an item that links to the Saturn page`);
    return page.close();
  }
  // A finished move and Back, until the note is in the tab (the list may still be read when Back is revealed, which deletes it).
  let noted = false;
  for (let attempt = 0; attempt < 3 && !noted; attempt++) {
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await link.click();
    await page.waitForURL('**/saturn/', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.goBack();
    await page.waitForURL(test, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    noted = await page.evaluate(() => sessionStorage.getItem('mo-hero') !== null);
  }
  if (!noted) {
    problems.push(`${label}: no move and Back left the note of the move in the tab`);
    return page.close();
  }
  // The same tab: the Saturn item is cut off by the row's edge, and a click that does not scroll goes to its page.
  await page.evaluate(() => sessionStorage.setItem('reveals', '[]'));
  const cut = await link.evaluate((a) => {
    const row = a.closest('[data-carousel-items]');
    const item = a.closest('[data-carousel-item]');
    row.scrollLeft += item.getBoundingClientRect().left - row.getBoundingClientRect().left + item.getBoundingClientRect().width / 2;
    return new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done(a.getBoundingClientRect().left < row.getBoundingClientRect().left - 1))),
    );
  });
  if (!cut) {
    problems.push(`${label}: the Saturn item could not be cut off by its row`);
    return page.close();
  }
  await link.evaluate((a) => a.click());
  await page.waitForURL('**/saturn/', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const forward = (await reveals()).at(-1);
  if (!forward || forward.types.join() !== 'forward' || forward.hero)
    problems.push(`${label}: a cut-off item after a finished move and Back got ${JSON.stringify(forward)}, not forward with no mo-hero`);
  await page.evaluate(() => sessionStorage.setItem('reveals', '[]'));
  await page.goBack();
  await page.waitForURL(test, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(1500);
  const back = (await reveals()).at(-1);
  if (!back || back.types.join() !== 'backward' || back.hero)
    problems.push(`${label}: Back from it got ${JSON.stringify(back)}, not backward with no mo-hero`);
  await page.close();
}

async function checkCarouselImageTap(width, height) {
  const label = `${width}px carousel image tap`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('.mo-block-carousel:has([data-carousel-image])').first();
  if (!(await root.count())) {
    problems.push(`${label}: no carousel with a plain image on the Blocks page`);
    return page.close();
  }
  await root.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const dialog = root.locator('dialog[data-lightbox]');
  const open = () => dialog.evaluate((d) => d.open);
  // An item with a page does not open the viewer.
  const others = page.locator('.mo-block-carousel [data-carousel-item]:has(a.mo-block-carousel__item[href])').first();
  if (await others.count()) {
    const before = await page.evaluate(() => location.href);
    await others.evaluate((el) => el.querySelector('a').addEventListener('click', (e) => e.preventDefault(), { once: true }));
    await others.locator('a.mo-block-carousel__item').click({ force: true });
    if (await page.locator('dialog[data-lightbox][open]').count()) problems.push(`${label}: an item with a page opens the viewer`);
    if ((await page.evaluate(() => location.href)) !== before) problems.push(`${label}: the page address changed on a prevented click`);
  }
  const image = root.locator('.mo-block-carousel__item[data-carousel-image]').first();
  await image.scrollIntoViewIfNeeded();
  await image.click();
  if (!(await open())) {
    problems.push(`${label}: a tap on a plain image does not open the viewer`);
    return page.close();
  }
  const count = (await dialog.locator('[data-lightbox-count]').textContent())?.trim() ?? '';
  if (!/^\d+\D+\d+$/.test(count)) problems.push(`${label}: the viewer's count reads "${count}"`);
  // The page's action bar does not show through under the count while the viewer is open.
  const bars = await page.evaluate(() => [...document.querySelectorAll('.mo-action-bar')].map((b) => getComputedStyle(b).visibility));
  if (bars.some((v) => v !== 'hidden')) problems.push(`${label}: the action bar shows under the open viewer`);
  await page.waitForTimeout(400);
  const m = await dialog.evaluate((d) => {
    const vw = document.documentElement.clientWidth;
    const items = [...d.querySelectorAll('.mo-lightbox__item')].map((li) => li.getBoundingClientRect());
    const first = d.querySelector('.mo-lightbox__item img')?.getBoundingClientRect();
    return {
      vw,
      items: items.length,
      firstLeft: items[0]?.left,
      firstWidth: items[0]?.width,
      gap: items[1] ? items[1].left - items[0].right : null,
      imgW: first?.width,
    };
  });
  if (!m.items) problems.push(`${label}: the viewer has no images`);
  if (width < 600) {
    // The index of the tapped image may be later than the first: the items are laid out in a row, so measure the one in view.
    if (Math.round(m.firstWidth) !== m.vw)
      problems.push(`${label}: a viewer slide is ${Math.round(m.firstWidth)}px wide on a ${m.vw}px screen (edge to edge)`);
    if (m.gap !== null && Math.round(m.gap) !== 16)
      problems.push(`${label}: the gap between viewer slides is ${Math.round(m.gap)}px, not 16`);
  }
  await page.keyboard.press('Escape');
  await page
    .waitForFunction((d) => !d.open, await dialog.elementHandle(), { timeout: 3000 })
    .catch(() => {
      problems.push(`${label}: Escape does not close the viewer`);
    });
  if (!(await page.evaluate(() => !!document.activeElement?.closest('[data-carousel-item]'))))
    problems.push(`${label}: the focus does not go back to the carousel item`);
  await page.close();
}

/** A tap on a video opens it in the Lightbox (owner, 1 Dec 2026): the video is in the viewer's slide, plays there (its address has autoplay, only for the one in view), is shown whole (its box inside the slide, in its own proportions) and the row's own play button did not start it; Escape closes and the focus goes back. */
async function checkCarouselVideoTap(width, height) {
  const label = `${width}px carousel video tap`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('.mo-block-carousel:has([data-carousel-video])').first();
  if (!(await root.count())) {
    problems.push(`${label}: no carousel with a plain video on the Blocks page`);
    return page.close();
  }
  // Each case opens one video and closes it one way: a landscape video closed with Escape, a portrait one (multi-aspect carousel) closed with the Close button.
  const cases = [
    { name: 'landscape video', pick: () => root.locator('[data-carousel-video]').first(), close: 'Escape' },
    {
      name: 'portrait video',
      pick: () => page.locator('[data-carousel-video][data-aspect="0.5625"]').first(),
      close: 'button',
    },
    { name: 'landscape video', pick: () => root.locator('[data-carousel-video]').first(), close: 'button' },
  ];
  for (const c of cases) {
    const tag = `${label} (${c.name}, closed with ${c.close})`;
    const video = c.pick();
    if (!(await video.count())) {
      problems.push(`${tag}: no such video on the Blocks page`);
      continue;
    }
    const block = video.locator('xpath=ancestor::*[@data-carousel-block][1]');
    await block.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    const dialog = block.locator('dialog[data-lightbox]');
    await video.scrollIntoViewIfNeeded();
    await video.locator('a[data-video]').click();
    if (!(await dialog.evaluate((d) => d.open))) {
      problems.push(`${tag}: a tap on a video does not open the viewer`);
      continue;
    }
    if (await video.locator('iframe').count()) problems.push(`${tag}: the video started in the row, not in the viewer`);
    await page.waitForTimeout(600);
    const m = await dialog.evaluate((d) => {
      const frames = [...d.querySelectorAll('iframe[data-src]')];
      const on = frames.filter((f) => f.getAttribute('src'));
      const f = on[0];
      const slide = f?.closest('li')?.getBoundingClientRect();
      const box = f?.getBoundingClientRect();
      const wrap = f?.closest('.mo-lightbox__video')?.getBoundingClientRect();
      const want = Number(f?.closest('.mo-lightbox__video')?.style.getPropertyValue('--mo-comp-lightbox-ratio')) || 16 / 9;
      return {
        frames: frames.length,
        playing: on.length,
        src: f?.getAttribute('src') ?? '',
        inside:
          !!slide &&
          box.left >= slide.left - 1 &&
          box.right <= slide.right + 1 &&
          box.top >= slide.top - 1 &&
          box.bottom <= slide.bottom + 1,
        ratio: box ? box.width / box.height : 0,
        want,
        wide: box?.width ?? 0,
        fills: !!box && !!wrap && Math.abs(box.width - wrap.width) < 1.5 && Math.abs(box.height - wrap.height) < 1.5,
      };
    });
    const arrows = await dialog.evaluate((d) =>
      [...d.querySelectorAll('.mo-lightbox__previous, .mo-lightbox__next')].map((b) => ({
        shown: getComputedStyle(b).display !== 'none' && getComputedStyle(b).visibility !== 'hidden' && b.getClientRects().length > 0,
      })),
    );
    if (width < 600 && arrows.some((a) => a.shown))
      problems.push(`${tag}: Previous or Next is drawn or focusable on a phone (swipe is the way)`);
    if (width >= 840 && !arrows.some((a) => a.shown)) problems.push(`${tag}: no Previous or Next on a computer`);
    if (!m.frames) problems.push(`${tag}: the viewer has no video`);
    else {
      if (m.playing !== 1) problems.push(`${tag}: ${m.playing} videos are loaded in the viewer, not only the one in view`);
      if (!/autoplay=1/.test(m.src)) problems.push(`${tag}: the video in the viewer does not play at once (${m.src})`);
      if (c.name === 'portrait video' && m.want >= 1)
        problems.push(`${tag}: the video picked is not portrait (ratio ${m.want.toFixed(2)})`);
      if (!m.inside) problems.push(`${tag}: the video is cropped by its slide`);
      if (!m.fills) problems.push(`${tag}: the video's frame does not fill its box`);
      if (Math.abs(m.ratio - m.want) > 0.02)
        problems.push(`${tag}: the video is drawn ${m.ratio.toFixed(2)}, not ${m.want.toFixed(2)} (its own proportions)`);
      if (m.wide < 200) problems.push(`${tag}: the video is only ${Math.round(m.wide)} px wide`);
    }
    if (c.close === 'Escape') await page.keyboard.press('Escape');
    else await dialog.getByRole('button', { name: /close/i }).first().click();
    await page
      .waitForFunction((d) => !d.open, await dialog.elementHandle(), { timeout: 3000 })
      .catch(() => problems.push(`${tag}: ${c.close} does not close the viewer`));
    // The viewer leaves with its exit (dialog.css) and empties its track after it: wait for that, not for a fixed time.
    await page.waitForFunction((d) => !d.querySelector('iframe'), await dialog.elementHandle(), { timeout: 3000 }).catch(() => {});
    if (await dialog.locator('iframe').count()) problems.push(`${tag}: the video stays in the closed viewer`);
    const focus = await page.evaluate(() => {
      const a = document.activeElement;
      return { onItem: !!a?.closest('[data-carousel-item]'), what: a ? `${a.tagName.toLowerCase()}.${a.className}` : 'nothing' };
    });
    if (!focus.onItem) problems.push(`${tag}: the focus does not go back to the carousel item (it is on ${focus.what})`);
  }
  await page.close();
}

/** No item is wider than the screen (the owner, 28 Nov 2026): in every multi-aspect ratio carousel on the Blocks page (images, videos, mixed, uncontained) each item is at most the carousel's width, which is the screen minus both margins on a phone, and the page does not scroll sideways. */
async function checkCarouselWidthCap(width, height) {
  const label = `${width}px carousel width cap`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const m = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const lists = [...document.querySelectorAll('.mo-carousel.mo-is-multi-aspect')].map((c) => {
      const room = c.getBoundingClientRect().width;
      return { room, widths: [...c.querySelectorAll('[data-carousel-item]')].map((li) => li.getBoundingClientRect().width) };
    });
    return { vw, sw: document.documentElement.scrollWidth, lists };
  });
  if (m.lists.length < 4)
    problems.push(
      `${label}: only ${m.lists.length} multi-aspect ratio carousels on the Blocks page (expected the images, videos, mixed and uncontained ones)`,
    );
  for (const [n, l] of m.lists.entries())
    for (const [i, w] of l.widths.entries()) {
      if (w > l.room + 1)
        problems.push(`${label}: carousel ${n + 1}, item ${i + 1} is ${Math.round(w)}px wide, the carousel ${Math.round(l.room)}px`);
      if (w > m.vw - 32 + 1)
        problems.push(`${label}: carousel ${n + 1}, item ${i + 1} is ${Math.round(w)}px wide on a ${m.vw}px screen with 16px margins`);
    }
  if (m.sw > m.vw) problems.push(`${label}: the page is ${m.sw}px wide on a ${m.vw}px screen`);
  await page.close();
}

/** Home and End on a focused item go to the first and the last item and move only the row, never the page (the page's own End key scrolled it to the bottom; scrollIntoView landed an item under the sticky bars). Every carousel on the Blocks page that has focusable items. */
async function checkCarouselKeys(width, height) {
  const label = `${width}px carousel Home and End`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const n = await page.locator('[data-carousel-block] [data-carousel-items]').count();
  for (let k = 0; k < n; k++) {
    const row = page.locator('[data-carousel-block] [data-carousel-items]').nth(k);
    const item = row.locator('[data-carousel-item]').first();
    await item.scrollIntoViewIfNeeded();
    const focusable = await item.evaluate((el) => el.tabIndex === 0 || !!el.querySelector('a[href], button'));
    if (!focusable) continue;
    const target = await item.evaluate((el) => (el.tabIndex === 0 ? el : el.querySelector('a[href], button')) && true);
    if (!target) continue;
    await item.evaluate((el) => (el.tabIndex === 0 ? el : el.querySelector('a[href], button')).focus());
    const y = await page.evaluate(() => Math.round(scrollY));
    const where = () =>
      row.evaluate((r) => [...r.querySelectorAll('[data-carousel-item]')].indexOf(document.activeElement?.closest('[data-carousel-item]')));
    const count = await row.locator('[data-carousel-item]').count();
    await page.keyboard.press('End');
    await page.waitForTimeout(150);
    if ((await where()) !== count - 1) problems.push(`${label}: carousel ${k + 1}: End did not focus the last item`);
    if (Math.abs((await page.evaluate(() => Math.round(scrollY))) - y) > 1)
      problems.push(`${label}: carousel ${k + 1}: End scrolled the page`);
    await page.keyboard.press('Home');
    await page.waitForTimeout(150);
    if ((await where()) !== 0) problems.push(`${label}: carousel ${k + 1}: Home did not focus the first item`);
    if (Math.abs((await page.evaluate(() => Math.round(scrollY))) - y) > 1)
      problems.push(`${label}: carousel ${k + 1}: Home scrolled the page`);
  }
  await page.close();
}

/** A carousel in a right-to-left page (dir="rtl" on the page before it loads) works as in a left-to-right one: no page error (the layout read scrollLeft and offsetLeft as if left to right and threw), the row's Next and then Previous
 * buttons take it to the end and back to 0 (scrollLeft runs 0 down to a negative number there), and the Previous and Next buttons do not flicker at the end, which they did when the masks were laid out wrongly (owner's PM, 2 Dec 2026). */
async function checkCarouselRtl(width, height) {
  const label = `${width}px carousel right to left`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/<html/, '<html dir="rtl"') });
  });
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  if ((await page.evaluate(() => document.documentElement.dir)) !== 'rtl') problems.push(`${label}: the page did not load right to left`);
  for (const layout of ['multi-browse', 'hero']) {
    const block = page.locator(`[data-carousel-block]:has([data-carousel-layout="${layout}"])`).first();
    if (!(await block.count())) continue;
    await block.scrollIntoViewIfNeeded();
    await block.hover();
    const row = block.locator('[data-carousel-items]');
    const left = () => row.evaluate((r) => Math.round(r.scrollLeft));
    const next = block.locator('[data-carousel-next]');
    const previous = block.locator('[data-carousel-previous]');
    if ((await left()) !== 0) problems.push(`${label}: ${layout}: the row does not start at 0`);
    // Next until the row ends: it reads from the right, so scrollLeft goes down.
    const press = async (button, name) => {
      try {
        await button.click({ timeout: 3000 });
        await page.waitForTimeout(1000);
        return true;
      } catch {
        problems.push(`${label}: ${layout}: the ${name} button could not be pressed (hidden or moving)`);
        return false;
      }
    };
    for (let n = 0; n < 12 && (await next.isVisible()); n++) if (!(await press(next, 'Next'))) break;
    const end = await left();
    if (end >= 0) problems.push(`${label}: ${layout}: Next did not move the row (scrollLeft ${end})`);
    // At the end the buttons stand still: Previous shown, Next hidden, for 12 frames in a row.
    const flicker = await block.evaluate(async (b) => {
      const seen = new Set();
      for (let i = 0; i < 12; i++) {
        seen.add(`${b.querySelector('[data-carousel-previous]').hidden}/${b.querySelector('[data-carousel-next]').hidden}`);
        await new Promise(requestAnimationFrame);
      }
      return [...seen];
    });
    if (flicker.length !== 1 || flicker[0] !== 'false/true')
      problems.push(`${label}: ${layout}: the buttons at the end are ${flicker.join(' and ')}, not Previous shown and Next hidden`);
    await block.hover();
    for (let n = 0; n < 12 && (await previous.isVisible()); n++) if (!(await press(previous, 'Previous'))) break;
    const back = await left();
    if (back !== 0) problems.push(`${label}: ${layout}: Previous did not bring the row back to 0 (scrollLeft ${back})`);
  }
  await page.close();
}

/** Previous and Next are for a mouse or the keyboard, never for a touch screen (M3, Desktop components: "hover or focus"; the Architect's ruling, 2 Dec 2026). On a phone with touch every carousel of the Blocks page is
 * tapped on its first item (the viewer an image or video opens is closed again): none of them shows the buttons then, whatever the tap focused. On a computer, a keyboard that focuses an item shows them. */
async function checkCarouselTouchNav(width, height, touch) {
  const label = `${width}px carousel buttons ${touch ? 'on touch' : 'on the keyboard'}`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const blocks = page.locator('[data-carousel-block]');
  const n = await blocks.count();
  if (!n) problems.push(`${label}: no carousel on the Blocks page`);
  const nav = (block) => block.evaluate((el) => getComputedStyle(el.querySelector('.mo-carousel__nav')).display);
  for (let k = 0; k < n; k++) {
    const block = blocks.nth(k);
    await block.scrollIntoViewIfNeeded();
    const layout = await block.evaluate((el) => el.querySelector('[data-carousel-layout]')?.dataset.carouselLayout ?? 'uncontained');
    const at = `carousel ${k + 1} (${layout})`;
    const item = block.locator('[data-carousel-item]').first();
    if (touch) {
      // An item with a page goes to it on a tap; this unit measures the buttons, not the navigation, so the tap's link is not followed (as in checkCarouselImageTap).
      await item.evaluate((el) => el.querySelector('a[href]')?.addEventListener('click', (e) => e.preventDefault(), { once: true }));
      await item.tap({ timeout: 3000 }).catch(() => {});
      // The viewer an image or video opens is closed with a tap on its close button, as on a phone (an Escape key would make the item's focus a keyboard focus).
      const close = block.locator('dialog[open] [data-dialog-close]');
      if (await close.count()) {
        await close.first().tap();
        await page.waitForTimeout(300);
      }
      if ((await nav(block)) !== 'none') problems.push(`${label}: ${at} shows Previous and Next after a tap on its first item`);
    } else {
      const focusable = await item.evaluate((el) => (el.tabIndex === 0 ? el : el.querySelector('a[href], button')) && true);
      if (!focusable || layout === 'hero') continue;
      await item.evaluate((el) => (el.tabIndex === 0 ? el : el.querySelector('a[href], button')).blur?.());
      await page.keyboard.press('Tab');
      await block.evaluate((el) =>
        (el.querySelector('[data-carousel-item]').tabIndex === 0
          ? el.querySelector('[data-carousel-item]')
          : el.querySelector('[data-carousel-item] a[href], [data-carousel-item] button')
        ).focus(),
      );
      await page.keyboard.press('ArrowRight');
      if ((await nav(block)) === 'none') problems.push(`${label}: ${at} does not show Previous and Next when the keyboard has focus in it`);
      await page.evaluate(() => document.activeElement?.blur());
    }
  }
  await page.close();
}

/** The focus ring of the last item at the end of a multi-browse or hero row is fully visible (QA of #1384: the row's 16 px end clip cut the ring's right side): Tab to the last item scrolled to the
 * end; its outline (width and offset) must lie inside the row's clip, on the end side (left in right to left). */
/** Keyboard focus in a multi-browse or hero row (QA of #1384; Architect, 2 Dec 2026; M3 Accessibility: "Tab or Arrows: Moves to the previous or next carousel item"): every item that takes
 * keyboard focus is scrolled to its snap place and drawn large (no mask inset), its ring is M3's focus indicator on the visible card, a closed rectangle, and the last one rests at the
 * row's end with its whole ring inside the end clip. Reduced motion scrolls at once. A focus that is not from the keyboard does not scroll. 16 px clip stays at every item. */
async function checkCarouselEndFocusRing(width, height, rtl) {
  const label = `${width}px carousel end focus ring${rtl ? ' (right to left)' : ''}`;
  const open = async (reducedMotion) => {
    const page = await browser.newPage({
      viewport: { width, height },
      locale: 'en-US',
      reducedMotion: reducedMotion ? 'reduce' : 'no-preference',
    });
    page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
    if (rtl)
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const res = await route.fetch();
        await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
      });
    if (!(await onTestPage(page, label))) {
      await page.close();
      return null;
    }
    await page.waitForTimeout(800);
    return page;
  };
  // The row has no clip of its own (owner, 3 Dec 2026: the screen cuts what leaves, not the padding).
  const want = 'none';
  const measure = (i, index) =>
    document.querySelectorAll('[data-carousel-block]')[i] &&
    (() => {
      const row = document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]');
      const items = [...row.querySelectorAll('[data-carousel-item]')];
      const item = items[index];
      const rtl = getComputedStyle(row).direction === 'rtl';
      const mask = item.querySelector('[data-carousel-mask]') || item;
      const el = item.querySelector('[data-carousel-ring]') || item;
      const maskInset = parseFloat(getComputedStyle(mask).getPropertyValue('--mo-comp-carousel-mask-inset') || '0') || 0;
      const r = el.getBoundingClientRect();
      const ring = getComputedStyle(el);
      const box = row.getBoundingClientRect();
      const reach = parseFloat(ring.outlineWidth) + parseFloat(ring.outlineOffset);
      const left = Math.max(box.left, 0);
      const right = Math.min(box.right, document.documentElement.clientWidth);
      const clip = getComputedStyle(row).clipPath;
      // The end side of the row's clip: what the clip leaves of the row, in pixels from the screen's edge.
      const cut = parseFloat(/inset\(0px (\d+(?:\.\d+)?)px/.exec(clip)?.[1] ?? '0');
      const cutLeft = parseFloat(/inset\(0px 0px 0px (\d+(?:\.\d+)?)px/.exec(clip)?.[1] ?? '0');
      const endLine = rtl ? left + cutLeft : right - cut;
      return {
        focused: document.activeElement === item,
        shown: ring.outlineStyle !== 'none' && parseFloat(ring.outlineWidth) > 0,
        itemRing: getComputedStyle(item).outlineStyle,
        // How much narrower than its mask's box the item is drawn: the inset less what the mask reaches beyond the item (--mo-comp-carousel-mask-grow, Multi-browse's second last rest).
        inset: maskInset - (parseFloat(getComputedStyle(item).getPropertyValue('--mo-comp-carousel-mask-grow')) || 0),
        ringInset: r.width ? (item.getBoundingClientRect().width - r.width) / 2 : 0,
        centered: !!row.closest('.mo-carousel')?.classList.contains('mo-carousel__center'),
        // The whole ring (the card's box grown by its reach) lies inside the row's clip.
        inside: rtl
          ? r.left - reach >= endLine - 0.5 && r.right + reach <= box.right + 0.5
          : r.left - reach >= box.left - 0.5 && r.right + reach <= endLine + 0.5,
        radius: ring.borderTopLeftRadius,
        maskRadius: getComputedStyle(mask).borderTopLeftRadius,
        reach,
        scrolled: Math.abs(row.scrollLeft),
        max: row.scrollWidth - row.clientWidth,
        clip,
        width: r.width,
        maskWidth: mask.getBoundingClientRect().width - 2 * maskInset,
        sameBox:
          Math.abs(r.left - (mask.getBoundingClientRect().left + maskInset)) < 1.5 &&
          Math.abs(r.width - (mask.getBoundingClientRect().width - 2 * maskInset)) < 1.5,
      };
    })();
  const probe = async (reducedMotion) => {
    const page = await open(reducedMotion);
    if (!page) return;
    const n = await page.locator('[data-carousel-block]').count();
    let measured = 0;
    for (let k = 0; k < n; k++) {
      const layout = await page.evaluate((i) => {
        const block = document.querySelectorAll('[data-carousel-block]')[i];
        block.scrollIntoView({ block: 'center' });
        return block.querySelector('[data-carousel-layout]')?.dataset.carouselLayout ?? 'uncontained';
      }, k);
      if (layout !== 'multi-browse' && layout !== 'hero') continue;
      const count = await page.evaluate(
        (i) => document.querySelectorAll('[data-carousel-block]')[i].querySelectorAll('[data-carousel-item]').length,
        k,
      );
      if (count < 3) continue;
      measured++;
      await page.evaluate(
        (i) => (document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]').scrollLeft = 0),
        k,
      );
      await page.waitForTimeout(500);
      // Keyboard modality first (the ring is the :focus-visible one), then each item takes the focus.
      await page.keyboard.press('Tab');
      for (let index = 0; index < count; index++) {
        const at = `${label}${reducedMotion ? ' (reduced motion)' : ''}: carousel ${k + 1} (${layout}) item ${index + 1}`;
        await page.evaluate(
          ([i, index]) =>
            document
              .querySelectorAll('[data-carousel-block]')
              [i].querySelectorAll('[data-carousel-item]')
              [index].focus({ preventScroll: true }),
          [k, index],
        );
        await page.waitForTimeout(reducedMotion ? 150 : 1100);
        const r = await page.evaluate(`(${measure.toString()})(${k}, ${index})`);
        // A centre-aligned hero's first and last items are small by design (M3: padding on both sides of the container).
        const smallByDesign = r.centered && (index === 0 || index === count - 1);
        if (!r.focused) problems.push(`${at}: does not take the focus`);
        else if (!r.shown) problems.push(`${at}: the focused item's card has no focus ring`);
        else {
          if (r.itemRing !== 'none')
            problems.push(`${at}: the ring is also drawn on the item's layout box, which is not where the card is`);
          if (r.inset > 0.5 && !smallByDesign) problems.push(`${at}: the focused item is drawn narrowed by ${r.inset} px, not large`);
          if (!r.sameBox) problems.push(`${at}: the ring's box is not the card's box (the mask less its inset)`);
          if (r.radius !== r.maskRadius) problems.push(`${at}: the ring's corner radius ${r.radius} is not the card's ${r.maskRadius}`);
          if (!r.inside) problems.push(`${at}: the ring lies outside the row's clip (it is cut)`);
          const lastItem = index === count - 1;
          if (r.clip !== want) problems.push(`${at}: the row's clip is ${r.clip}, not ${want}`);
          if (lastItem && !smallByDesign && r.max - r.scrolled > 2)
            problems.push(`${at}: the last item does not rest at the end of the row (${Math.round(r.scrolled)} of ${Math.round(r.max)})`);
        }
      }
    }
    if (!measured) problems.push(`${label}: no multi-browse or hero carousel was checked`);
    await page.close();
  };
  await probe(false);
  await probe(true);
  // A focus that is not from the keyboard does not scroll: after a click elsewhere the first row stays where it was.
  const page = await open(false);
  if (!page) return;
  const first = await page.evaluate(() => {
    const block = [...document.querySelectorAll('[data-carousel-block]')].find((b) =>
      ['multi-browse', 'hero'].includes(b.querySelector('[data-carousel-layout]')?.dataset.carouselLayout),
    );
    block.scrollIntoView({ block: 'center' });
    return [...document.querySelectorAll('[data-carousel-block]')].indexOf(block);
  });
  const before = await page.evaluate(
    (i) => Math.abs(document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]').scrollLeft),
    first,
  );
  // A real click on a card takes the focus without :focus-visible.
  const point = await page.evaluate((i) => {
    const item = document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-item][tabindex]');
    const r = (item?.querySelector('[data-carousel-mask]') ?? item)?.getBoundingClientRect();
    return r ? [r.left + r.width / 2, r.top + 8] : null;
  }, first);
  if (point) await page.mouse.click(point[0], point[1]);
  await page.waitForTimeout(1100);
  const after = await page.evaluate(
    (i) => Math.abs(document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]').scrollLeft),
    first,
  );
  if (Math.abs(after - before) > 1)
    problems.push(`${label}: a focus without the keyboard scrolled the row (${Math.round(before)} to ${Math.round(after)})`);
  await page.close();
}

/** Multi-browse and hero (owner, 3 Dec 2026: "The item should slide out from the screen. Not from under the padding on the right."; M3 Carousel Accessibility: "carousels ... reach the edges of the window
 * to avoid clipping visuals"): the scrollable row spans the viewport from edge to edge, nothing clips it (no clip-path on the row, its items or its ancestors up to the page), and the item that leaves at either end is
 * cut by the viewport, not by a box inside it: scrolled to start, middle, near the end and the end, an item's drawn box reaches the viewport's edge (its mask's box less the mask's own clip) and no ancestor's overflow
 * or clip cuts the row narrower than the viewport. Left to right and right to left. */
async function checkCarouselEdgeBleed(width, height, rtl, gutter = '') {
  const label = `${width}px carousel edge bleed${gutter ? ` (page gutter ${gutter})` : ''}${rtl ? ' (right to left)' : ''}`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  // A page whose gutter is wider than 16 dp (the row reaches out by the gutter, so it must still reach the screen's edges).
  if (gutter) await page.addStyleTag({ content: `:root { --mo-comp-theme-page-gutter: ${gutter}; }` });
  await page.waitForTimeout(800);
  const n = await page.locator('[data-carousel-block]').count();
  let measured = 0;
  for (let k = 0; k < n; k++) {
    const layout = await page.evaluate((i) => {
      const block = document.querySelectorAll('[data-carousel-block]')[i];
      block.scrollIntoView({ block: 'center' });
      return block.querySelector('[data-carousel-layout]')?.dataset.carouselLayout ?? 'uncontained';
    }, k);
    if (layout !== 'multi-browse' && layout !== 'hero') continue;
    measured++;
    for (const fraction of [0, 0.4, 0.8, 1]) {
      const r = await page.evaluate(
        async ([i, fraction]) => {
          const block = document.querySelectorAll('[data-carousel-block]')[i];
          const row = block.querySelector('[data-carousel-items]');
          const dir = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
          row.style.scrollSnapType = 'none';
          row.scrollLeft = dir * fraction * (row.scrollWidth - row.clientWidth);
          await new Promise((res) => setTimeout(res, 600));
          const vw = document.documentElement.clientWidth;
          const box = row.getBoundingClientRect();
          // What cuts the row: a clip-path on it or an ancestor, and an overflow on an ancestor that is narrower than the viewport.
          const cuts = [];
          for (let el = row; el && el !== document.documentElement; el = el.parentElement) {
            const cs = getComputedStyle(el);
            if (cs.clipPath !== 'none') cuts.push(`${el.className || el.tagName} clip-path ${cs.clipPath}`);
            if (/paint|content|strict/.test(cs.contain) && (el !== row || cs.contain.includes('paint'))) {
              const b = el.getBoundingClientRect();
              if (b.left > 0.5 || b.right < vw - 0.5) cuts.push(`${el.className || el.tagName} contain ${cs.contain}`);
            }
            if ((cs.maskImage !== 'none' && cs.maskImage) || (cs.webkitMaskImage !== 'none' && cs.webkitMaskImage))
              cuts.push(`${el.className || el.tagName} mask ${cs.maskImage}`);
            if (el !== row && cs.overflowX !== 'visible') {
              const b = el.getBoundingClientRect();
              if (b.left > 0.5 || b.right < vw - 0.5)
                cuts.push(`${el.className || el.tagName} overflow ${cs.overflowX} ${Math.round(b.left)}..${Math.round(b.right)}`);
            }
          }
          const insets = (clip) => {
            const m = /inset\(([^)]*?)(?:\s+round[^)]*)?\)/.exec(clip || '');
            if (!m) return { right: 0, left: 0 };
            const [t, rr = t, b = t, l = rr] = m[1].trim().split(/\s+/).map(parseFloat);
            return { right: rr, left: l };
          };
          // An item whose drawn box crosses a viewport edge is cut by the screen: the pixel just inside that edge, at the item's middle, is the item's own (a clip inside the screen would leave it to the page).
          const unseen = [];
          for (const item of row.querySelectorAll('[data-carousel-item]')) {
            const mask = item.querySelector('[data-carousel-mask]') || item;
            const b = mask.getBoundingClientRect();
            const cut = insets(getComputedStyle(mask).clipPath);
            const from = b.left + cut.left;
            const to = b.right - cut.right;
            if (to - from < 1) continue;
            const y = Math.min(Math.max(b.top + b.height / 2, 1), innerHeight - 1);
            for (const [crosses, x] of [
              [to > vw + 0.5 && from < vw - 4, vw - 2],
              [from < -0.5 && to > 4, 2],
            ]) {
              if (!crosses) continue;
              // Previous and Next sit over the row on a computer: the item only has to be under the point.
              const under = document.elementsFromPoint(x, y).some((e) => e.closest('[data-carousel-item]') === item);
              if (!under) unseen.push(`${Math.round(from)}..${Math.round(to)} at x ${x}`);
            }
          }
          return { left: box.left, right: box.right, vw, cuts, unseen };
        },
        [k, fraction],
      );
      const at = `${label}: carousel ${k + 1} (${layout}) at ${Math.round(fraction * 100)} %`;
      if (Math.abs(r.left) > 1 || Math.abs(r.right - r.vw) > 1)
        problems.push(`${at}: the row is ${r.left}..${r.right} of ${r.vw} px, not edge to edge`);
      if (r.cuts.length) problems.push(`${at}: something inside the screen cuts the row: ${r.cuts.join('; ')}`);
      if (r.unseen.length) problems.push(`${at}: an item that leaves through the screen's edge is cut before it: ${r.unseen.join('; ')}`);
    }
  }
  if (!measured) problems.push(`${label}: no multi-browse or hero carousel on the Blocks page`);
  await page.close();
}

/** A multi-browse and a hero carousel at rest show only their own arrangement (owner, 3 Dec 2026: "The resting state should have 16px right margin", "When resting only a large medium and small item should be
 * visible"): at the scroll start, the scroll end and every rest between (each item brought to its place), every item painted inside the screen stands wholly between the 16 dp strips, the strips at both sides paint no
 * item (hit-tested across the strip at several heights, so a sliver the boxes' arithmetic misses is caught), and there are as many items as the arrangement has (multi-browse at least a large, a medium and a small one;
 * hero a large and a small one; centre-aligned hero small, large, small), with no empty space at either end (the items reach from strip to strip), and at the second last item's own rest in multi-browse
 * small, large, small (owner, 3 Dec 2026). What is painted is measured: the mask's box less its clip-path inset, inside the viewport. Left to right and right to left. */
async function checkCarouselRestArrangement(width, height, rtl) {
  const label = `${width}px carousel rest arrangement${rtl ? ' (right to left)' : ''}`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const n = await page.locator('[data-carousel-block]').count();
  let measured = 0;
  for (let k = 0; k < n; k++) {
    const kind = await page.evaluate((i) => {
      const block = document.querySelectorAll('[data-carousel-block]')[i];
      const c = block.querySelector('[data-carousel-layout]');
      block.scrollIntoView({ block: 'center' });
      return c ? `${c.dataset.carouselLayout}${c.dataset.carouselAlignment === 'center' ? '-center' : ''}` : 'uncontained';
    }, k);
    if (!/^(multi-browse|hero)/.test(kind)) continue;
    measured++;
    // The rests: the start, every item's own place (as the keyboard and a swipe's snap bring it), the end.
    const rests = await page.evaluate((i) => {
      const row = document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]');
      const cs = getComputedStyle(row);
      const rtl = cs.direction === 'rtl';
      const lead = (parseFloat(cs.scrollPaddingInlineStart) || 0) - (parseFloat(cs.paddingInlineStart) || 0);
      const items = [...row.querySelectorAll('[data-carousel-item]')];
      const edge = (el) => (rtl ? -(el.offsetLeft + el.offsetWidth) : el.offsetLeft);
      const max = row.scrollWidth - row.clientWidth;
      // With each rest, how many items there are from its first large one on (an item's own rest near the end has fewer than the arrangement: owner, 1 Dec 2026, every item rests as the first large one).
      const at = new Map([
        [0, items.length],
        [max, items.length],
      ]);
      items.forEach((it, j) => {
        const s = Math.max(0, Math.min(max, Math.round(edge(it) - edge(items[0]) - lead)));
        if (!at.has(s)) at.set(s, items.length - j);
      });
      return [...at].sort((a, b) => a[0] - b[0]).map(([s, left]) => ({ s, left, end: s === max, start: s === 0 }));
    }, k);
    for (const rest of rests) {
      const r = await page.evaluate(
        async ([i, s]) => {
          const row = document.querySelectorAll('[data-carousel-block]')[i].querySelector('[data-carousel-items]');
          const dir = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
          row.style.scrollSnapType = 'none';
          row.scrollLeft = dir * s;
          await new Promise((res) => setTimeout(res, 700));
          const vw = document.documentElement.clientWidth;
          const carousel = row.closest('[data-carousel]');
          const probe = getComputedStyle(carousel).getPropertyValue('--mo-comp-carousel-rest-strip').trim() || '16px';
          const strip = parseFloat(probe) * (probe.endsWith('rem') ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);
          const insets = (clip) => {
            const m = /inset\(([^)]*?)(?:\s+round[^)]*)?\)/.exec(clip || '');
            if (!m) return { right: 0, left: 0 };
            const [t, rr = t, b = t, l = rr] = m[1].trim().split(/\s+/).map(parseFloat);
            return { right: rr, left: l };
          };
          const masks = [...row.querySelectorAll('[data-carousel-mask]')];
          const painted = [];
          for (const mask of masks) {
            const b = mask.getBoundingClientRect();
            const cut = insets(getComputedStyle(mask).clipPath);
            const from = Math.max(0, b.left + cut.left);
            const to = Math.min(vw, b.right - cut.right);
            if (to - from > 0.5) painted.push({ from, to, width: b.right - cut.right - (b.left + cut.left) });
          }
          painted.sort((a, b) => (a.from - b.from) * dir);
          // What the strips paint, hit-tested: every px across each strip, at a quarter, half and three quarters of the row's height.
          const box = row.getBoundingClientRect();
          const inStrip = [];
          for (const [side, x0] of [
            ['left', 0],
            ['right', vw - strip],
          ])
            for (let x = x0 + 0.5; x < x0 + strip; x += 1)
              for (const f of [0.25, 0.5, 0.75]) {
                const hit = document
                  .elementsFromPoint(x, box.top + box.height * f)
                  .find((e) => masks.includes(e.closest('[data-carousel-mask]')));
                if (hit) inStrip.push(`${side} x ${Math.round(x)}`);
              }
          return {
            vw,
            strip,
            painted: painted.map((p) => `${Math.round(p.from)}..${Math.round(p.to)}`),
            outside: painted
              .filter((p) => p.from < strip - 1 || p.to > vw - strip + 1)
              .map((p) => `${Math.round(p.from)}..${Math.round(p.to)}`),
            count: painted.length,
            sizes: painted.map((p) => Math.round(p.width)),
            reach: painted.length ? [Math.min(...painted.map((p) => p.from)), Math.max(...painted.map((p) => p.to))] : [0, 0],
            inStrip: [...new Set(inStrip.map((h) => h.split(' ')[0]))].map(
              (side) =>
                `${side} (${inStrip.filter((h) => h.startsWith(side)).length} points, e.g. ${inStrip.find((h) => h.startsWith(side))})`,
            ),
          };
        },
        [k, rest.s],
      );
      const at = `${label}: carousel ${k + 1} (${kind}) at rest ${rest.start ? 'start' : rest.end ? 'end' : rest.s}`;
      if (r.inStrip.length)
        problems.push(
          `${at}: an item is painted in the ${r.strip} px strip at the ${r.inStrip.join(' and ')}; items painted ${r.painted.join(', ')}`,
        );
      if (r.outside.length)
        problems.push(
          `${at}: an item is painted outside the space between the ${r.strip} px strips of the ${r.vw} px screen: ${r.outside.join(', ')}`,
        );
      // The second last item's own rest in multi-browse: small, large, small, the last item 16 dp from the edge (owner, 3 Dec 2026: "The last image should always stick to the right. When the
      // second last image is large, can the two others be small?").
      const second = kind === 'multi-browse' && rest.left === 2;
      const least = second ? 3 : Math.min(kind === 'hero' ? 2 : 3, rest.left);
      if (r.count < least) problems.push(`${at}: ${r.count} items are painted (${r.painted.join(', ')}), not at least ${least}`);
      // Scrolled to the start, the arrangement reads from its large ones: multi-browse large, then smaller (a medium and a small one last); a hero large then small; centred small, large, small.
      if (rest.start && r.count >= least) {
        const sz = r.sizes;
        const ok =
          kind === 'hero-center'
            ? sz[0] < sz[1] / 2 && sz[sz.length - 1] < sz[1] / 2
            : sz[sz.length - 1] < sz[0] / 2 && sz.every((w, j) => j === 0 || w <= sz[j - 1] + 1);
        if (!ok) problems.push(`${at}: the items painted at the start are ${sz.join(', ')} px wide, not the layout's arrangement`);
      }
      // No empty space at either end: the items reach the strip at both sides, so the last one rests 16 dp from the screen's edge.
      if (r.count && (Math.abs(r.reach[0] - r.strip) > 1.5 || Math.abs(r.reach[1] - (r.vw - r.strip)) > 1.5))
        problems.push(
          `${at}: the items painted (${r.painted.join(', ')}) do not reach from the ${r.strip} px strip at one side to the strip at the other (${r.strip}..${r.vw - r.strip}): an empty space`,
        );
      if (second && r.count >= least) {
        const sz = r.sizes;
        const big = Math.max(...sz);
        if (!(sz[0] < big / 2 && sz[sz.length - 1] < big / 2))
          problems.push(`${at}: at the second last item's rest the items painted are ${sz.join(', ')} px wide, not small, large, small`);
      }
    }
  }
  if (!measured) problems.push(`${label}: no multi-browse or hero carousel on the Blocks page`);
  await page.close();
}

/** A multi-browse and a hero carousel at rest leave no sliver at the start edge (owner, 2 Dec 2026: "no item leaves a sliver at the start edge; the item before the first visible one must be fully out of view"): at every rest
 * (each item brought to its place as the keyboard does, and a swipe's snap from a nudge off it) every item before the first one that stands where the row's padding ends is wholly outside the row's start edge, none of it
 * (not a fraction of a px) on the screen. Left to right and right to left; the width 448 is a phone where the rounding of the scroll position left 0.1 to 0.5 px of it. */
async function checkCarouselStartSliver(width, height, rtl) {
  const label = `${width}px carousel start sliver${rtl ? ' (right to left)' : ''}`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600, isMobile: width < 600, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  await page.waitForTimeout(800);
  const n = await page.locator('[data-carousel-block]').count();
  let measured = 0;
  for (let c = 0; c < n; c++) {
    const layout = await page.evaluate((i) => {
      const block = document.querySelectorAll('[data-carousel-block]')[i];
      block.scrollIntoView({ block: 'center' });
      return block.querySelector('[data-carousel-layout]')?.dataset.carouselLayout ?? 'uncontained';
    }, c);
    if (layout !== 'multi-browse' && layout !== 'hero') continue;
    const count = await page.evaluate(
      (i) => document.querySelectorAll('[data-carousel-block]')[i].querySelectorAll('[data-carousel-item]').length,
      c,
    );
    measured++;
    for (let k = 0; k < count; k++) {
      for (const nudge of [0, 23]) {
        const found = await page.evaluate(
          async ([i, k, nudge]) => {
            const block = document.querySelectorAll('[data-carousel-block]')[i];
            const row = block.querySelector('[data-carousel-items]');
            const items = [...block.querySelectorAll('[data-carousel-item]')];
            const dir = getComputedStyle(row).direction === 'rtl' ? -1 : 1;
            items[k].scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' });
            await new Promise((res) => setTimeout(res, 400));
            if (nudge) {
              row.scrollLeft += dir * nudge;
              await new Promise((res) => setTimeout(res, 900));
            }
            const box = row.getBoundingClientRect();
            const edge = dir === 1 ? box.left : box.right;
            // How far past the start edge into the screen a thing reaches, and how far in its start is.
            const spans = items.map((li) => {
              const mask = li.querySelector('[data-carousel-mask]');
              const r = mask.getBoundingClientRect();
              const inset = parseFloat(mask.style.getPropertyValue('--mo-comp-carousel-mask-inset')) || 0;
              const from = dir === 1 ? r.left + inset : edge - (r.right - inset);
              const to = dir === 1 ? r.right - inset : edge - (r.left + inset);
              return { from: dir === 1 ? from - edge : from, to: dir === 1 ? to - edge : to };
            });
            const first = spans.findIndex((s) => s.from >= 15 && s.to - s.from > 1);
            const atEnd = Math.abs(row.scrollLeft) >= row.scrollWidth - row.clientWidth - 1;
            // The first fully visible item keeps its place: its start stays where the row's padding ends (16 px, within the 2 px of rounding), not pushed out by the tolerance, except at the end of the row where nothing can bring it nearer.
            const pushed = first > 0 && !atEnd && Math.abs(spans[first].from - 16) > 2 ? +spans[first].from.toFixed(2) : null;
            return {
              shown: spans.slice(0, Math.max(0, first)).flatMap((s, j) => (s.to > 0.01 ? [{ item: j, shows: +s.to.toFixed(2) }] : [])),
              pushed,
              firstItem: first,
            };
          },
          [c, k, nudge],
        );
        for (const f of found.shown)
          problems.push(
            `${label}: carousel ${c + 1} (${layout}) at item ${k + 1}${nudge ? ' after a swipe' : ''}: item ${f.item + 1} shows ${f.shows} px at the start edge, not nothing`,
          );
        if (found.pushed !== null)
          problems.push(
            `${label}: carousel ${c + 1} (${layout}) at item ${k + 1}${nudge ? ' after a swipe' : ''}: the first visible item (${found.firstItem + 1}) starts ${found.pushed} px from the start edge, not 16 px`,
          );
      }
    }
  }
  if (!measured) problems.push(`${label}: no multi-browse or hero carousel on the Blocks page`);
  await page.close();
}

/** The Show all page's bar (M3, Top app bar, small): the back arrow and the title are centred on one line in the bar, equal within 1 px, on a phone and a computer, left to right and right to left. */
async function checkCarouselShowAllBar(width, height, rtl) {
  const label = `${width}px carousel show all bar${rtl ? ' (right to left)' : ''}`;
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  if (rtl)
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: (await res.text()).replace(/<html/, '<html dir="rtl"') });
    });
  if (!(await onTestPage(page, label))) return page.close();
  const root = page.locator('[data-carousel-block]:has([data-carousel-show-all])').first();
  await root.scrollIntoViewIfNeeded();
  await root.locator('[data-carousel-show-all]').click();
  await page.waitForTimeout(400);
  const m = await root.evaluate((el) => {
    const bar = el.querySelector('[data-carousel-bar]').getBoundingClientRect();
    const mid = (selector) => {
      const r = el.querySelector(selector).getBoundingClientRect();
      return r.top + r.height / 2;
    };
    return { bar: bar.top + bar.height / 2, back: mid('[data-carousel-back]'), title: mid('.mo-top-app-bar__headline') };
  });
  if (Math.abs(m.back - m.title) > 1)
    problems.push(`${label}: the title's centre is ${m.title.toFixed(1)} px, the back arrow's ${m.back.toFixed(1)} px`);
  if (Math.abs(m.bar - m.title) > 1)
    problems.push(`${label}: the title's centre is ${m.title.toFixed(1)} px, the bar's ${m.bar.toFixed(1)} px`);
  await page.close();
}

/** A carousel in the text (Testimonials on /blocks/testimonials/ and /blocks/section-colours/) rests as the Carousel block does (owner, 1 Dec 2026): the first item 16 px from the row's left edge, no item's box in the
 * 16 px strips at rest (by geometry, nothing clipped), and, directly in the page's text column from 600 px, the row
 * reaches the screen's edges. */
async function checkCarouselInTextRest(width, height) {
  const label = `${width}px in-text carousel rest`;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'en-US' });
  page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
  let checked = 0;
  let present = 0;
  for (const path of ['/blocks/testimonials/', '/blocks/section-colours/']) {
    // A site without the page's file (the starter) has none to measure; the demo has both and must open them.
    if (!existsSync(join(ROOT, `src/content/pages/blocks-${path.split('/')[2]}.md`))) {
      console.log(`${label}: ${path} skipped, the site has no such page, which the demo has.`);
      continue;
    }
    present++;
    const response = await page.goto(new URL(path, site).href).catch(() => null);
    if (!response || response.status() >= 400) {
      problems.push(`${label}: ${path} did not open`);
      continue;
    }
    await page.waitForTimeout(800);
    const n = await page.locator('.mo-carousel.mo-is-in-text [data-carousel-items]').count();
    for (let k = 0; k < n; k++) {
      const at = `${label}: ${path} carousel ${k}`;
      const info = await page.evaluate(async (idx) => {
        const row = document.querySelectorAll('.mo-carousel.mo-is-in-text [data-carousel-items]')[idx];
        row.scrollIntoView({ block: 'center' });
        row.style.scrollSnapType = 'none';
        await new Promise((res) => setTimeout(res, 700));
        const box = row.getBoundingClientRect();
        const first = row.querySelector('[data-carousel-item]').getBoundingClientRect();
        return {
          left: box.left,
          right: box.right,
          top: box.top,
          height: box.height,
          first: first.left,
          room: row.scrollWidth - row.clientWidth,
          direct: !!row.closest('.mo-carousel').parentElement.matches('.mo-page__text'),
          clip: getComputedStyle(row).clipPath,
          vw: innerWidth,
        };
      }, k);
      if (info.room <= 1) continue;
      checked++;
      if (Math.abs(info.first - info.left - 16) > 1)
        problems.push(`${at}: the first item rests ${info.first - info.left} px from the row's left edge, not 16`);
      if (info.direct && width >= 600 && (Math.abs(info.left) > 1 || Math.abs(info.right - info.vw) > 1))
        problems.push(`${at}: the row is ${info.left}..${info.right} of ${info.vw} px, not edge to edge`);
      // The rest rule is measured with the row snapping, as a person's swipe leaves it.
      await page.evaluate(
        (idx) => (document.querySelectorAll('.mo-carousel.mo-is-in-text [data-carousel-items]')[idx].style.scrollSnapType = ''),
        k,
      );
      await checkRestStrips(page, k, at, width, '.mo-carousel.mo-is-in-text [data-carousel-items]');
    }
  }
  if (present && !checked) problems.push(`${label}: no in-text carousel with room to scroll was checked`);
  await page.close();
}

export function register(unit) {
  for (const w of [360, 390, 412, 1280]) unit(`checkCarouselWidthCap ${w}`, () => checkCarouselWidthCap(w, 900));
  for (const w of [360, 390, 412, 1280]) unit(`checkCarouselVideoBox ${w}`, () => checkCarouselVideoBox(w, 900));
  unit('checkCarouselTouchNav 390', () => checkCarouselTouchNav(390, 800, true));
  unit('checkCarouselTouchNav 1280', () => checkCarouselTouchNav(1280, 900, false));
  for (const w of [390, 1280])
    for (const rtl of [false, true]) unit(`checkCarouselShowAllBar ${w}${rtl ? ' rtl' : ''}`, () => checkCarouselShowAllBar(w, 800, rtl));
  for (const w of [390, 448, 1280])
    for (const rtl of [false, true]) unit(`checkCarouselEdgeBleed ${w}${rtl ? ' rtl' : ''}`, () => checkCarouselEdgeBleed(w, 800, rtl));
  for (const rtl of [false, true])
    unit(`checkCarouselEdgeBleed 390 wide gutter${rtl ? ' rtl' : ''}`, () => checkCarouselEdgeBleed(390, 800, rtl, '2.25rem'));
  for (const w of [390, 398, 448, 1280])
    for (const rtl of [false, true])
      unit(`checkCarouselRestArrangement ${w}${rtl ? ' rtl' : ''}`, () => checkCarouselRestArrangement(w, 800, rtl));
  for (const w of [390, 448, 1280])
    for (const rtl of [false, true]) unit(`checkCarouselStartSliver ${w}${rtl ? ' rtl' : ''}`, () => checkCarouselStartSliver(w, 800, rtl));
  for (const w of [390, 1280])
    for (const rtl of [false, true])
      unit(`checkCarouselEndFocusRing ${w}${rtl ? ' rtl' : ''}`, () => checkCarouselEndFocusRing(w, 800, rtl));
  for (const w of [390, 1280]) unit(`checkCarouselMixedRow ${w}`, () => checkCarouselMixedRow(w, 900));
  for (const w of [390, 1280]) unit(`checkCarouselImageTap ${w}`, () => checkCarouselImageTap(w, 900));
  for (const w of [390, 1280]) unit(`checkCarouselVideoTap ${w}`, () => checkCarouselVideoTap(w, 900));
  unit('checkHomeFirstImage 390', () => checkHomeFirstImage(390, 844));
  unit('checkHomeFirstImage 1280', () => checkHomeFirstImage(1280, 900));
  for (const w of [390, 840, 1280]) unit(`checkCarouselImageFill ${w}`, () => checkCarouselImageFill(w, 800));
  unit('checkCarouselMultiAspect 390', () => checkCarouselMultiAspect(390, 800));
  unit('checkCarouselMultiAspect 1280', () => checkCarouselMultiAspect(1280, 900));
  unit('checkCarouselVideoThumbnail 1280', () => checkCarouselVideoThumbnail(1280, 900));
  unit('checkCarouselVideoThumbnailSite 1280', () => checkCarouselVideoThumbnailSite(1280, 900));
  unit('checkCarouselScrollCost 375', () => checkCarouselScrollCost());
  unit('checkCarouselMediaSheet 1280', () => checkCarouselMediaSheet(1280, 900));
  unit('checkCarouselCardSwitch 1280', () => checkCarouselCardSwitch(1280, 900));
  unit('checkCarouselImages 390', () => checkCarouselImages(390, 844, 2));
  unit('checkCarouselImages 1280', () => checkCarouselImages(1280, 900, 1));
  unit('checkCarouselNoScript 390', () => checkCarouselNoScript(390, 844));
  for (const rtl of [false, true]) {
    unit(`checkCarouselGap 390${rtl ? ' rtl' : ''}`, () => checkCarouselGap(390, 800, rtl));
    unit(`checkCarouselGap 1280${rtl ? ' rtl' : ''}`, () => checkCarouselGap(1280, 900, rtl));
  }
  for (const [w, h] of [
    [360, 800],
    [390, 800],
    [412, 900],
    [1280, 900],
  ])
    unit(`checkCarouselEveryItemLarge ${w}`, () => checkCarouselEveryItemLarge(w, h));
  for (const [w, h] of [
    [320, 640],
    [390, 800],
    [768, 1000],
    [1280, 900],
  ])
    unit(`checkCarouselFullScreen ${w}`, () => checkCarouselFullScreen(w, h));
  for (const [w, h, swipe] of [
    [360, 740, false],
    [390, 844, true],
    [412, 915, false],
  ])
    unit(`checkCarouselFullScreenSwipe ${w}`, () => checkCarouselFullScreenSwipe(w, h, swipe));
  unit('checkCarouselEdgeToEdge 390', () => checkCarouselEdgeToEdge(390, 800));
  unit('checkCarouselEditorFrames 390', () => checkCarouselEditorFrames(390, 800));
  unit('checkCarouselEditorFrames 1280', () => checkCarouselEditorFrames(1280, 900));
  unit('checkCarouselFirstPaint 390', () => checkCarouselFirstPaint(390, 800));
  unit('checkCarouselKeys 1280', () => checkCarouselKeys(1280, 700));
  unit('checkCarouselHeroDrawn 1280', () => checkCarouselHeroDrawn(1280, 900));
  unit('checkCarouselHeroStaleNote 1280', () => checkCarouselHeroStaleNote(1280, 900));
  for (const w of [390, 1280]) unit(`checkCarouselRtl ${w}`, () => checkCarouselRtl(w, 800));
  unit('checkCarouselShowAll 840', () => checkCarouselShowAll(840, 900));
  unit('checkCarouselShowAll 1280', () => checkCarouselShowAll(1280, 900));
  unit('checkCarouselShowAllSlide 390', () => checkCarouselShowAllSlide(390, 800, false));
  unit('checkCarouselShowAllSlide 1280', () => checkCarouselShowAllSlide(1280, 900, false));
  unit('checkCarouselShowAllSlide 390 rtl', () => checkCarouselShowAllSlide(390, 800, true));
  for (const kind of ['carousel', 'imagegrid', 'showall']) {
    unit(`checkLightboxTransition ${kind} 390`, () => checkLightboxTransition(kind, 390, 800, false));
    unit(`checkLightboxTransition ${kind} 1280`, () => checkLightboxTransition(kind, 1280, 900, false));
    unit(`checkLightboxTransition ${kind} 390 rtl`, () => checkLightboxTransition(kind, 390, 800, true));
  }
  for (const kind of ['carousel', 'imagegrid']) {
    unit(`checkLightboxRadius ${kind} 390`, () => checkLightboxRadius(kind, 390, 800));
    unit(`checkLightboxRadius ${kind} 1280`, () => checkLightboxRadius(kind, 1280, 900));
    unit(`checkLightboxPageStays ${kind} 390`, () => checkLightboxPageStays(kind, 390, 800));
    unit(`checkLightboxPageStays ${kind} 1280`, () => checkLightboxPageStays(kind, 1280, 900));
    unit(`checkLightboxCloseFocus ${kind} 390`, () => checkLightboxCloseFocus(kind, 390, 800));
    unit(`checkLightboxCloseFocus ${kind} 1280`, () => checkLightboxCloseFocus(kind, 1280, 900));
    unit(`checkLightboxLateral ${kind} 390`, () => checkLightboxLateral(kind, 390, 800, false));
    unit(`checkLightboxLateral ${kind} 1280`, () => checkLightboxLateral(kind, 1280, 900, false));
    unit(`checkLightboxLateral ${kind} 390 rtl`, () => checkLightboxLateral(kind, 390, 800, true));
  }
  for (const kind of ['carousel', 'imagegrid']) {
    unit(`checkLightboxZoom ${kind} 390`, () => checkLightboxZoom(kind, 390, 800, false));
    unit(`checkLightboxZoom ${kind} 1280`, () => checkLightboxZoom(kind, 1280, 900, false));
    unit(`checkLightboxZoom ${kind} 390 rtl`, () => checkLightboxZoom(kind, 390, 800, true));
    unit(`checkLightboxZoomSharp ${kind} 390`, () => checkLightboxZoomSharp(kind, 390, 800, false));
    unit(`checkLightboxZoomSharp ${kind} 1024`, () => checkLightboxZoomSharp(kind, 1024, 800, false));
    unit(`checkLightboxZoomSharp ${kind} 390 rtl`, () => checkLightboxZoomSharp(kind, 390, 800, true));
    unit(`checkLightboxPan ${kind} 390`, () => checkLightboxPan(kind, 390, 800, false));
    unit(`checkLightboxPan ${kind} 1280`, () => checkLightboxPan(kind, 1280, 900, false));
    unit(`checkLightboxPan ${kind} 390 rtl`, () => checkLightboxPan(kind, 390, 800, true));
    unit(`checkLightboxPinch ${kind} 390`, () => checkLightboxPinch(kind, 390, 800, false));
    unit(`checkLightboxPinch ${kind} 1280`, () => checkLightboxPinch(kind, 1280, 900, false));
    unit(`checkLightboxPinch ${kind} 390 rtl`, () => checkLightboxPinch(kind, 390, 800, true));
    unit(`checkLightboxZoomKeys ${kind} 390`, () => checkLightboxZoomKeys(kind, 390, 800, false));
    unit(`checkLightboxZoomKeys ${kind} 1280`, () => checkLightboxZoomKeys(kind, 1280, 900, false));
    unit(`checkLightboxZoomKeys ${kind} 390 rtl`, () => checkLightboxZoomKeys(kind, 390, 800, true));
  }
  unit('checkLightboxPortrait 390', () => checkLightboxPortrait(390, 800));
  unit('checkLightboxPortrait 1280', () => checkLightboxPortrait(1280, 900));
  for (const w of [390, 840, 1280]) unit(`checkCarouselInTextRest ${w}`, () => checkCarouselInTextRest(w, 800));
  for (const w of [360, 390, 412, 840, 1280]) unit(`checkCarouselRest ${w}`, () => checkCarouselRest(w, 800));
  unit('checkCarousel 768', () => checkCarousel(768, 900));
  unit('checkCarousel 600', () => checkCarousel(600, 900));
  unit('checkCarousel 840', () => checkCarousel(840, 900));
  for (const [width, height] of [
    [375, 740],
    [1280, 900],
  ]) {
    unit(`checkCarousel ${width}`, () => checkCarousel(width, height));
    unit(`checkCarouselHeader ${width}`, () => checkCarouselHeader(width, height));
  }
}
