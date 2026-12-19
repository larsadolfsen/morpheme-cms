import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import remarkSmartypants from 'remark-smartypants';
import { unified } from 'unified';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { rehypeAlign } from './text-align.mjs';

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkSmartypants)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeSanitize)
  .use(rehypeEmphasize)
  .use(rehypeChecklistNames)
  .use(rehypeAlign)
  .use(rehypeStringify);

/** The same sanitising as `markdownHtml` (lib/inline.ts) without its code highlighting and heading ids, so a Worker doesn't carry shiki's languages.
 * @param {string} markdown @returns {Promise<string>} */
export async function leanMarkdownHtml(markdown) {
  return String(await processor.process(markdown)).trim();
}
