import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { binOf } from './bin.mjs';
import { addDemoEditor } from './demo-editor.mjs';
import { addManual } from './demo-manual.mjs';
import { addNamesView } from './demo-names.mjs';
import { addTypeView } from './demo-type.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const npm = process.env.npm_execpath ? [process.execPath, process.env.npm_execpath] : ['npm'];

const self = join(root, 'node_modules/@morphemecms/cms');
const types = (arg) => execFileSync(process.execPath, [join(root, 'scripts/types.mjs'), ...arg], { cwd: root, stdio: 'inherit' });
types(['write']);
try {
  const packJson = JSON.parse(
    execFileSync(npm[0], [...npm.slice(1), 'pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' }),
  );
  const files = (Array.isArray(packJson) ? packJson[0] : Object.values(packJson)[0])?.files ?? [];
  rmSync(self, { recursive: true, force: true });
  for (const { path } of files) {
    mkdirSync(dirname(join(self, path)), { recursive: true });
    cpSync(join(root, path), join(self, path));
  }
} finally {
  types([]);
}
const { demoSite } = await import('./demo-site.mjs');

const site = join(root, '.morpheme/demo/site');
rmSync(site, { recursive: true, force: true });
renameSync(demoSite(), site);

const run = (args) => execFileSync(process.execPath, args, { cwd: site, stdio: 'inherit' });
console.log(`Developer manual: ${addManual(site)} pages`);
run([join(self, 'scripts/check-content.mjs')]);
run([binOf('astro', 'astro', site), 'build']);
console.log(`Names view: ${addNamesView(site)} pages`);
console.log(`Typography view: ${addTypeView(site)} page`);
run([join(self, 'bin/morpheme.mjs'), 'after-build']);
console.log(`Demo editor: ${addDemoEditor(site)} files the editor can read`);
