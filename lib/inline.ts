import { createMarkdownProcessor } from '@astrojs/markdown-remark';
import { inlineOf } from './markdown';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeAlign } from './text-align.mjs';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';

let processor: ReturnType<typeof createMarkdownProcessor> | undefined;

export async function inlineHtml(markdown: string): Promise<string> {
  processor ??= createMarkdownProcessor({ rehypePlugins: [rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });
  return inlineOf((await (await processor).render(markdown)).code.trim());
}

export async function markdownHtml(markdown: string): Promise<string> {
  processor ??= createMarkdownProcessor({ rehypePlugins: [rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });
  return (await (await processor).render(markdown)).code.trim();
}
