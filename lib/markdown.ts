import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkSmartypants from 'remark-smartypants';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeDivider } from './rehype-divider.mjs';
import { rehypeAlign } from './text-align.mjs';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';
import { remarkChecklists } from './remark-checklist.mjs';
import { remarkListHeads } from './remark-list-head.mjs';
import { remarkBlockLabels } from './remark-block-label.mjs';

export const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkChecklists)
  .use(remarkListHeads)
  .use(remarkBlockLabels)
  .use(remarkSmartypants)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeSanitize)
  .use(rehypeEmphasize)
  .use(rehypeDivider)
  .use(rehypeChecklistNames)
  .use(rehypeAlign)
  .use(rehypeStringify, { allowDangerousHtml: true });

export function inlineOf(html: string): string {
  const paragraphs = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)];
  if (paragraphs.map((m) => m[0]).join('\n') === html) return paragraphs.map((m) => m[1]).join('<br>');
  return html
    .replace(/<img\b[^>]*>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const drawn = (html: string) => html.replace(/<a\b([^>]*?)\s+href="[^"]*"/g, '<a$1');

export const markdownNow = (markdown: string) => drawn(String(processor.processSync(markdown)).trim());

export const inlineNow = (markdown: string) => inlineOf(markdownNow(markdown));
