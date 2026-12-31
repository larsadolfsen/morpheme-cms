import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { clickPreview, openEditor, serveBuilt } from './built-site.mjs';
import { builtFolder } from './draw-pages.mjs';

const ROOT = `${process.cwd()}/`;
const DIST = resolve(ROOT, process.argv[2] ?? (await builtFolder()));
if (!existsSync(join(DIST, 'editor/index.html'))) {
  console.error(`There is no built site in ${DIST}. Run npm run build first.`);
  process.exit(1);
}
const builtAt = (name) => existsSync(join(DIST, name === 'home' ? '' : name, 'index.html'));
const ofSite = existsSync(join(ROOT, 'src/content/pages'))
  ? readdirSync(join(ROOT, 'src/content/pages'))
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.slice(0, -3))
      .filter(builtAt)
      .sort()
  : [];
const demoPages = ['blocks', 'about', 'get-started', 'app-store', 'contact'].filter((name) => ofSite.includes(name));
const PAGES = process.env.PREVIEW_PAGES ? process.env.PREVIEW_PAGES.split(',') : demoPages.length ? demoPages : ofSite.slice(0, 5);
if (!PAGES.length) {
  console.log('The site has no built page to compare the Preview with: skipped.');
  process.exit(0);
}
const WIDTHS = [390, 1280];
const problems = [];
const { server, site } = await serveBuilt(DIST);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

const STYLES = [
  'display',
  'position',
  'margin-top',
  'margin-bottom',
  'margin-left',
  'margin-right',
  'padding-top',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'color',
  'background-color',
  'border-top-width',
  'border-top-color',
  'border-top-left-radius',
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
  'list-style-type',
  'gap',
  'box-shadow',
];
const measure = (STYLES) => {
  const tagOf = (el) => (/^(a|button|span)$/i.test(el.tagName) && el.matches('.mo-button, .mo-chip') ? 'link' : el.tagName.toLowerCase());
  const drop =
    'source, script, style, template, noscript, link, meta, [data-snackbar], .mo-snackbar__stack, dialog, [data-editor-preview], .mo-video, .mo-carousel__indicator, .mo-block-cards__show-all, .mo-list__item-expand-body, .mo-block-testimonials__filters, [data-demo-names="toggle"]';
  const root = document.body;
  const rows = [];
  const walk = (el, path) => {
    if (el.matches(drop)) return;
    const s = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    const own = [...el.childNodes]
      .filter((n) => n.nodeType === 3 && n.textContent.trim())
      .map((n) => n.textContent.trim().replace(/\s+/g, ' ').slice(0, 20));
    const attrs = [...el.attributes]
      .filter(
        (a) =>
          ![
            'class',
            'style',
            'id',
            'inert',
            'sizes',
            'srcset',
            'src',
            'href',
            'aria-controls',
            'for',
            'name',
            'type',
            'width',
            'height',
            'loading',
            'fetchpriority',
            'decoding',
            'target',
            'data-astro-cid',
          ].includes(a.name) &&
          !a.name.startsWith('data-astro') &&
          !a.name.startsWith('astro') &&
          a.name !== 'props' &&
          !/^(uid|prefix|component|renderer|client|opts|ssr|before-hydration)/.test(a.name),
      )
      .map((a) => `${a.name}=${a.value.slice(0, 30)}`);
    rows.push({
      path,
      tag: tagOf(el),
      cls: [...el.classList]
        .filter((c) => !c.startsWith('astro-'))
        .sort()
        .join(' '),
      attrs: attrs.join(' '),
      own: own.join('|'),
      style: Object.fromEntries(STYLES.map((p) => [p, s.getPropertyValue(p)])),
      box: [Math.round(box.width), Math.round(box.height)],
      leaf: ![...el.children].some((c) => !c.matches(drop)),
    });
    [...el.children].filter((c) => !c.matches(drop)).forEach((c, i) => walk(c, `${path}>${tagOf(c)}${i}`));
  };
  for (const part of document.body.querySelectorAll(
    'body > header, body > main, body > footer, body > div > header, body > div > main, body > div > footer',
  ))
    walk(part, part.tagName.toLowerCase());
  return rows;
};

const compare = (label, live, preview) => {
  const out = [];
  const n = Math.max(live.length, preview.length);
  let shift = 0;
  for (let i = 0; i < n && out.length < 25; i++) {
    const a = live[i],
      b = preview[i];
    if (!a || !b) {
      out.push(`${label}: the ${a ? 'Preview ends' : 'site ends'} at element ${i} (${(a ?? b).path})`);
      break;
    }
    if (a.path !== b.path) {
      out.push(`${label}: the structure differs at ${a.path} / ${b.path}`);
      break;
    }
    if (a.cls !== b.cls || a.attrs !== b.attrs || a.own !== b.own) {
      out.push(
        `${label}: markup differs at ${a.path} (${['path', 'cls', 'attrs', 'own'].filter((k) => a[k] !== b[k]).join(', ')})\n    site:    <${a.tag} class="${a.cls}" ${a.attrs}> ${a.own}\n    Preview: <${b.tag} class="${b.cls}" ${b.attrs}> ${b.own}`,
      );
    }
    const diff = Object.keys(a.style)
      .filter((p) => a.style[p] !== b.style[p])
      .map((p) => `${p}: ${a.style[p]} / ${b.style[p]}`);
    if (diff.length) out.push(`${label}: ${a.path} <${a.tag} class="${a.cls}"> style differs (site / Preview): ${diff.join('; ')}`);
    else if (a.leaf && (Math.abs(a.box[0] - b.box[0]) > 1 || Math.abs(a.box[1] - b.box[1]) > 1))
      out.push(`${label}: ${a.path} <${a.tag} class="${a.cls}"> size ${a.box} / ${b.box}`);
  }
  return out;
};

for (const scheme of ['light', 'dark']) {
  for (const width of WIDTHS) {
    for (const name of PAGES) {
      const label = `${name} ${width}px ${scheme}`;
      const path = `src/content/pages/${name}.md`;
      const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'en-US', colorScheme: scheme });
      const page = await context.newPage();
      page.on('pageerror', (e) => problems.push(`${label}: ${e.message}`));
      await openEditor(page, site);
      await page.goto(`${site}/editor/#${path}`);
      await clickPreview(page);
      await page.waitForFunction(() => document.querySelector('[data-preview-page] iframe'), null, { timeout: 30_000 });
      const frame = page.frames().find((f) => f !== page.mainFrame());
      await frame.waitForSelector('[data-editor="text"]', { timeout: 30_000 });
      await page.mouse.move(1, 895);
      await page.waitForTimeout(500);
      const frameWidth = await frame.evaluate(() => innerWidth);
      const previewRows = await frame.evaluate(measure, STYLES);
      if (process.env.PREVIEW_VERBOSE) console.log(`${label}: frame ${frameWidth}px, ${liveRows.length} / ${previewRows.length} elements`);
      const live = await context.newPage();
      await live.setViewportSize({ width: frameWidth, height: 900 });
      await live.goto(name === 'home' ? `${site}/` : `${site}/${name}/`);
      await live.waitForSelector('main');
      await live.waitForTimeout(300);
      await live.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter(
              (a) => a.playState === 'running' && a.timeline === document.timeline && a.effect?.getComputedTiming().endTime !== Infinity,
            )
            .map((a) => a.finished),
        ).then(() => undefined),
      );
      await live.evaluate(() => document.querySelectorAll('[data-demo-names="toggle"]').forEach((el) => el.remove()));
      const liveRows = await live.evaluate(measure, STYLES);
      problems.push(...compare(label, liveRows, previewRows));
      await context.close();
    }
  }
}
{
  const page = await (await browser.newContext({ viewport: { width: 390, height: 900 }, locale: 'en-US' })).newPage();
  const file = 'src/content/pages/get-started.md';
  const rows = [
    { icon: 'check', title: 'Has a heading', text: 'First text' },
    { icon: 'check', text: 'Only a text, no heading' },
  ];
  const props = JSON.stringify({ items: rows }).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const text = readFileSync(join(ROOT, file), 'utf8').replace(
    '## Questions?',
    `<div data-block="list" data-props="${props}"></div>\n\n## Questions?`,
  );
  await openEditor(page, site, { [file]: text });
  await page.goto(`${site}/editor/#${file}`);
  await clickPreview(page);
  await page.waitForFunction(() => document.querySelector('[data-preview-page] iframe'), null, { timeout: 30_000 });
  const frame = page.frames().find((f) => f !== page.mainFrame());
  await frame.waitForSelector('[data-editor="text"]', { timeout: 30_000 });
  const shown = await frame.evaluate(() => document.querySelector('.mo-block-list')?.textContent ?? '');
  for (const want of ['Has a heading', 'First text', 'Only a text, no heading'])
    if (!shown.includes(want)) problems.push(`List block in the Preview: "${want}" is missing (the block shows: "${shown}")`);
}
await browser.close();
server.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('The Preview looks like the site.');
