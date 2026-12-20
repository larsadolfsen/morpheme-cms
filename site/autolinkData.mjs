import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const PAGES = path.resolve('src/content/pages');
const POSTS = path.resolve('src/content/blog');
const files = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.md')) : [];
const frontmatter = (file) => parse(fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '') ?? {};
const fields = ({ keyword, keywords, status, publishAt }) => ({ keyword, keywords, status, publishAt });

/**
 * What the internal links are made from, read from the site's folder: the settings, the addresses of the standard pages, and the
 * keywords, status and address of every page and post. A bundle takes `autolinkData.vite.mjs` instead, which holds the same data from
 * the build.
 */
export function readLinkData() {
  let standard = {};
  try {
    standard = JSON.parse(fs.readFileSync(path.resolve('src/data/standard-pages.json'), 'utf8'));
  } catch {}
  return {
    links: JSON.parse(fs.readFileSync(path.resolve('src/data/internal-links.json'), 'utf8')),
    standard,
    entries: [
      ...files(PAGES).map((f) => {
        const data = frontmatter(path.join(PAGES, f));
        const id = f
          .replace(/\\/g, '/')
          .replace(/\.md$/, '')
          .replace(/(^|\/)index$/, '');
        return { href: data.path || `/${id}/`, ...fields(data) };
      }),
      ...files(POSTS).map((f) => ({ href: `/${path.basename(f, '.md')}/`, ...fields(frontmatter(path.join(POSTS, f))) })),
    ],
  };
}
