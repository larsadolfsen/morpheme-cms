import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { aliases, ssr, themePlugin } from '@morphemecms/cms/site/theme.mjs';
import { identifierOf } from '@morphemecms/cms/lib/appId.mjs';
import { readManifest } from '@morphemecms/cms/lib/appManifest.mjs';
import { appFoldersPlugin } from '@morphemecms/cms/lib/apps.mjs';
import { appSelf } from '@morphemecms/cms/site/appSelf.mjs';
import { appCss } from '@morphemecms/cms/site/appCss.mjs';
import { categoryOf } from '@morphemecms/cms/lib/storeCategories.mjs';
import { binOf } from './bin.mjs';
import { buildOutDir } from './build-out.mjs';
import { openEditor, serveBuilt } from './built-site.mjs';

const ROOT = `${process.cwd()}/`;
const APPS = join(ROOT, 'src/apps');
const THEME = join(ROOT, 'src/data/theme.json');
const COLORS = join(ROOT, 'src/data/colors.json');
const BLUE = { source: '#1a73e8', variant: 'tonalSpot', contrast: 'standard' };

const ids = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(APPS).filter((id) => existsSync(join(APPS, id, 'index.ts')));

const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  plugins: [themePlugin(), appFoldersPlugin(ROOT), appSelf(), appCss()],
  resolve: { alias: aliases() },
  ssr,
  server: { middlewareMode: true, hmr: false, ws: false },
});
const identifier = (id) => identifierOf(id, readManifest(join(APPS, id)).manifest);
const shots = {};
const settings = {};
let blue;
try {
  const load = (path) => vite.ssrLoadModule(path);
  const { partScreens } = await load('@site/editor');
  const { companyParts } = await load('@site/company');
  const { colorRoles } = await load('@site/colors');
  const { dynamicColors } = await load('@morphemecms/cms/lib/dynamic-colors.ts');
  const { canonicalShot, shotFile } = await load('@morphemecms/cms/lib/appShots.mjs');
  blue = { ...dynamicColors(BLUE, colorRoles), dynamic: BLUE };
  for (const id of ids) {
    const app = (await load(`/src/apps/${id}/index.ts`)).default;
    settings[id] = { ...app.settings?.values };
    shots[id] = [];
    for (const [i, shot] of (app.screenshots ?? []).entries()) {
      const [what, key, n] = canonicalShot(shot.shows).split(':');
      const name = shotFile(i, shot.shows);
      if (what === 'block')
        shots[id].push({
          name,
          parts: 'blocks',
          part: (await load(`/src/apps/${id}/blocks/${key}/index.tsx`)).default.label,
        });
      else if (what === 'kind') {
        const kind = app.kinds[key];
        const variant = kind.variants?.[Number(n)];
        shots[id].push({ name, parts: `list/${key}`, part: variant ? `${kind.label} · ${variant.label}` : kind.label });
      } else if (what === 'list') shots[id].push({ name, editor: `list/${key}` });
      else if (what === 'settings') {
        const kind = categoryOf(app.category).category;
        const inKind = (x) => x.apps?.some((k) => categoryOf(k).category === kind);
        const home = kind && partScreens.find(inKind);
        const company = kind && companyParts.find((p) => p.parts && inKind(p));
        const at = home ? home.id : company ? `company/${company.id}` : `apps/${id}`;
        shots[id].push({ name, editor: `${at}/${home || company ? id : 'settings'}` });
        Object.assign(settings[id], shot.values);
      } else shots[id].push({ name, editor: `apps/${id}`, at: `[data-app-page="${id}"]` });
    }
  }
} finally {
  await vite.close();
}

const day = 24 * 60 * 60 * 1000;
const seen = (visitor) => ({ visitor, step: 'answer' });
const SCAN = {
  scan: {
    at: new Date(Date.now() - day).toISOString(),
    origin: 'https://eksempel.dk',
    cookies: [
      { name: '_ga', domain: '.eksempel.dk', days: 400, seen: seen('statistics') },
      { name: '_ga_ABC1234567', domain: '.eksempel.dk', days: 400, seen: seen('statistics') },
      { name: '_gcl_au', domain: '.eksempel.dk', days: 90, seen: seen('marketing') },
    ],
    storage: [],
  },
  begun: null,
  problems: [],
};

const before = { theme: readFileSync(THEME, 'utf8'), colors: readFileSync(COLORS, 'utf8') };
const out = buildOutDir(ROOT, 'app-screenshots');
let browser;
try {
  writeFileSync(THEME, `${JSON.stringify({ theme: 'saturn' }, null, 2)}\n`);
  writeFileSync(COLORS, `${JSON.stringify(blue, null, 2)}\n`);
  execFileSync(process.execPath, [binOf('astro'), 'build', '--outDir', out], { cwd: ROOT, stdio: 'inherit' });
  const { server, site } = await serveBuilt(out);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const phone = { width: 390, height: 520 };
  const editor = await browser.newPage({ viewport: phone, deviceScaleFactor: 2, locale: 'en-US' });
  await editor.route(/\/api\/cookiescanner\//, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(SCAN) }));
  const installed = readdirSync(APPS).sort();
  await openEditor(editor, site, {
    'src/data/apps.json': `${JSON.stringify({ installed }, null, 2)}\n`,
    ...Object.fromEntries(Object.entries(settings).map(([id, values]) => [`src/data/apps/${identifier(id)}.json`, JSON.stringify(values)])),
  });
  await editor.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important; }' });
  const go = async (hash) => {
    await editor.evaluate((h) => (location.hash = h), hash);
    await editor.waitForTimeout(1500);
  };

  for (const id of ids) {
    const folder = join(APPS, id, 'screenshots');
    rmSync(folder, { recursive: true, force: true });
    if (!shots[id].length) continue;
    mkdirSync(folder, { recursive: true });
    for (const [i, shot] of shots[id].entries()) {
      const options = { path: join(folder, shot.name), type: 'jpeg', quality: 80 };
      if (shot.part) {
        await go(`developer/parts/${shot.parts}`);
        await editor.setViewportSize({ width: phone.width, height: 1600 });
        const drawing = editor.locator(`section[data-part="${shot.part}"] > :last-child`).first();
        await drawing.evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await editor.waitForTimeout(500);
        await drawing.screenshot(options);
        await editor.setViewportSize(phone);
      } else {
        await go(shot.editor);
        await editor.evaluate((at) => {
          const el = at && document.querySelector(at);
          window.scrollTo(0, el ? el.getBoundingClientRect().top + window.scrollY - 80 : 0);
        }, shot.at);
        await editor.waitForTimeout(300);
        await editor.screenshot(options);
      }
    }
    console.log(`${shots[id].length} billeder i src/apps/${id}/screenshots/.`);
  }
  server.close();
} finally {
  await browser?.close();
  writeFileSync(THEME, before.theme);
  writeFileSync(COLORS, before.colors);
  rmSync(out, { recursive: true, force: true });
}
