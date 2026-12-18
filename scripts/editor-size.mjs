import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

export const EDITOR_LIMIT = 1000 * 1024;

/** The files the editor page loads at the start, as paths below the built site: the island's script, the renderer, their static imports and the style sheets. @param {string} dist */
export function editorFiles(dist) {
  const html = readFileSync(join(dist, 'editor/index.html'), 'utf8');
  const first = [...html.matchAll(/(?:component-url|renderer-url)="([^"]+)"|<link\b[^>]*href="([^"]+\.css)"/g)].map((m) => m[1] ?? m[2]);
  const seen = new Set();
  const queue = [...first];
  while (queue.length) {
    const path = queue.pop().replace(/^\//, '');
    if (seen.has(path)) continue;
    seen.add(path);
    if (!path.endsWith('.js')) continue;
    const dir = path.slice(0, path.lastIndexOf('/') + 1);
    for (const m of readFileSync(join(dist, path), 'utf8').matchAll(
      /(?:^|[;}\s])(?:import|export)\s*(?:[^'"()]*?from\s*)?["'](\.\/[^"']+\.js)["']/g,
    ))
      queue.push(dir + m[1].slice(2));
  }
  return [...seen];
}

/** The size the editor page loads at the start, in gzip bytes: `{ total, files: [[path, bytes]] }`. @param {string} dist */
export function editorSize(dist) {
  const files = editorFiles(dist).map((path) => [path, gzipSync(readFileSync(join(dist, path)), { level: 9 }).length]);
  return { total: files.reduce((sum, [, bytes]) => sum + bytes, 0), files };
}

/** The problems with the size of the editor page: what it loads at the start must stay under `limit` gzip bytes. @param {string} dist @param {number} [limit] */
export function editorSizeProblems(dist, limit = EDITOR_LIMIT) {
  const { total, files } = editorSize(dist);
  if (total <= limit) return [];
  const list = files.map(([path, bytes]) => `  ${path}: ${bytes}`).join('\n');
  return [
    `The editor loads ${total} bytes (gzip) at the start, above ${limit}. A screen or block that is not on the first screen loads on demand.\n${list}`,
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = fileURLToPath(new URL('../.morpheme/demo/site/dist', import.meta.url));
  const problems = editorSizeProblems(dist);
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log(`check:editor-size: the editor loads ${editorSize(dist).total} bytes (gzip) at the start, within ${EDITOR_LIMIT}.`);
}
