import { chromium } from 'playwright';
import sharp from 'sharp';
import { openEditor, serveBuilt } from './built-site.mjs';

const { server, site } = await serveBuilt(`${process.cwd()}/dist`);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const out = {};

async function open(width, height = 900) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'en-US' });
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await openEditor(page, site);
  await page.evaluate(() => (location.hash = '#developer/parts/canvas-spike'));
  await page.waitForFunction(() => window.__spike);
  return page;
}
const load = (page, mode, count) => page.evaluate(([m, c]) => window.__spike.load(m, c), [mode, count]);
const shot = async (page) => {
  await page.waitForTimeout(800);
  const buf = await page.locator('ul.mo-block-cards').screenshot();
  return sharp(buf).raw().toBuffer({ resolveWithObject: true });
};
const diff = (a, b) => {
  if (a.info.width !== b.info.width || a.info.height !== b.info.height)
    return `size ${a.info.width}x${a.info.height} vs ${b.info.width}x${b.info.height}`;
  let n = 0;
  for (let i = 0; i < a.data.length; i += a.info.channels) {
    if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 6) n++;
  }
  return `${n} of ${a.data.length / a.info.channels} px differ (${((n / (a.data.length / a.info.channels)) * 100).toFixed(3)}%)`;
};
const rects = (page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll(
        'ul.mo-block-cards li, ul.mo-block-cards [class*="-card__headline"], ul.mo-block-cards [class*="-card__subhead"], ul.mo-block-cards [class*="-card__supporting"], ul.mo-block-cards [class*="-card__body"]',
      ),
    ].map((e) => {
      const r = e.getBoundingClientRect();
      return [Math.round(r.x * 10) / 10, Math.round(r.y * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10];
    }),
  );

out.fidelity = {};
for (const width of [375, 768, 1280]) {
  const page = await open(width);
  await load(page, 'site', 3);
  const s = await shot(page);
  const rs = await rects(page);
  await load(page, 'plain', 3);
  const p = await shot(page);
  const rp = await rects(page);
  await load(page, 'editable', 3);
  await page.mouse.click(2, 2);
  const e = await shot(page);
  const re = await rects(page);
  const same = (x, y) => x.length === y.length && x.every((r, i) => r.every((v, j) => Math.abs(v - y[i][j]) < 0.11));
  out.fidelity[width] = {
    'plain vs editable': diff(p, e),
    'plain vs editable boxes equal': same(rp, re),
    'site vs editable': diff(s, e),
    'site vs plain (today, no spike)': diff(s, p),
    'site vs editable boxes equal': same(rs, re),
  };
  await page.close();
}

out.scale = {};
{
  const page = await open(1280);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const heap = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    const { metrics } = await cdp.send('Performance.getMetrics');
    return Math.round((metrics.find((m) => m.name === 'JSHeapUsedSize').value / 1024 / 1024) * 10) / 10;
  };
  for (const count of [3, 50, 200]) {
    const row = {};
    for (const mode of ['plain', 'editable']) {
      await load(page, 'plain', 1);
      const ms = await load(page, mode, count);
      row[mode] = {
        mountMs: Math.round(ms),
        heapMB: await heap(),
        fields: await page.locator('[data-mo-field]').count(),
        domNodes: await page.evaluate(() => document.querySelectorAll('*').length),
      };
    }
    out.scale[count] = row;
  }
  out.typing = {};
  for (const count of [3, 200]) {
    await load(page, 'editable', count);
    const field = page.locator('[data-mo-field$=".text"]').nth(Math.floor(count / 2));
    await field.scrollIntoViewIfNeeded();
    await field.click();
    await page.keyboard.press('End');
    const t = await page.evaluate(
      () =>
        new Promise((done) => {
          const el = document.activeElement;
          const times = [];
          let n = 0;
          const press = () => {
            const start = performance.now();
            document.execCommand('insertText', false, 'x');
            times.push(performance.now() - start);
            requestAnimationFrame(() => (++n < 60 ? press() : done(times)));
          };
          el && press();
        }),
    );
    const sorted = [...t].sort((a, b) => a - b);
    out.typing[count] = { medianMs: +sorted[30].toFixed(2), p95Ms: +sorted[56].toFixed(2) };
  }
  await page.close();
}

out.behaviour = {};
{
  const page = await open(1280);
  await load(page, 'editable', 3);
  const store = (path) => page.evaluate((p) => window.__spike.store().read(p), path);
  const f = (path) => page.locator(`[data-mo-field="${path}"]`);
  const b = out.behaviour;

  await f('0.title').click();
  await page.keyboard.press('End');
  await page.keyboard.type(' typed');
  b['typing writes to the page'] = await store('0.title');
  await page.keyboard.press('Home');
  await page.keyboard.type('>>');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('!');
  b['caret kept through re-renders (insert in the middle)'] = await store('0.title');

  await page.keyboard.press('Enter');
  b['Enter moves to the next field'] = await page.evaluate(() => document.activeElement?.dataset.moField);
  await page.keyboard.press('ArrowDown');
  b['ArrowDown at the end of a one-line field moves on'] = await page.evaluate(() => document.activeElement?.dataset.moField);
  await page.keyboard.press('ArrowUp');
  b['ArrowUp moves back'] = await page.evaluate(() => document.activeElement?.dataset.moField);

  await page.waitForTimeout(900);
  await f('1.title').click();
  await page.keyboard.type('Second');
  await page.waitForTimeout(900);
  await f('0.subhead').click();
  await page.keyboard.press('End');
  await page.keyboard.type(' more');
  const afterTyping = [await store('0.title'), await store('1.title'), await store('0.subhead')];
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(100);
  const u1 = [await store('0.title'), await store('1.title'), await store('0.subhead')];
  const focusAfterUndo = await page.evaluate(() => document.activeElement?.dataset.moField);
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(100);
  const u2 = [await store('0.title'), await store('1.title'), await store('0.subhead')];
  await page.keyboard.press('Control+Shift+z');
  await page.waitForTimeout(100);
  const r1 = [await store('0.title'), await store('1.title'), await store('0.subhead')];
  b['undo across fields'] = { afterTyping, undo1: u1, focusAfterUndo, undo2: u2, redo1: r1 };
  b['undo is the page stack, not the browser'] = await page.evaluate(() => window.__spike.store().get().undo.length);

  await f('2.subhead').click();
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Backspace');
  b['select all + delete empties the field only'] = [await store('2.subhead'), await store('2.title')];
  await page.keyboard.press('Backspace');
  b['Backspace in an empty field goes to the previous one'] = await page.evaluate(() => document.activeElement?.dataset.moField);
  b['empty field still has a hit area'] = await f('2.subhead').evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { w: r.width, h: r.height, placeholder: getComputedStyle(e, '::before').content };
  });

  await f('1.text').click();
  await page.evaluate(() => navigator.clipboard?.writeText?.('x'));
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.setData('text/html', '<h1>Big</h1><p><b>bold</b> pasted</p>');
    dt.setData('text/plain', 'Big bold pasted');
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await page.waitForTimeout(100);
  b['pasted HTML keeps no structure'] = await f('1.text').evaluate((e) => e.innerHTML.replace(/<img[^>]*>/g, ''));

  const across = await page.evaluate(() => {
    const a = document.querySelector('[data-mo-field="0.title"]');
    const c = document.querySelector('[data-mo-field="1.title"]');
    const sel = getSelection();
    sel.setBaseAndExtent(a.firstChild, 2, c.firstChild, 3);
    return sel.toString();
  });
  b['native selection across two fields'] = across;
  await page.keyboard.press('Backspace');
  b['Backspace on a selection across two fields'] = [await store('0.title'), await store('1.title')];
  await page.close();
}

console.log(JSON.stringify(out, null, 2));
await browser.close();
server.close();
