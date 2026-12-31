import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';
import { installedThemes, themeFolder } from '@morphemecms/cms/site/theme.mjs';
import { binOf } from './bin.mjs';
import { demoSite } from './demo-site.mjs';
import { drawInto } from './draw-pages.mjs';

const ROOT = `${process.cwd()}/`;
const themes = process.argv.length > 2 ? process.argv.slice(2) : installedThemes();
const standardPages = JSON.parse(readFileSync(new URL('../demo/src/data/standard-pages.json', import.meta.url), 'utf8'));

const SHOTS = [
  { key: 'front', path: '/' },
  { key: 'front-dark', path: '/', dark: true },
  { key: 'blog', path: '/blog/' },
  { key: 'contact', path: standardPages.contact },
];

const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};
function serve(dir) {
  const server = createServer((req, res) => {
    let path = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(readFileSync(path));
  });
  return new Promise((done) => server.listen(0, () => done(server)));
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  for (const theme of themes) {
    console.log(`\nTheme ${theme}:`);
    const demo = demoSite(theme);
    const out = join(demo, 'dist');
    try {
      execFileSync(process.execPath, [binOf('astro'), 'build', '--outDir', out], { cwd: demo, stdio: 'inherit' });
      drawInto(demo, out);
      const server = await serve(out);
      const site = `http://localhost:${server.address().port}`;
      const folder = join(ROOT, `${themeFolder(theme)}/screenshots`);
      rmSync(folder, { recursive: true, force: true });
      mkdirSync(folder, { recursive: true });
      for (const [i, shot] of SHOTS.entries()) {
        const page = await browser.newPage({
          viewport: { width: 390, height: 520 },
          deviceScaleFactor: 2,
          locale: 'en-US',
          colorScheme: shot.dark ? 'dark' : 'light',
        });
        await page.goto(`${site}${shot.path}`, { waitUntil: 'networkidle' });
        await page.addStyleTag({ content: '#cookie-consent, dialog[data-promotion] { display: none !important; }' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(800);
        await page.screenshot({ path: join(folder, `${i + 1}-${shot.key}.jpg`), type: 'jpeg', quality: 80 });
        await page.close();
      }
      server.close();
      console.log(`${SHOTS.length} images in ${themeFolder(theme)}/screenshots/.`);
    } finally {
      rmSync(demo, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
