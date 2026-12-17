import { unified } from 'unified';
import rehypeStringify from 'rehype-stringify';
import { rehypeSanitize } from './rehype-sanitize.mjs';

const processor = unified().use(rehypeSanitize).use(rehypeStringify, { allowDangerousHtml: true });

/**
 * The HTML of an HTML block, as the page shows it: not read as Markdown, so nothing is wrapped in a paragraph, and kept to the same
 * elements, attributes and addresses as any text.
 * @param {string} code
 * @returns {string}
 */
export function htmlFragment(code) {
  const tree = { type: 'root', children: [{ type: 'raw', value: code }] };
  return String(processor.stringify(processor.runSync(tree))).trim();
}
