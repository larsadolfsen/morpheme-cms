import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { inlineOf } from './markdown';
import { rehypeSanitize } from './rehype-sanitize.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeAlign } from './text-align.mjs';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';

export { rehypeSanitize };

let processor: ReturnType<typeof createMarkdownProcessor> | undefined;

export async function inlineHtml(markdown: string): Promise<string> {
  processor ??= createMarkdownProcessor({ rehypePlugins: [rehypeSanitize, rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });
  return inlineOf((await (await processor).render(markdown)).code.trim());
}

export async function markdownHtml(markdown: string): Promise<string> {
  processor ??= createMarkdownProcessor({ rehypePlugins: [rehypeSanitize, rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });
  return (await (await processor).render(markdown)).code.trim();
}
