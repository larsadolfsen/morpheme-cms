import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

test('the editor gets every keyword for its Preview, also when the build holds no page that links it', () => {
  const site = mkdtempSync(join(tmpdir(), 'morpheme-links-'));
  const write = (path, text) => {
    mkdirSync(dirname(join(site, path)), { recursive: true });
    writeFileSync(join(site, path), text);
  };
  try {
    write('src/site/config.ts', 'export const config = { booking: { thanks: [] }, repo: {}, storage: {} };');
    write('src/data/internal-links.json', '{}');
    write('src/content/pages/about.md', '---\ntitle: About\nkeyword: Harbor\n---\n');
    write('dist/editor/index.html', '');
    execFileSync(process.execPath, [fileURLToPath(new URL('link-counts.mjs', import.meta.url))], { cwd: site });
    assert.deepEqual(JSON.parse(readFileSync(join(site, 'dist/editor/links.json'), 'utf8')).words, {
      harbor: { href: '/about/', pages: 0 },
    });
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
