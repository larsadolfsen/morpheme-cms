// The demo's developer manual (docs/manual/, written by the docs sessions): each file becomes a demo page under /developer/, in the
// demo's build copy only (run by scripts/demo-build.mjs before check-content). Nothing is committed and nothing is packed: demo/,
// starter/ and the npm package never carry the manual. With no docs/manual folder, nothing is added.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { posix, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = '/developer/';

/** The address of a manual file, from its path in docs/manual/ (`styles/color.md` is `/developer/styles/color/`, a folder's
 * `index.md` is the folder's address). @param {string} file path with `/`, ending in `.md` */
export function addressOf(file) {
  const dir = posix.dirname(file.replace(/\.md$/, ''));
  const name = posix.basename(file, '.md');
  const parts = [...(dir === '.' ? [] : dir.split('/')), ...(name === 'index' ? [] : [name])];
  return parts.length ? `${ROOT}${parts.join('/')}/` : ROOT;
}

/** The page's title: its first `# ` heading (never one inside a code block). */
export function titleOf(md) {
  let fence = false;
  for (const line of md.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    else if (!fence && /^# /.test(line)) return line.slice(2).trim();
  }
  throw new Error('A manual file has no "# " heading, so it has no title.');
}

/** `md` with each relative link to another manual file turned into its address, anchor kept. Other links, and code, stay as
 * they are. @param {string} md @param {string} file the file's path in docs/manual/ @param {Set<string>} files every manual file */
export function rewriteLinks(md, file, files) {
  const link = /(```|~~~)[\s\S]*?(?:\1|$)|`[^`\n]*`|(\]\()([^)\s#]+\.md)(#[^)\s]*)?(\))/g;
  return md.replace(link, (whole, _fence, open, target, anchor = '', close) => {
    if (!open || /^([a-z][a-z0-9+.-]*:|\/)/i.test(target)) return whole;
    const resolved = posix.normalize(posix.join(posix.dirname(file), target));
    return files.has(resolved) ? `${open}${addressOf(resolved)}${anchor}${close}` : whole;
  });
}

/** The demo page for a manual file: the CMS's page format (front matter, then Markdown), Published, hidden from search engines. */
export function pageOf(md, file, files) {
  const title = JSON.stringify(titleOf(md));
  return `---\ntitle: ${title}\npath: ${JSON.stringify(addressOf(file))}\nnoindex: true\n---\n\n${rewriteLinks(md, file, files)}`;
}

/** Writes the manual's pages and the menu entry into the demo's build copy; how many pages. Without docs/manual: 0 and nothing else.
 * @param {string} site the demo site's folder @param {string} [manual] */
export function addManual(site, manual = fileURLToPath(new URL('../docs/manual/', import.meta.url))) {
  if (!existsSync(manual)) return 0;
  const files = new Set(
    readdirSync(manual, { recursive: true, encoding: 'utf8' })
      .map((f) => f.replace(/\\/g, '/'))
      .filter((f) => f.endsWith('.md'))
      .sort(),
  );
  if (!files.size) return 0;
  const pages = join(site, 'src/content/pages');
  mkdirSync(pages, { recursive: true });
  for (const file of files) {
    const slug = addressOf(file).slice(ROOT.length).replace(/\/$/, '').replace(/\//g, '-') || 'index';
    writeFileSync(join(pages, `developer-${slug}.md`), pageOf(readFileSync(join(manual, file), 'utf8'), file, files));
  }
  const menuFile = join(site, 'src/data/menu.json');
  const menu = JSON.parse(readFileSync(menuFile, 'utf8'));
  menu.items.push({ label: 'Developer', href: ROOT });
  writeFileSync(menuFile, `${JSON.stringify(menu, null, 2)}\n`);
  return files.size;
}
