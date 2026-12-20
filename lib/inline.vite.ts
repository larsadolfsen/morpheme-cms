import { inlineOf } from './markdown';
import { leanMarkdownHtml } from './markdownLean.mjs';
import { rehypeSanitize } from './rehype-sanitize.mjs';

export { rehypeSanitize };

export const inlineHtml = async (markdown: string): Promise<string> => inlineOf(await leanMarkdownHtml(markdown));

export const markdownHtml = (markdown: string): Promise<string> => leanMarkdownHtml(markdown);
