import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';

const dir = mkdtempSync(join(tmpdir(), 'card-'));
const stub = join(dir, 'stub.mjs');
writeFileSync(stub, "export const Link = 'a'; export const Svg = 'svg';");
const outfile = join(dir, 'card.cjs');
await build({
  stdin: {
    contents:
      "export { default as Card } from './theme/ui/Card.tsx'; export { createElement } from 'react'; export { renderToStaticMarkup } from 'react-dom/server';",
    resolveDir: fileURLToPath(new URL('..', import.meta.url)),
  },
  bundle: true,
  format: 'cjs',
  platform: 'node',
  jsx: 'automatic',
  outfile,
  logLevel: 'silent',
  alias: { '@morphemecms/cms/src/icon': stub, '@morphemecms/cms/src/standard/view': stub },
});
const { Card, createElement, renderToStaticMarkup } = (await import(pathToFileURL(outfile).href)).default;

test('a plain card without an image keeps its text together in its body', () => {
  const html = renderToStaticMarkup(
    createElement(
      Card,
      { kind: 'plain', href: '/post/', mediaPlacement: 'Leading' },
      createElement('p', null, '1 May'),
      createElement('h2', null, 'Title'),
    ),
  );
  assert.match(html, /^<a [^>]*><div class="mo-card__body">.*1 May.*Title.*<\/div><\/a>$/);
});
