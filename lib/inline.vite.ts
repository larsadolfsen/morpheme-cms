import { inlineOf } from './markdown';
import { markdownPipeline } from './markdownPipeline.mjs';
import { rehypeAlign } from './text-align.mjs';
import { rehypeChecklist } from './rehype-checklist.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';

export { rehypeChecklist, rehypeSanitize };

export const markdownHtml = markdownPipeline({ rehype: [rehypeSanitize, rehypeEmphasize, rehypeChecklist, rehypeAlign] });

export const inlineHtml = async (markdown: string): Promise<string> => inlineOf(await markdownHtml(markdown));
