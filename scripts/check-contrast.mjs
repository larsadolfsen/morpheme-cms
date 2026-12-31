import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { activeTheme, installedThemes } from '@morphemecms/cms/site/theme.mjs';
import { binOf } from './bin.mjs';
import { buildOutDir } from './build-out.mjs';
import { drawInto } from './draw-pages.mjs';
import { openEditor, serveBuilt } from './built-site.mjs';
import { blockHtml } from '../lib/blocks.mjs';
import { demoBlocksTestBody } from './demo-blocks.mjs';
import { PARTS, checksOf, statementOfChecks, summaryLines } from '../lib/accessibility.mjs';
import { statementOf, statementPlace } from './theme-statement.mjs';
import { editorTextOf } from '../lib/storage/pageFileBlocks.mjs';

const ROOT = `${process.cwd()}/`;
const PAGE = 'src/content/pages/contrast-test.md';
const TARGET_ONLY = process.env.CONTRAST_TARGET_ONLY === '1';
const SECTIONS = process.env.CONTRAST_SECTIONS
  ? process.env.CONTRAST_SECTIONS.split(',')
  : TARGET_ONLY
    ? ['surface']
    : ['surface', 'primary-container', 'secondary-container', 'tertiary-container'];
const SIZES = [
  [375, 740],
  [1280, 900],
];
const SCHEMES = TARGET_ONLY ? ['light'] : ['light', 'dark'];
const all = process.argv.includes('--all');
const themes = process.env.CONTRAST_THEMES ? process.env.CONTRAST_THEMES.split(',') : all ? installedThemes() : [activeTheme()];
const reportFile = process.env.CONTRAST_REPORT;
const density = process.env.CONTRAST_DENSITY;
const setDensity = (d) => {
  const root = document.documentElement;
  if (Number(d) >= -1) root.setAttribute('data-density', d);
  else root.style.setProperty('--mo-sys-density-base', d);
};

const scan = `(root) => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  // A CSS colour as [r, g, b, a] (the browser's own parsing: rgb(), oklch(), color-mix() … all come out as pixels).
  const rgba = (css) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#000';
    canvas.fillStyle = css;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    // getImageData premultiplies away the alpha: ask again over white and black to get the colour and its alpha.
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#fff'; canvas.fillRect(0, 0, 1, 1); canvas.fillStyle = css; canvas.fillRect(0, 0, 1, 1);
    const w = canvas.getImageData(0, 0, 1, 1).data;
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#000'; canvas.fillRect(0, 0, 1, 1); canvas.fillStyle = css; canvas.fillRect(0, 0, 1, 1);
    const k = canvas.getImageData(0, 0, 1, 1).data;
    const alpha = 1 - (w[0] - k[0]) / 255;
    return alpha <= 0.001 ? [0, 0, 0, 0] : [Math.round(k[0] / alpha), Math.round(k[1] / alpha), Math.round(k[2] / alpha), alpha];
  };
  const over = (front, back, extra = 1) => {
    const a = front[3] * extra;
    return [0, 1, 2].map((i) => front[i] * a + back[i] * (1 - a)).concat(1);
  };
  const lum = ([R, G, B]) => {
    const [r, g, b] = [R, G, B].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const sectionOf = (el) => {
    const s = el.closest('.mo-text-section, [data-section-color]');
    if (!s) return 'surface';
    return s.getAttribute('data-section-color') ?? (/\bmo-is-(surface|primary|secondary|tertiary)\b/.exec(s.className)?.[1] ?? 'surface');
  };
  const blockOf = (el) => {
    const card = el.closest('.mo-site-block-card');
    if (card) return 'editor ' + ((card.querySelector(':scope > .mo-site-block-card-button') ?? card).getAttribute('aria-label') ?? '').toLowerCase();
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cls = typeof e.className === 'string' ? e.className : '';
      const t = e.getAttribute('data-block') ?? (/\\bmo-is-in-text\\b/.test(cls) || e.classList.contains('mo-site-block-inline') ? /\\bmo-(?:block-|data-|(?=steps\\b))([a-z]+)/.exec(cls)?.[1] : null);
      if (t) return t;
    }
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const t = /\\b(header|footer|mobile-menu|cookie-consent|page-header|action-bar|mo-post-card|mo-dialog)\\b/.exec(typeof e.className === 'string' ? e.className : '') ?? (['HEADER','FOOTER','NAV'].includes(e.tagName) ? [e.tagName.toLowerCase()] : null);
      if (t) return t[1] ?? t[0];
    }
    return 'text';
  };
  const VARIANT = /(filled|tonal|elevated|outlined|text|primary|secondary|tertiary|error|active|selected|open|surface|inverse|container|neutral)/;
  const variantOf = (el, blockEl) => {
    const out = new Set();
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      for (const c of typeof e.className === 'string' ? e.className.split(/\\s+/) : []) if (VARIANT.test(c) && !/^(ProseMirror|mo-prose)/.test(c) && !c.startsWith('mo-is-')) out.add(c);
      if (e === blockEl) break;
    }
    return [...out].sort().join(' ');
  };
  const hidden = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0 || e.hidden || e.getAttribute('aria-hidden') === 'true' && e.tagName === 'IMG') return true;
      if ((e.tagName === 'DETAILS') && !e.open && el !== e && !el.closest('summary')) return true;
    }
    const r = el.getBoundingClientRect();
    return r.width < 1 || r.height < 1 || (r.width <= 1 && r.height <= 1);
  };
  // What is behind an element: the painted backgrounds of the ancestors, composited; 'manual' when one is an image or a gradient.
  const behind = (el) => {
    const layers = [];
    let manual = null;
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' && !/^url\\("?data:image\\/svg/.test(s.backgroundImage)) { manual = manual ?? (s.backgroundImage.startsWith('url') ? 'image background' : 'gradient background'); }
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
      // A picture laid behind the content (absolute img or video among the element's siblings).
      if (e !== el) for (const m of e.querySelectorAll(':scope > img, :scope > picture, :scope > video')) if (getComputedStyle(m).position === 'absolute') manual = manual ?? 'picture behind';
      if (e === document.documentElement) break;
    }
    let back = rgba(getComputedStyle(document.documentElement).backgroundColor);
    if (back[3] < 0.999) back = over(back, [255, 255, 255, 1]);
    for (const c of layers.reverse()) back = over(c, back);
    return { back, manual };
  };
  const opacityOf = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  const records = [];
  const TARGET_ONLY = ${TARGET_ONLY};
  // The area that takes the click (WCAG 2.5.8): along the middle of the control, in each direction, the run of points where a click reaches it (the control, what is in it or its label).
  // The state layer is never counted by assumption: only points a click reaches count.
  const clickArea = (el) => {
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const r = el.getBoundingClientRect();
    const reaches = (x, y) => {
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
      const n = document.elementFromPoint(x, y);
      if (!n) return false;
      if (n === el || el.contains(n)) return true;
      const label = n.closest('label');
      return !!label && (label.control === el || label.contains(el));
    };
    const run = (from, to, at) => {
      const cx = Math.round((from + to) / 2);
      let a = cx, b = cx;
      if (!at(cx)) return to - from;
      while (a > from - 48 && at(a - 1)) a--;
      while (b < to + 48 && at(b + 1)) b++;
      return b - a + 1;
    };
    const midX = r.left + r.width / 2;
    const midY = r.top + r.height / 2;
    return { width: run(r.left, r.right, (x) => reaches(x, midY)), height: run(r.top, r.bottom, (y) => reaches(midX, y)) };
  };
  const TARGET_PARTS = ${JSON.stringify(Object.entries(PARTS).map(([id, p]) => [id, p.selector]))};
  const push = (el, kind, front, back, min, extra) => {
    const blockEl = el.closest('[data-block], .mo-is-in-text, .mo-site-block-inline');
    const r = extra.ratioOverride ?? ratio(over(front, back), back);
    records.push({ block: blockOf(el), variant: variantOf(el, blockEl), section: sectionOf(el), kind, fg: hex(over(front, back)), bg: hex(back), ratio: r, min, text: (extra.text ?? '').slice(0, 40), manual: extra.manual, part: extra.part, card: !!el.closest(':is(.mo-elevated-card, .mo-filled-card, .mo-outlined-card)'), tag: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.split(/\\s+/)[0] : '') });
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    const text = n.textContent.replace(/\\s+/g, ' ').trim();
    if (TARGET_ONLY) break;
    if (!text || seen.has(el) || el.closest('svg, script, style, option, noscript, template')) continue;
    if (el.closest(':disabled, [aria-disabled="true"], [disabled]')) continue;
    if (hidden(el)) continue;
    seen.add(el);
    const s = getComputedStyle(el);
    const size = parseFloat(s.fontSize);
    const bold = parseInt(s.fontWeight, 10) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const { back, manual } = behind(el);
    const front = rgba(s.color);
    front[3] *= opacityOf(el);
    push(el, 'text', front, back, large ? 3 : 4.5, { text, manual });
  }
  for (const svg of TARGET_ONLY ? [] : root.querySelectorAll('svg')) {
    if (hidden(svg) || svg.closest(':disabled, [aria-disabled="true"]') || svg.closest('[data-icon-hidden]')) continue;
    const s = getComputedStyle(svg);
    const paint = (v) => (v && v !== 'none' && v !== 'transparent' ? v : null);
    const fill = paint(s.fill) ?? paint(getComputedStyle(svg.querySelector('path, circle, rect, g') ?? svg).fill);
    const stroke = paint(s.stroke);
    const css = fill ?? stroke;
    if (!css) continue;
    const { back, manual } = behind(svg);
    const front = rgba(css);
    front[3] *= opacityOf(svg);
    push(svg, 'icon', front, back, 3, { text: svg.getAttribute('data-icon') ?? svg.getAttribute('aria-label') ?? '', manual });
  }
  // The border of a control: outlined buttons, fields.
  // Boxes are read before the loop: the loop adds and removes probes, and a read after each would lay the page out again every time.
  const boxes = new Map();
  for (const el of root.querySelectorAll('button, input, select, textarea, [role="button"]')) boxes.set(el, el.getBoundingClientRect());
  for (const el of root.querySelectorAll('a, button, input, textarea, select, summary, .mo-nav-bar__item, .mo-nav-rail__item')) {
    if (hidden(el) || el.closest(':disabled, [aria-disabled="true"]')) continue;
    const s = getComputedStyle(el);
    if (!TARGET_ONLY && (el.matches('input, textarea, select') || el.matches('.mo-is-outlined'))) {
      const w = parseFloat(s.borderTopWidth);
      if (w > 0 && s.borderTopStyle !== 'none') {
        const { back, manual } = behind(el.parentElement ?? el);
        push(el, 'border', rgba(s.borderTopColor), back, 3, { text: el.textContent ?? el.getAttribute('aria-label') ?? '', manual });
      }
    }
    // The focus ring (M3's focus indicator, --mo-sys-state-focus-indicator-color, 3 dp outside the control) against what is behind the control, 3:1 (WCAG 1.4.11, 2.4.11).
    if (!TARGET_ONLY) {
      const host = el.parentElement ?? el;
      const probe = document.createElement('span');
      probe.style.color = 'var(--mo-sys-state-focus-indicator-color)';
      host.appendChild(probe);
      const ring = rgba(getComputedStyle(probe).color);
      probe.remove();
      const { back, manual } = behind(host);
      push(el, 'focus ring', ring, back, 3, { text: el.textContent ?? el.getAttribute('aria-label') ?? '', manual });
    }
    // The target size of a control (WCAG 2.5.8, 24 px): the smaller side of its box. Links in a text are exempt, so only buttons and fields are read.
    // A navigation bar's and a rail's items are links (a span while the gallery gives no address): named here, since they are not a button or a field.
    if (el.matches('button, input:not([type="hidden"]), select, textarea, [role="button"], .mo-nav-bar__item, .mo-nav-rail__item')) {
      const box = boxes.get(el) ?? el.getBoundingClientRect();
      if (box.width > 0 && box.height > 0) {
        // The part the control belongs to (the first selector it sits in); a control no part names is not a theme's part and is left out.
        const hit = TARGET_PARTS.find(([, selector]) => el.closest(selector));
        if (hit) {
          const area = clickArea(el);
          push(el, 'target', [0, 0, 0, 1], [255, 255, 255, 1], 24, { text: el.textContent ?? el.getAttribute('aria-label') ?? '', ratioOverride: Math.min(area.width, area.height), part: hit[0] });
        }
      }
    }
    if (!TARGET_ONLY && el.matches('input, textarea')) {
      const p = getComputedStyle(el, '::placeholder');
      if (el.getAttribute('placeholder')) {
        const { back, manual } = behind(el);
        const front = rgba(p.color);
        front[3] *= parseFloat(p.opacity);
        push(el, 'placeholder', front, back, 4.5, { text: el.getAttribute('placeholder'), manual });
      }
    }
  }
  return records;
}`;

const PAIRED = [
  ...['primary', 'secondary', 'tertiary', 'error'].flatMap((c) => [
    [`on-${c}`, [c]],
    [`on-${c}-container`, [`${c}-container`]],
  ]),
  ...['primary', 'secondary', 'tertiary'].flatMap((c) => [
    [`on-${c}-fixed`, [`${c}-fixed`, `${c}-fixed-dim`]],
    [`on-${c}-fixed-variant`, [`${c}-fixed`, `${c}-fixed-dim`]],
  ]),
  ...['on-surface', 'on-surface-variant'].map((r) => [
    r,
    [
      'surface',
      'surface-dim',
      'surface-bright',
      'surface-container-lowest',
      'surface-container-low',
      'surface-container',
      'surface-container-high',
      'surface-container-highest',
      'surface-variant',
      'background',
    ],
  ]),
  ['inverse-on-surface', ['inverse-surface']],
  ['inverse-primary', ['inverse-surface']],
];
let pairs = new Set();
let pairedSkipped = 0;
async function loadPairs(page) {
  const list = await page.evaluate((table) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const hex = (role) => {
      const css = getComputedStyle(document.documentElement).getPropertyValue(`--mo-sys-color-${role}`).trim();
      if (!css) return null;
      canvas.clearRect(0, 0, 1, 1);
      canvas.fillStyle = '#000';
      canvas.fillStyle = css;
      canvas.fillRect(0, 0, 1, 1);
      const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
      return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    };
    return table.flatMap(([text, grounds]) =>
      grounds
        .map((g) => [hex(text), hex(g)])
        .filter(([a, b]) => a && b)
        .map(([a, b]) => `${a}|${b}`),
    );
  }, PAIRED);
  pairs = new Set(list);
}

function unique(records, view) {
  const map = new Map();
  for (const r of records) {
    if ((r.kind === 'text' || r.kind === 'icon') && !r.manual && pairs.has(`${r.fg}|${r.bg}`)) {
      pairedSkipped++;
      continue;
    }
    const key = [
      view,
      r.block,
      r.variant,
      r.section,
      r.kind,
      r.fg,
      r.bg,
      r.min,
      r.manual ?? '',
      r.kind === 'target' ? `${r.part}:${Math.round(r.ratio)}` : '',
    ].join('|');
    if (!map.has(key)) map.set(key, { ...r, view, count: 0 });
    map.get(key).count++;
  }
  return [...map.values()];
}

const siteBlocks = join(ROOT, 'src/content/pages/blocks.md');
const sitePages = join(ROOT, 'src/content/pages');
const hasComponentPages = existsSync(sitePages) && readdirSync(sitePages).some((f) => /^blocks-.+\.md$/.test(f));
const body = hasComponentPages
  ? demoBlocksTestBody(sitePages)
  : existsSync(siteBlocks)
    ? editorTextOf(readFileSync(siteBlocks, 'utf8')).replace(/^---[\s\S]*?---\n/, '')
    : demoBlocksTestBody();
const kinds = `## Button kinds\n\n${blockHtml('buttons', {
  items: ['filled', 'tonal', 'outlined', 'text'].map((kind) => ({
    label: kind,
    to: 'page',
    href: '/about/',
    kind,
    icon: 'arrow_forward',
  })),
})}\n`;
const on = (c) => `${body}\n${kinds}`.replace(/^(#{1,2} )/gm, `<div data-section="${c}"></div>\n\n$1`);
const testPage = `---\ntitle: "Contrast test"\ndescription: "Made by check:contrast, never saved."\n---\n\n${SECTIONS.map(on).join('\n\n')}\n`;

const pages = [
  ...(TARGET_ONLY ? ['/ui/'] : []),
  '/contrast-test/',
  '/',
  '/contact/',
  '/about/',
  '/get-started/',
  '/app-store/',
  '/blog-page/',
  '/privacy-policy/',
];
const results = [];
const manualSeen = new Set();
const started = Date.now();
const themeFile = join(ROOT, 'src/data/theme.json');
const themeBefore = readFileSync(themeFile, 'utf8');
async function settled(page) {
  await page.evaluate(async () => {
    const finite = (a) =>
      a.effect?.getComputedTiming().endTime !== Infinity && !(typeof ScrollTimeline === 'function' && a.timeline instanceof ScrollTimeline);
    const until = Date.now() + 3000;
    while (Date.now() < until) {
      const running = document.getAnimations().filter((a) => finite(a) && (a.playState === 'running' || a.pending));
      if (!running.length) break;
      await Promise.race([Promise.allSettled(running.map((a) => a.finished)), new Promise((r) => setTimeout(r, 500))]);
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

try {
  writeFileSync(join(ROOT, PAGE), testPage);
  for (const theme of themes) {
    writeFileSync(themeFile, `${JSON.stringify({ theme }, null, 2)}\n`);
    const out = buildOutDir(ROOT, `contrast-${theme}`);
    try {
      execFileSync(process.execPath, [binOf('astro'), 'build', '--outDir', out], { cwd: ROOT, stdio: 'pipe' });
      drawInto(ROOT, out);
      const { server, site } = await serveBuilt(out);
      try {
        for (const scheme of SCHEMES) {
          for (const [width, height] of SIZES) {
            const phone = width < 600;
            const ctx = { viewport: { width, height }, colorScheme: scheme, hasTouch: phone, isMobile: phone, locale: 'en-US' };
            const page = await browser.newPage(ctx);
            await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' }).catch(() => {});
            for (const path of pages) {
              const response = await page.goto(`${site}${path}`).catch(() => null);
              if (!response || response.status() >= 400) continue;
              await page.addStyleTag({
                content: '*,*::before,*::after{transition:none!important;animation:none!important}',
              });
              if (density && Number(density) < -1) await page.evaluate(setDensity, density);
              await page.evaluate(async () => {
                for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
                  scrollTo(0, y);
                  await new Promise((r) => setTimeout(r, 40));
                }
                scrollTo(0, 0);
              });
              await page.waitForTimeout(400);
              await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
              await settled(page);
              await loadPairs(page);
              const records = await page.evaluate(`(${scan})(document.body)`);
              results.push(...unique(records, `${theme} site ${scheme} ${width}${path === '/contrast-test/' ? '' : ` ${path}`}`));
            }
            await page.close();
            if (TARGET_ONLY) continue;
            const editor = await browser.newPage(ctx);
            editor.on('pageerror', () => {});
            await openEditor(editor, site);
            await editor.goto(`${site}/editor/#${PAGE}`);
            if (density) await editor.evaluate(setDensity, density);
            await editor.waitForSelector('.ProseMirror [data-section-color="tertiary-container"]', { timeout: 60_000 }).catch(() => {});
            await editor.addStyleTag({
              content: '*,*::before,*::after{transition:none!important;animation:none!important}',
            });
            if (!(await editor.$('.ProseMirror'))) {
              await editor.reload();
              await editor.waitForSelector('.ProseMirror [data-section-color="tertiary-container"]', { timeout: 120_000 });
            }
            await editor.mouse.move(0, 0);
            await settled(editor);
            await loadPairs(editor);
            const view = `${theme} editor ${scheme} ${width}`;
            results.push(...unique(await editor.evaluate(`(${scan})(document.querySelector('.ProseMirror'))`), `${view} resting`));
            const inline = await editor.locator('.ProseMirror .mo-site-block-inline').count();
            for (let i = 0; i < (TARGET_ONLY ? 0 : inline); i++) {
              const block = editor.locator('.ProseMirror .mo-site-block-inline').nth(i);
              await block.scrollIntoViewIfNeeded().catch(() => {});
              const field = block.locator('input, textarea, [contenteditable="true"], .mo-editor-inline-list-field').first();
              if (!(await field.count())) continue;
              await field.click({ timeout: 2000 }).catch(() => {});
              await editor.mouse.move(0, 0);
              const records = await editor.evaluate(`(${scan})(document.querySelectorAll('.ProseMirror .mo-site-block-inline')[${i}])`);
              results.push(...unique(records, `${view} selected`));
            }
            await editor.close();
          }
        }
      } finally {
        server.close();
      }
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }
} finally {
  rmSync(join(ROOT, PAGE), { force: true });
  writeFileSync(themeFile, themeBefore);
  await browser.close();
}

const failed = results.filter((r) => !r.manual && r.ratio < r.min);

const version = JSON.parse(readFileSync(join(fileURLToPath(new URL('..', import.meta.url)), 'package.json'), 'utf8')).version;
const summaries = [];
for (const theme of themes) {
  const mine = results.filter((r) => r.view.startsWith(`${theme} `));
  const { statement, where } = statementOf(theme);
  const now = statementOfChecks(checksOf(mine), statement, version);
  summaries.push(`${theme}:`, ...summaryLines(now, statement, where));
  if (process.env.CONTRAST_WRITE && !process.env.CONTRAST_SECTIONS) {
    const { folder } = statementPlace(theme);
    writeFileSync(join(folder, 'accessibility.json'), `${JSON.stringify(now, null, 2)}\n`);
    summaries.push(`  wrote ${where}`);
  }
}
const manual = results.filter((r) => r.manual);
const checked = results.filter((r) => !r.manual);
if (reportFile) writeFileSync(reportFile, JSON.stringify(results, null, 1));

const design = (v) =>
  v
    .split(/\s+/)
    .filter((c) => /^(card|button)-/.test(c))
    .join(' ') || '-';
const groups = new Map();
for (const r of failed) {
  const key = [r.block.replace(/^editor /, ''), design(r.variant), r.section, r.kind, r.fg, r.bg].join(' | ');
  const g = groups.get(key) ?? { r, views: new Set(), worst: 99, text: r.text };
  g.views.add(r.view.split(' ').slice(1).join(' '));
  g.worst = Math.min(g.worst, r.ratio);
  groups.set(key, g);
}
console.log(
  `Contrast: ${checked.length} pairs checked, ${pairedSkipped} text and icon pairs left out as M3's own pairs (${themes.join(', ')}; ${Math.round((Date.now() - started) / 1000)} s), ${failed.length} under their limit in ${groups.size} groups (theme values: measured, not failed), ${manual.length} need a manual look (image or gradient behind).`,
);
for (const line of summaries) console.log(line);
for (const [key, g] of [...groups].sort((a, b) => a[1].worst - b[1].worst).slice(0, 60)) {
  console.log(`  ${key}: ${g.worst.toFixed(2)}:1 (needs ${g.r.min}) "${g.text}" in ${g.views.size} views, e.g. ${[...g.views][0]}`);
}
if (groups.size > 60) console.log(`  … and ${groups.size - 60} more groups (see the report file).`);
