import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { serveBuilt } from './built-site.mjs';
import { openEditor } from './built-site.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const RUNS = Number(option('--runs', 3));
const ONLY_PROFILE = option('--profile', '');
const ONLY_NETWORK = option('--network', '');
const ONLY = option('--only', '');
const JSON_OUT = option('--json', '');
const EXTRA_CSS = option('--css', '');

const PROFILES = {
  mobile: { width: 375, height: 812, touch: true, cpu: 4 },
  desktop: { width: 1280, height: 800, touch: false, cpu: 1 },
};

const SLOW_NETWORK = { offline: false, latency: 150, downloadThroughput: (1600 * 1000) / 8, uploadThroughput: (750 * 1000) / 8 };
const NETWORKS = { fast: 'network not throttled', slow: 'network slow (150 ms, 1.6 Mbit/s down, 750 kbit/s up)' };

const COLLECT = () => {
  const m = (window.__speed = { lcp: 0, cls: 0, tasks: [], loaf: [], events: [], fcp: 0 });
  const watch = (type, onEntry, extra = {}) => {
    try {
      new PerformanceObserver((list) => list.getEntries().forEach(onEntry)).observe({ type, buffered: true, ...extra });
    } catch {}
  };
  watch('largest-contentful-paint', (e) => (m.lcp = e.startTime));
  watch('paint', (e) => e.name === 'first-contentful-paint' && (m.fcp = e.startTime));
  watch('layout-shift', (e) => e.hadRecentInput || (m.cls += e.value));
  watch('longtask', (e) => m.tasks.push({ at: e.startTime, ms: e.duration }));
  watch('long-animation-frame', (e) => m.loaf.push({ at: e.startTime, ms: e.duration }));
  watch('event', (e) => m.events.push({ at: e.startTime, ms: e.duration, name: e.name, id: e.interactionId }), { durationThreshold: 16 });
};

const median = (list) => {
  const sorted = list.filter((n) => n != null).sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor((sorted.length - 1) / 2)] : null;
};
const round = (n) => (n == null ? '-' : Math.round(n * 100) / 100);

const SITE_SCENARIOS = [
  {
    name: 'site: home',
    url: '/',
    ready: 'main',
    acts: [
      ['open menu', siteMenu],
      ['scroll', scroll],
    ],
  },
  {
    name: 'site: lists page',
    url: '/blocks/lists/',
    ready: 'main',
    acts: [
      ['open menu', siteMenu],
      ['scroll', scroll],
    ],
  },
  { name: 'site: blog', url: '/blog/', ready: 'main', acts: [['scroll', scroll]] },
  { name: 'site: about', url: '/about/', ready: 'main', acts: [['scroll', scroll]] },
];
const EDITOR_SCENARIOS = [
  {
    name: 'editor: start screen',
    hash: '',
    ready: 'a[href^="#"]',
    acts: [
      ['open menu', editorMenu],
      ['search view', editorSearch],
    ],
  },
  {
    name: 'editor: page list',
    hash: '#list/pages',
    ready: 'main, [role=main], body',
    acts: [
      ['scroll', scroll],
      ['search view', editorSearch],
    ],
  },
  {
    name: 'editor: page with many blocks',
    hash: '#src/content/pages/blocks-lists.md',
    ready: '.ProseMirror .mo-site-block-card',
    acts: [
      ['scroll', scroll],
      ['type in a field', typeInPage],
      ['open a sheet', editorSheet],
      ['open menu', editorMenu],
    ],
  },
  {
    name: 'editor: Library',
    hash: '#files',
    ready: 'main, [role=main], body',
    acts: [
      ['scroll', scroll],
      ['open menu', editorMenu],
    ],
  },
  {
    name: 'editor: search view',
    hash: '',
    ready: 'a[href^="#"]',
    acts: [
      ['open search view', editorSearch],
      ['type in the search field', typeInSearch],
    ],
  },
];

async function siteMenu(page) {
  const phone = page.locator('button[aria-label="Open menu"]');
  if (await phone.isVisible()) await phone.click();
  else await page.locator('[data-header] .mo-tabs [popovertarget], nav button').first().click();
}
async function editorMenu(page) {
  const button = page.locator('button[aria-label="Open the menu"]:visible, button[aria-label="More"]:visible').first();
  if (await button.count()) await button.click({ timeout: 5000 });
  else throw new Error('no menu button (the navigation is always open here)');
}
async function editorSearch(page) {
  await page.locator('button[aria-label="Search"]:visible, [data-search-bar-button]:visible').first().click({ timeout: 5000 });
  await page.waitForSelector('dialog[open] input, [data-search-view-open] input', { state: 'visible', timeout: 5000 });
}
async function typeInSearch(page) {
  await editorSearch(page);
  const input = page.locator('dialog[open] input:visible, [data-search-view-open] input:visible').first();
  await input.focus({ timeout: 5000 });
  await page.keyboard.type('colors', { delay: 60 });
}
async function typeInPage(page) {
  await page.locator('.ProseMirror').first().click();
  await page.keyboard.type('Speed test typing in the page.', { delay: 60 });
  await page.keyboard.press('Control+z');
}
async function editorSheet(page) {
  await page.locator('button[aria-label="Insert block"]:visible').first().click({ timeout: 5000 });
  await page.waitForSelector('dialog[open], .mo-editor-side-sheet:not([hidden])', { timeout: 5000 });
}
async function scroll(page) {
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(60);
  }
}

async function act(page, [name, run]) {
  await page.evaluate(() => (window.__speed.mark = performance.now()));
  let failed = null;
  try {
    await run(page);
  } catch (e) {
    failed = String(e.message).split('\n')[0];
  }
  await page.waitForTimeout(700);
  const got = await page.evaluate(() => {
    const m = window.__speed;
    const events = m.events.filter((e) => e.at >= m.mark);
    return { events, tasks: m.tasks.filter((t) => t.at >= m.mark), loaf: m.loaf.filter((t) => t.at >= m.mark) };
  });
  const real = got.events.filter((e) => e.id > 0);
  return {
    name,
    failed,
    inp: failed ? null : Math.max(0, ...(real.length ? real : got.events).map((e) => e.ms)),
    task: failed ? null : Math.max(0, ...got.tasks.map((t) => t.ms)),
    loaf: failed ? null : Math.max(0, ...got.loaf.map((t) => t.ms)),
  };
}

async function measure(browser, site, profile, network, scenario) {
  const p = PROFILES[profile];
  const context = await browser.newContext({
    viewport: { width: p.width, height: p.height },
    hasTouch: p.touch,
    isMobile: p.touch,
    locale: 'en-US',
    deviceScaleFactor: p.touch ? 2 : 1,
  });
  await context.addInitScript(COLLECT);
  if (EXTRA_CSS)
    await context.addInitScript(
      (css) =>
        addEventListener('DOMContentLoaded', () =>
          document.head.append(Object.assign(document.createElement('style'), { textContent: css })),
        ),
      readFileSync(EXTRA_CSS, 'utf8'),
    );
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  if (p.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: p.cpu });
  if (network === 'slow') {
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', SLOW_NETWORK);
  }
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (scenario.hash === undefined) await page.goto(`${site}${scenario.url}`, { waitUntil: 'load', timeout: 120_000 });
  else {
    await openEditor(page, site);
    await page.evaluate(() => (window.__speed.loadFrom = performance.now()));
    if (scenario.hash) await page.evaluate((h) => (location.hash = h), scenario.hash);
  }
  await page.waitForSelector(scenario.ready, { state: 'attached', timeout: 60_000 });
  await page.waitForTimeout(2500);
  const load = await page.evaluate(() => {
    const m = window.__speed;
    const from = m.fcp || 0;
    const tasks = m.tasks.filter((t) => t.at >= from);
    return {
      lcp: m.lcp,
      cls: m.cls,
      tbt: tasks.reduce((sum, t) => sum + Math.max(0, t.ms - 50), 0),
      longTasks: tasks.length,
      longest: Math.max(0, ...tasks.map((t) => t.ms)),
      loaf: Math.max(0, ...m.loaf.map((t) => t.ms)),
    };
  });
  const acts = [];
  for (const a of scenario.acts) {
    acts.push(await act(page, a));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
  await context.close();
  return { load, acts, errors };
}

const { server, site } = await serveBuilt(`${process.cwd()}/dist`);
const browser = await chromium.launch({
  args: ['--no-sandbox'],
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
});
const results = [];
const RUN_SETS = [
  { profile: 'mobile', network: 'fast' },
  { profile: 'mobile', network: 'slow' },
  { profile: 'desktop', network: 'fast' },
];
for (const { profile, network } of RUN_SETS) {
  if (ONLY_PROFILE && ONLY_PROFILE !== profile) continue;
  if (ONLY_NETWORK && ONLY_NETWORK !== network) continue;
  const scenarios = network === 'slow' ? SITE_SCENARIOS : [...SITE_SCENARIOS, ...EDITOR_SCENARIOS];
  for (const scenario of scenarios) {
    if (ONLY && !scenario.name.includes(ONLY)) continue;
    const runs = [];
    for (let i = 0; i < RUNS; i++) {
      try {
        runs.push(await measure(browser, site, profile, network, scenario));
      } catch (e) {
        console.error(`${profile} ${network} ${scenario.name} run ${i + 1} failed: ${String(e.message).split('\n')[0]}`);
      }
    }
    if (!runs.length) continue;
    const med = (pick) => median(runs.map(pick));
    results.push({
      profile,
      network,
      scenario: scenario.name,
      load: Object.fromEntries(['lcp', 'cls', 'tbt', 'longTasks', 'longest', 'loaf'].map((k) => [k, med((r) => r.load[k])])),
      acts: scenario.acts.map(([name], i) => ({
        name,
        failed: runs[0].acts[i].failed,
        inp: med((r) => r.acts[i].inp),
        task: med((r) => r.acts[i].task),
        loaf: med((r) => r.acts[i].loaf),
      })),
      errors: [...new Set(runs.flatMap((r) => r.errors))],
    });
    console.error(`${profile} ${network} ${scenario.name} done`);
  }
}
await browser.close();
server.close();

for (const { profile, network } of RUN_SETS) {
  const mine = results.filter((r) => r.profile === profile && r.network === network);
  if (!mine.length) continue;
  console.log(`\n### ${profile}, ${NETWORKS[network]} (${PROFILES[profile].width}px, CPU ${PROFILES[profile].cpu}x, median of ${RUNS})\n`);
  console.log('| Scenario | LCP ms | CLS | TBT ms | Long tasks | Longest ms | LoAF ms | Interactions: INP ms (longest task ms) |');
  console.log('| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |');
  for (const r of mine) {
    const acts = r.acts
      .map((a) => (a.failed ? `${a.name}: n/a (${a.failed.slice(0, 60)})` : `${a.name}: ${round(a.inp)} (${round(a.task)})`))
      .join('; ');
    const l = r.load;
    console.log(
      `| ${r.scenario} | ${round(l.lcp)} | ${round(l.cls)} | ${round(l.tbt)} | ${l.longTasks} | ${round(l.longest)} | ${round(l.loaf)} | ${acts} |`,
    );
  }
}
const errors = results.filter((r) => r.errors.length);
for (const r of errors) console.log(`\nPage errors, ${r.profile} ${r.network} ${r.scenario}: ${r.errors.join(' | ')}`);
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(results, null, 2));
