import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { binOf } from './bin.mjs';
import { drawInto } from './draw-pages.mjs';

export const NOT_COPIED = new Set(['node_modules', 'dist', '.astro', '.morpheme', '.git', '.wrangler', '.claude']);

/** Copies the site at `root` (without NOT_COPIED) to a new folder in `<root>/.astro/test-site/` and writes `files` (path from the site's root → text) there. @returns {string} the copy's folder */
export function copySite(root, files = {}, copies = []) {
  const copy = tempFolder(root);
  try {
    fillCopy(root, copy, files, copies);
  } catch (error) {
    rmSync(copy, { recursive: true, force: true });
    throw error;
  }
  return copy;
}

const tempFolder = (root) => {
  const parent = join(root, '.astro', 'test-site');
  mkdirSync(parent, { recursive: true });
  return mkdtempSync(join(parent, 'site-'));
};

function fillCopy(root, copy, files, copies) {
  for (const name of readdirSync(root)) if (!NOT_COPIED.has(name)) cpSync(join(root, name), join(copy, name), { recursive: true });
  if (existsSync(join(root, 'node_modules'))) symlinkSync(realpathSync(join(root, 'node_modules')), join(copy, 'node_modules'), 'junction');
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(copy, path)), { recursive: true });
    writeFileSync(join(copy, path), text);
  }
  for (const { from, to } of copies) {
    mkdirSync(dirname(join(copy, to)), { recursive: true });
    cpSync(from, join(copy, to), { recursive: true, force: false, errorOnExist: false });
  }
}

/** Builds a copy of the site at `root` with `files` added. The caller deletes it with `remove()` (also when `build` threw: nothing is left then). @returns {{ copy: string, dist: string, remove: () => void }} */
export function buildTestSite(root, files, copies = []) {
  const copy = copySite(root, files, copies);
  const remove = () => rmSync(copy, { recursive: true, force: true });
  try {
    if (copies.length > 0) {
      const resp = fileURLToPath(new URL('responsive-images.mjs', import.meta.url));
      execFileSync(process.execPath, [resp], { cwd: copy, stdio: 'inherit' });
    }
    const dist = join(copy, 'dist');
    execFileSync(process.execPath, [binOf('astro', 'astro', copy), 'build', '--outDir', dist], {
      cwd: copy,
      stdio: 'pipe',
      maxBuffer: 64 * 1024 * 1024,
    });
    drawInto(copy, dist);
    return { copy, dist, remove };
  } catch (error) {
    remove();
    throw error;
  }
}

/**
 * Builds a copy of the site at `root` with `files` added, runs `use({ copy, dist })` on the built copy and deletes the copy, also when
 * the build or `use` fails.
 * @template T
 * @param {string} root
 * @param {Record<string, string>} files
 * @param {(site: { copy: string, dist: string }) => Promise<T> | T} use
 * @param {{ from: string, to: string }[]} [copies] files or folders to copy into the copy (from an absolute path, to a path from the site's root)
 * @returns {Promise<T>}
 */
export async function withTestSite(root, files, use, copies = []) {
  const built = buildTestSite(root, files, copies);
  try {
    return await use({ copy: built.copy, dist: built.dist });
  } finally {
    built.remove();
  }
}
