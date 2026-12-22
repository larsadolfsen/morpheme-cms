import { isPreview, livePath } from './noindex.mjs';
import { readLinkData } from './autolinkData.mjs';
import { stateOf } from '@morphemecms/cms/lib/status.mjs';
import { autoLinkTree, linkPattern } from '@morphemecms/cms/lib/autolink-tree.mjs';

const split = (text) =>
  String(text ?? '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean);

let data;
const linkData = () => (data ??= readLinkData());

function linked(href) {
  const { standard } = linkData();
  if (href === standard.front) return '/';
  if (href === standard.blog) return '/blog/';
  return href === standard.notFound ? null : href;
}

function keywordRules() {
  const entries = linkData().entries.filter((e) => stateOf(e) === 'published');
  const live = new Set(
    entries
      .map((e) => e.href)
      .filter((href) => !isPreview(href))
      .map(linked),
  );
  return entries
    .map((entry) => ({ href: linked(livePath(entry.href)), primary: split(entry.keyword), secondary: split(entry.keywords) }))
    .filter((r) => r.href && live.has(r.href) && (r.primary.length || r.secondary.length))
    .sort((a, b) => a.href.localeCompare(b.href));
}

let cached;
export function loadLinks() {
  if (cached) return cached;
  const { links } = linkData();
  const enabled = links.enabled !== false;
  const maxPerPage = Number.isFinite(links.maxPerPage) ? links.maxPerPage : 8;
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
  const name = (file.path ?? '').split(/[\\/]/).pop().replace(/\.md$/, '');
  return name ? linked(`/${name}/`) : '';
}

export function rehypeAutoLinks() {
  return (tree, file) => autoLinkTree(tree, pagePath(file), loadLinks());
}

export function unlinkAutoWords(markdown) {
  const { words } = loadLinks();
  return markdown.replace(/(?<!!)\[([^\]\[]+)\]\((\/[^)\s]*)\)/g, (all, text) => (words.has(text.trim().toLowerCase()) ? text : all));
}
