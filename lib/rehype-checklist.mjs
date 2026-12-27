import { checkIcon } from '../site/checkIcon.mjs';
import { svgHtml } from './svg.mjs';

const isBox = (node) => node.tagName === 'input' && node.properties.type === 'checkbox';

/** Rehype plugin: an item of a check list starts with a check mark, `- [ ]` and `- [x]` alike. `check`: the SVG file of the mark,
 * else checkIcon's.
 * @param {{ check?: string | null }} [options] */
export function rehypeChecklist({ check } = {}) {
  const mark = { type: 'raw', value: svgHtml(check ?? checkIcon(), 20) };
  return (tree) => {
    const walk = (node) => {
      if (node.tagName === 'li' && node.properties.className?.includes('task-list-item')) {
        const line = [node, ...node.children].find((n) => n.children?.some(isBox));
        if (line) line.children = line.children.map((n) => (isBox(n) ? mark : n));
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
