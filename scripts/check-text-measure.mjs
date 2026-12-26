import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathInside } from './static-path.mjs';
import { chromium } from 'playwright';

const dist = join(process.cwd(), process.argv[2] ?? 'dist');
const TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const server = createServer((req, res) => {
  let file = pathInside(dist, req.url);
  if (!file) return void res.writeHead(404).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
}).listen(0);
await new Promise((r) => server.once('listening', r));
const base = `http://localhost:${server.address().port}`;
const pages = readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('index.html') && !f.startsWith('editor') && !f.startsWith('_') && !f.includes('404'))
  .map((f) => `/${f.slice(0, -'index.html'.length)}`);

const BLOCKS = '.mo-block-list, .mo-block-accordion, .mo-block-steps, .mo-block-posts__rows';
const problems = [];
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const width of [375, 768, 1280, 1580]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const path of pages) {
    await page.goto(base + path, { waitUntil: 'load' });
    const found = await page.evaluate(
      ({ BLOCKS, width }) => {
        const out = [];
        const left = (e) => Math.round(e.getBoundingClientRect().left);
        if (document.documentElement.scrollWidth > width) out.push(`scrolls sideways (${document.documentElement.scrollWidth}px)`);
        for (const root of document.querySelectorAll('.mo-prose')) {
          const paragraphs = [...root.querySelectorAll(':scope > p')];
          for (const p of paragraphs.slice(1)) {
            const ch60 = (parent) => {
              const probe = document.createElement('span');
              probe.style.cssText = 'position:absolute;visibility:hidden;width:60ch';
              parent.append(probe);
              const w = probe.getBoundingClientRect().width;
              probe.remove();
              return w;
            };
            const max = Math.max(ch60(p), ch60(root));
            if (p.getBoundingClientRect().width > max + 1)
              out.push(`a paragraph is ${Math.round(p.getBoundingClientRect().width)}px wide, more than 60ch (${Math.round(max)}px)`);
          }
        }
        for (const block of document.querySelectorAll(BLOCKS)) {
          let before = block.parentElement.previousElementSibling ?? block.previousElementSibling;
          for (let e = block; e && !before?.matches?.('p'); e = e.parentElement) before = e.previousElementSibling;
          const w = Math.round(block.getBoundingClientRect().width);
          const name = block.className.toString().split(' ')[0];
          if (block.matches('.mo-block-steps')) {
            if (w > 721) out.push(`${name} is ${w}px wide, more than 720px`);
          } else {
            const grid = block.matches('.mo-block-posts__rows') ? block.querySelector('.mo-post-list') : block;
            const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
            const one = block.matches("[data-columns='one']");
            const inColumns = block.matches('.mo-block-list--columns, .mo-block-accordion--columns');
            const wanted = inColumns
              ? Number(getComputedStyle(block).getPropertyValue('--mo-comp-grid-columns'))
              : block.matches('.mo-block-posts__rows') && !one && w >= 984
                ? 2
                : 1;
            if (columns !== wanted) out.push(`${name} has ${columns} columns at ${w}px${one ? ' with Columns off' : ''}, not ${wanted}`);
            if (one && w > 721) out.push(`${name} with Columns off is ${w}px wide, more than 720px`);
          }
          if (!before?.matches?.('p') || !before.closest('.mo-prose')) continue;
          const section = block.closest('.mo-text-section');
          let edge = left(before);
          let edgeName = 'the text above it';
          if (section && !section.contains(before)) {
            edge = Math.round(section.getBoundingClientRect().left + parseFloat(getComputedStyle(section).paddingLeft));
            edgeName = "the section's text";
          }
          const bleeds = block.matches('.mo-block-list:not(.mo-is-segmented), .mo-block-accordion:not(.mo-is-segmented)');
          const name2 = block.className.toString().split(' ')[0];
          if (left(block) !== edge - (bleeds ? 16 : 0))
            out.push(
              `${name2} starts at ${left(block)}px, ${edgeName} at ${edge}px${bleeds ? ' (the layer is 16px wider, M3 Lists › Specs)' : ''}`,
            );
          if (bleeds && block.matches('.mo-block-list')) {
            const lead =
              block.querySelector('.mo-list__item-leading-icon, .mo-list__item-leading') ?? block.querySelector('.mo-list__item-content');
            if (lead && left(lead) !== edge) out.push(`${name2}'s row content starts at ${left(lead)}px, ${edgeName} at ${edge}px`);
          }
        }
        return out;
      },
      { BLOCKS, width },
    );
    for (const f of found) problems.push(`${path} at ${width}px: ${f}`);
    if (path === '/blocks/lists/') {
      const both = await page.evaluate(() => [
        !!document.querySelector('.mo-block-list--columns'),
        !!document.querySelector('.mo-block-list:not(.mo-block-list--columns)'),
      ]);
      if (!both[0] || !both[1]) problems.push(`/blocks/lists/ at ${width}px: it needs a List with columnSpan and one without`);
    }
  }
  await page.close();
}
await browser.close();
server.close();
if (problems.length) {
  console.error(`The text measure is not kept:\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
console.log(`The text measure is kept on ${pages.length} pages at 375, 768, 1280 and 1580.`);
