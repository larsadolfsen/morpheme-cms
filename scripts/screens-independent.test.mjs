import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const files = [new URL('./editor-screens.mjs', import.meta.url)];
for (const dir of ['./screens/', './screens/support/'])
  for (const name of readdirSync(new URL(dir, import.meta.url)).sort())
    if (name.endsWith('.mjs') && !name.endsWith('.test.mjs')) files.push(new URL(`${dir}${name}`, import.meta.url));
const source = files.map((file) => readFileSync(file, 'utf8')).join('\n');
const ALLOWED = ['FIXTURE_PAGE', 'UNLISTED_POST', "'Check post'", "'Home'"];

test('The screens check opens only rows it has made itself or the front page', () => {
  const rows = source.split('\n').filter((line) => /main a\.mo-list__item-container/.test(line) && /hasText:/.test(line));
  assert.ok(rows.length > 0, 'the check no longer filters list rows by text: update this test');
  for (const line of rows) {
    const text = line.match(/hasText:\s*([^}\s,]+)/)?.[1];
    assert.ok(
      ALLOWED.includes(text),
      `a list row is found by ${text}, which a site may not have: make the page in the check (make(...)) and use it\n${line.trim()}`,
    );
  }
  assert.ok(!source.includes('Get started'));
});

test('The screens check never writes to the site it checks', () => {
  const fsImports = [...source.matchAll(/import \{([^}]*)\} from 'node:fs'/g)].flatMap((m) => m[1].split(',').map((x) => x.trim()));
  for (const name of ['writeFileSync', 'rmSync', 'unlinkSync', 'renameSync', 'appendFileSync', 'cpSync', 'copyFileSync'])
    assert.ok(!fsImports.includes(name), `editor-screens.mjs imports ${name}: give the editor the file in memory with virtualFile instead`);
});

test('The screens check measures the system test page, never a page of the demo', () => {
  assert.ok(
    !/['"`]\/blocks\/['"`]/.test(source),
    "editor-screens.mjs opens the site's /blocks/ page: use onTestPage, which builds the system's test page",
  );
});
