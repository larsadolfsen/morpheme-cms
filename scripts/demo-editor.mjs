import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO_WORKER } from '../lib/editorWorker.mjs';

const TEXT = /\.(md|mdx|jsonc?|ya?ml|txt|ts|js|mjs|css|astro|svg)$/;
const HERE = fileURLToPath(new URL('.', import.meta.url));
const FOLDERS = ['src', 'public'];

function walk(site, dir, out) {
  for (const d of readdirSync(join(site, dir), { withFileTypes: true })) {
    const path = posix.join(dir, d.name);
    if (d.isDirectory()) walk(site, path, out);
    else out.push(path);
  }
  return out;
}

export function buildId(site, paths) {
  const hash = createHash('sha256');
  for (const path of paths)
    hash
      .update(`${path}\0`)
      .update(readFileSync(join(site, path)))
      .update('\0');
  return hash.digest('hex').slice(0, 12);
}

export function addDemoEditor(site) {
  const editor = join(site, 'dist/editor');
  const repo = join(editor, 'demo-repo');
  const paths = [...FOLDERS.filter((f) => existsSync(join(site, f))).flatMap((f) => walk(site, f, [])), 'package.json']
    .filter((p) => existsSync(join(site, p)) && statSync(join(site, p)).isFile())
    .sort();
  const files = paths.map((path) => {
    if (TEXT.test(path)) return { path, text: readFileSync(join(site, path), 'utf8') };
    mkdirSync(dirname(join(repo, 'bin', path)), { recursive: true });
    cpSync(join(site, path), join(repo, 'bin', path));
    return { path };
  });
  mkdirSync(repo, { recursive: true });
  writeFileSync(join(repo, 'manifest.json'), JSON.stringify({ build: buildId(site, paths), files }));
  if (!existsSync(join(editor, 'sw-notifications.js'))) renameSync(join(editor, 'sw.js'), join(editor, 'sw-notifications.js'));
  cpSync(join(HERE, 'demo-editor-sw.js'), join(editor, 'sw.js'));
  cpSync(join(HERE, 'demo-editor-page.js'), join(editor, 'demo-editor.js'));
  const page = join(editor, 'index.html');
  const html = readFileSync(page, 'utf8');
  writeFileSync(
    page,
    html.replace(
      '<head>',
      `<head><script>window.moEditorWorker=${JSON.stringify(DEMO_WORKER)}</script><script src="/editor/demo-editor.js"></script>`,
    ),
  );
  return files.length;
}
