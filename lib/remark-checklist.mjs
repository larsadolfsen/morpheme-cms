import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { parseBlock } from './blocks.mjs';
import { oneLine } from './one-line.mjs';

const escape = (s) =>
  oneLine(String(s))
    .replace(/\\/g, '\\\\')
    .replace(/([*_`[\]<>#~|])/g, '\\$1')
    .trim();

/** The Markdown a Checklist's props become: its head as paragraphs, then each point as a checked item; null when the Checklist is not
 * migrated (hidden, or no points).
 * @param {Record<string, any>} props `eyebrow`, `heading`, `intro` and `items` of the block
 * @returns {string | null} */
export function checklistMarkdown(props) {
  if (props.hidden) return null;
  const items = (Array.isArray(props.items) ? props.items : []).map((i) => (typeof i === 'string' ? escape(i) : '')).filter(Boolean);
  if (items.length === 0) return null;
  const head = [
    typeof props.eyebrow === 'string' && escape(props.eyebrow),
    typeof props.heading === 'string' && props.heading.trim() && `**${escape(props.heading)}**`,
    typeof props.intro === 'string' &&
      props.intro.trim() &&
      props.intro
        .trim()
        .split(/\n{2,}/)
        .map(escape)
        .join('\n\n'),
  ].filter(Boolean);
  return [...head, items.map((i) => `- [x] ${i}`).join('\n')].join('\n\n');
}

const parse = unified().use(remarkParse).use(remarkGfm);

const htmlOf = (node) => {
  const only = node?.type === 'paragraph' && node.children?.length === 1 ? node.children[0] : node;
  return only?.type === 'html' ? String(only.value) : '';
};

export function remarkChecklists() {
  return (tree) => {
    const nodes = tree.children;
    if (!nodes.some((n) => htmlOf(n).includes('data-block="checklist"'))) return;
    tree.children = nodes.flatMap((node) => {
      const block = parseBlock(htmlOf(node), ['checklist']);
      const markdown = block ? checklistMarkdown(block.props) : null;
      return markdown === null ? [node] : parse.parse(markdown).children;
    });
  };
}
