import { inlineOf } from './markdown';
import { markdownPipeline } from './markdownPipeline.mjs';
import { rehypeAlign } from './text-align.mjs';
import { rehypeChecklistNames } from './rehype-checklist-names.mjs';
import { rehypeEmphasize } from './rehype-emphasize.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';

export { rehypeSanitize };

export const markdownHtml = markdownPipeline({ rehype: [rehypeSanitize, rehypeEmphasize, rehypeChecklistNames, rehypeAlign] });

export const inlineHtml = async (markdown: string): Promise<string> => inlineOf(await markdownHtml(markdown));
