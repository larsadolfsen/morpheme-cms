import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { isPreview, livePath } from './noindex.mjs';
import { stateOf } from '@morphemecms/cms/lib/status.mjs';
import { autoLinkTree, linkPattern } from '@morphemecms/cms/lib/autolink-tree.mjs';

const FILE = path.resolve('src/data/internal-links.json');
const STANDARD = path.resolve('src/data/standard-pages.json');
const PAGES = path.resolve('src/content/pages');
const POSTS = path.resolve('src/content/blog');
const split = (text) =>
  String(text ?? '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);

let standard;
function linked(href) {
  standard ??= (() => {
    try {
      return JSON.parse(fs.readFileSync(STANDARD, 'utf8'));
    } catch {
      return {};
    }
  })();
  if (href === standard.front) return '/';
  if (href === standard.blog) return '/blog/';
  return href === standard.notFound ? null : href;
}

const files = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')) : [];
const frontmatter = (file) => parse(fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '') ?? {};

function keywordRules() {
  const entries = [
    ...files(PAGES).map((f) => {
      const data = frontmatter(path.join(PAGES, f));
      const id = f
        .replace(/\\/g, '/')
        .replace(/\.md$/, '')
        .replace(/(^|\/)index$/, '');
      return { href: data.path || `/${id}/`, data };
    }),
    ...files(POSTS).map((f) => ({ href: `/${path.basename(f, '.md')}/`, data: frontmatter(path.join(POSTS, f)) })),
  ].filter((e) => stateOf(e.data) === 'published');
  const live = new Set(
    entries
      .map((e) => e.href)
      .filter((href) => !isPreview(href))
      .map(linked),
  );
  return entries
    .map(({ href, data }) => ({ href: linked(livePath(href)), primary: split(data.keyword), secondary: split(data.keywords) }))
    .filter((r) => r.href && live.has(r.href) && (r.primary.length || r.secondary.length))
    .sort((a, b) => a.href.localeCompare(b.href));
}

let cached;
export function loadLinks() {
  if (cached) return cached;
  const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const enabled = data.enabled !== false;
  const maxPerPage = Number.isFinite(data.maxPerPage) ? data.maxPerPage : 8;
  const rules = keywordRules();
  const ranked = [...rules.map((r) => ({ href: r.href, words: r.primary })), ...rules.map((r) => ({ href: r.href, words: r.secondary }))];
  const words = new Map();
  for (const { href, words: list } of ranked)
    for (const word of list) {
      const key = word.toLowerCase();
      if (!words.has(key)) words.set(key, href);
      else if (words.get(key) !== href) console.warn(`internal links: "${word}" links to ${words.get(key)}, not ${href}`);
    }
  const pattern = linkPattern(words.keys());
  cached = { enabled, maxPerPage, words, pattern };
  return cached;
}

function pagePath(file) {
  const fm = file.data?.astro?.frontmatter;
  if (fm?.path) return linked(livePath(fm.path));
  const name = path.basename(file.path ?? '', '.md');
  return name ? linked(`/${name}/`) : '';
}

export function linksDigest() {
  const { enabled, maxPerPage, words } = loadLinks();
  const text = JSON.stringify([enabled, maxPerPage, [...words], fs.readFileSync(new URL(import.meta.url), 'utf8')]);
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

export function rehypeAutoLinks() {
  return (tree, file) => autoLinkTree(tree, pagePath(file), loadLinks());
}

export function unlinkAutoWords(markdown) {
  const { words } = loadLinks();
  return markdown.replace(/(?<!!)\[([^\]\[]+)\]\((\/[^)\s]*)\)/g, (all, text) => (words.has(text.trim().toLowerCase()) ? text : all));
}
