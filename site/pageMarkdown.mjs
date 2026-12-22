import { markdownPipeline } from '@morphemecms/cms/lib/markdownPipeline.mjs';
import { rehypePlugins, remarkPlugins } from './markdownPlugins.mjs';

/** A page's text as HTML, by the plugins a file page's text goes through at build.
 * @type {(markdown: string, page?: { path?: string, frontmatter?: Record<string, any> }) => Promise<string>} */
export const pageHtml = markdownPipeline({ remark: remarkPlugins, rehype: rehypePlugins() });
