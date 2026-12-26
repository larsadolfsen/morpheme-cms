import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = mkdtempSync(join(tmpdir(), 'site-csp-'));
const app = (id, files) => {
  mkdirSync(join(root, 'src/apps', id), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(root, 'src/apps', id, name), text);
};
const manifest = (extra) =>
  JSON.stringify({
    morpheme: '*',
    name: 'Map',
    publisher: 'Example',
    license: 'MIT',
    icon: 'Palette',
    description: 'A map.',
    version: '1.0.0',
    ...extra,
  });

mkdirSync(join(root, 'src/data'), { recursive: true });
writeFileSync(join(root, 'src/data/apps.json'), JSON.stringify({ installed: ['map', 'older', 'wrong', 'broken'] }));
app('map', {
  'app.json': manifest({ role: 'connector', csp: { script: ['https://map.example.com'] } }),
  'csp.json': '{ "script": ["https://unseen.example.com"] }',
  'load.mjs': "fetch('https://unseen.example.com/a.json');",
});
app('older', {
  'app.json': manifest({ morpheme: '^0.1.0', csp: { img: ['https://older.example.com'] } }),
  'load.mjs': "fetch('https://older.example.com/a.png');",
});
app('broken', { 'app.json': '{' });
app('wrong', { 'app.json': manifest({ role: 'connector', csp: { script: ['https://a.example.com; script-src *'] } }) });

const cwd = process.cwd();
process.chdir(root);
const { appCspProblems, siteSources } = await import('./siteCsp.mjs');
process.chdir(cwd);
test.after(() => rmSync(root, { recursive: true }));

test('the policy has the hosts in csp in an app’s app.json, and none from a csp.json or a list with a wrong address', () => {
  assert.deepEqual(Object.assign({}, ...siteSources()), { script: ['https://map.example.com'], img: ['https://older.example.com'] });
});

test('an app that loads from a host its app.json doesn’t list is a problem', () => {
  const problems = appCspProblems();
  assert.equal(problems.length, 1);
  assert.match(problems[0], /src\/apps\/map: loads from https:\/\/unseen\.example\.com, but "csp" in app\.json/);
});
