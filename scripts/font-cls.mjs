// CLS of built pages on a throttled link, as the sites are served (Brotli), cache off: `node scripts/font-cls.mjs <dist> [runs]`.
// Prints one line per page, width and link: the median CLS of the runs and the spread (min to max). Used for item 13's numbers
// (docs/superpowers/plans/2026-12-02-0-19-9.md): the base's build and the branch's build are measured the same way.
// The plan's test: the median CLS of `/blocks/carousel/` at 1280 on the spec link is no higher than LIMIT (its value before #1619);
// the script exits 1 when it is higher.
import { brotliCompressSync, constants } from 'node:zlib';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const PAGES = ['/', '/blocks/carousel/', '/blocks/section-colours/', '/edit-your-website-from-your-phone/', '/blocks/lists/'];
const SCREENS = [390, 1280];
const LINKS = { fast: { down: 400_000, latency: 0 }, spec: { down: 50_000, latency: 400 } };
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.avif': 'image/avif',
};
const compressible = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg']);

function serve(dist) {
  const cache = new Map();
  const server = createServer((req, res) => {
    let path = join(dist, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) return res.writeHead(404).end();
    const ext = extname(path);
    const headers = { 'content-type': types[ext] ?? 'application/octet-stream', 'cache-control': 'no-store' };
    let body = readFileSync(path);
    if (compressible.has(ext) && /\bbr\b/.test(req.headers['accept-encoding'] ?? '')) {
      if (!cache.has(path)) cache.set(path, brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }));
      body = cache.get(path);
      headers['content-encoding'] = 'br';
    }
    res.writeHead(200, headers).end(body);
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done({ server, site: `http://127.0.0.1:${server.address().port}` })));
}

const LIMIT = { link: 'spec', path: '/blocks/carousel/', width: 1280, cls: 0.0047 };
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

async function run(browser, site, path, width, link) {
  const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 800 } });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: link.latency,
      downloadThroughput: link.down,
      uploadThroughput: link.down,
    });
    await page.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(site + path, { waitUntil: 'load', timeout: 120_000 });
    await page.waitForTimeout(2500);
    return await page.evaluate(() => window.__cls);
  } finally {
    await context.close();
  }
}

const [dist, runs = '5'] = process.argv.slice(2);
const { server, site } = await serve(dist);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = false;
try {
  for (const [name, link] of Object.entries(LINKS))
    for (const path of PAGES)
      for (const width of SCREENS) {
        const values = [];
        for (let i = 0; i < Number(runs); i++) values.push(await run(browser, site, path, width, link));
        if (name === LIMIT.link && path === LIMIT.path && width === LIMIT.width && median(values) > LIMIT.cls) failed = true;
        console.log(
          `${name}\t${path}\t${width}\tmedian ${median(values).toFixed(4)}\tmin ${Math.min(...values).toFixed(4)}\tmax ${Math.max(...values).toFixed(4)}`,
        );
      }
} finally {
  await browser.close();
  server.close();
}
if (failed) {
  console.error(`FAIL: ${LIMIT.path} at ${LIMIT.width} on the ${LIMIT.link} link has a median CLS above ${LIMIT.cls}.`);
  process.exitCode = 1;
}
