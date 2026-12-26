import { checkIcon } from '../site/checkIcon.mjs';
import { svgHtml } from './svg.mjs';

const ELEMENT = 'el\u0065ment';

const isBox = (node) => node.type === ELEMENT && node.tagName === 'input' && node.properties?.type === 'checkbox';

const textOf = (node) => (node.type === 'text' ? node.value : isBox(node) ? '' : (node.children ?? []).map(textOf).join(''));

const make = (tagName, className, children) => ({ type: ELEMENT, tagName, properties: { className }, children });

const checkbox = (box, check) =>
  make(
    'span',
    ['mo-checkbox'],
    [
      make(
        'span',
        ['mo-checkbox__box'],
        [
          { ...box, properties: { ...box.properties, className: ['mo-checkbox__input'] } },
          { type: 'raw', value: check },
        ],
      ),
    ],
  );

/** Rehype plugin: an item of a check list starts with the checkbox component, named by the item's text. `check`: the SVG file of
 * its check mark, else checkIcon's.
 * @param {{ check?: string | null }} [options] */
export function rehypeChecklist({ check: file } = {}) {
  const check = svgHtml(file ?? checkIcon(), 14, 'mo-checkbox__icon');
  return (tree) => {
    const walk = (node) => {
      if (node.type === ELEMENT && node.tagName === 'li') {
        const boxes = [];
        const find = (n) => {
          n.children?.forEach((child) => {
            if (isBox(child)) boxes.push({ box: child, parent: n });
            else if (!(child.type === ELEMENT && (child.tagName === 'ul' || child.tagName === 'ol'))) find(child);
          });
        };
        find(node);
        if (boxes.length === 1) {
          const [{ box, parent }] = boxes;
          if (!box.properties.ariaLabel) {
            const own = {
              ...node,
              children: node.children.filter((n) => !(n.type === ELEMENT && (n.tagName === 'ul' || n.tagName === 'ol'))),
            };
            const name = textOf(own).replace(/\s+/g, ' ').trim();
            if (name) box.properties.ariaLabel = name;
          }
          if (node.properties?.className?.includes('task-list-item')) {
            parent.children = parent.children.filter((n) => n !== box);
            if (parent === node) node.children = [make('div', undefined, node.children)];
            node.children.unshift(checkbox(box, check));
          }
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
