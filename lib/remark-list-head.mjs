import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { blockHtml, parseBlock } from './blocks.mjs';
import { bodyLargeHtml } from './body-large.mjs';
import { eyebrowHtml } from './eyebrow.mjs';
import { oneLine } from './one-line.mjs';

const HEAD = ['eyebrow', 'heading', 'intro'];
export const HEAD_BLOCKS = ['list', 'cards', 'checklist', 'expand', 'imagegrid', 'posts', 'pricecards', 'steps', 'testimonials'];
const mentionsHeadBlock = (s) => HEAD_BLOCKS.some((type) => s.includes(`data-block="${type}"`));

const escape = (s) =>
  oneLine(String(s))
    .replace(/\\/g, '\\\\')
    .replace(/([*_`[\]<>#~|])/g, '\\$1')
    .trim();

/** The Markdown a block's props become: its head's lines, then the block without them; null when the block has no head to move (or is hidden).
 * @param {Record<string, any>} props `eyebrow`, `heading`, `intro` and the rest of the block
 * @param {{ after?: boolean, type?: string }} [where] after: an H2 is above a List, so its heading is an H3 (the rule of 0.19); type: the block's type (a List)
 * @returns {string | null} */
export function listHeadMarkdown(props, { after = false, type = 'list' } = {}) {
  if (props.hidden || !HEAD.some((k) => k in props)) return null;
  const text = (k) => (typeof props[k] === 'string' ? props[k].trim() : '');
  const { eyebrow, heading, intro } = { eyebrow: text('eyebrow'), heading: text('heading'), intro: text('intro') };
  const rest = Object.fromEntries(Object.entries(props).filter(([k]) => !HEAD.includes(k)));
  return [
    eyebrow && eyebrowHtml(oneLine(eyebrow)),
    heading && `${after && type === 'list' ? '###' : '##'} ${escape(heading)}`,
    intro && bodyLargeHtml(oneLine(intro)),
    blockHtml(type, rest),
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** The same for a text as lines of Markdown (src/sections.mjs reads the front page's text that way, without remark): each List with a head is
 * replaced by the head's lines and the List. @param {string} markdown */
export function listHeadsInMarkdown(markdown) {
  const text = String(markdown);
  if (!mentionsHeadBlock(text)) return text;
  let h2 = false;
  let fence = null;
  return text
    .split('\n')
    .map((line) => {
      const mark = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
      if (fence) {
        if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = null;
        return line;
      }
      if (mark) {
        fence = mark;
        return line;
      }
      if (/^ {0,3}##(?!#)/.test(line)) h2 = true;
      const block = parseBlock(line, HEAD_BLOCKS);
      const markdown = block ? listHeadMarkdown(block.props, { after: h2, type: block.type }) : null;
      if (markdown === null) return line;
      if (/^## /m.test(markdown)) h2 = true;
      return markdown;
    })
    .join('\n');
}

const parse = unified().use(remarkParse).use(remarkGfm);

const htmlOf = (node) => {
  const only = node?.type === 'paragraph' && node.children?.length === 1 ? node.children[0] : node;
  return only?.type === 'html' ? String(only.value) : '';
};

export function remarkListHeads() {
  return (tree) => {
    const nodes = tree.children;
    if (!nodes.some((n) => mentionsHeadBlock(htmlOf(n)))) return;
    let h2 = false;
    tree.children = nodes.flatMap((node) => {
      if (node.type === 'heading' && node.depth === 2) h2 = true;
      const block = parseBlock(htmlOf(node), HEAD_BLOCKS);
      const markdown = block ? listHeadMarkdown(block.props, { after: h2, type: block.type }) : null;
      if (markdown === null) return [node];
      const written = parse.parse(markdown).children;
      if (written.some((n) => n.type === 'heading' && n.depth === 2)) h2 = true;
      return written;
    });
  };
}
