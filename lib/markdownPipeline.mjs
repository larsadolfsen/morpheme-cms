import rehypeRaw from 'rehype-raw';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkSmartypants from 'remark-smartypants';
import { unified } from 'unified';
import { rehypeHeadingIds } from './rehype-heading-ids.mjs';

/** The steps of Astro's Markdown processor (`createMarkdownProcessor`) in its order, without the code highlighting, so a Worker doesn't
 * carry shiki's languages: parse, GFM, smart punctuation, the site's remark plugins, to HTML, the site's rehype plugins, heading ids, raw HTML.
 * @param {{ remark?: any[], rehype?: any[] }} [plugins] each a plugin or `[plugin, options]`
 * @returns {(markdown: string, page?: { path?: string, frontmatter?: Record<string, any> }) => Promise<string>} */
export function markdownPipeline({ remark = [], rehype = [] } = {}) {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkSmartypants);
  for (const [plugin, options] of remark.map((p) => [].concat(p))) processor.use(plugin, options);
  processor.use(remarkRehype, { allowDangerousHtml: true, passThrough: [] });
  for (const [plugin, options] of rehype.map((p) => [].concat(p))) processor.use(plugin, options);
  processor.use(rehypeHeadingIds).use(rehypeRaw).use(rehypeStringify, { allowDangerousHtml: true });
  return async (markdown, { path, frontmatter = {} } = {}) =>
    String(await processor.process({ value: markdown, path, data: { astro: { frontmatter } } })).trim();
}
