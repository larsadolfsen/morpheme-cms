import { $prose } from '@milkdown/kit/utils';
import { Plugin } from '@milkdown/kit/prose/state';
import { headingLevels } from '../../../lib/heading-levels.mjs';

/** The top-level headings of a document, with their positions.
 * @param {import('@milkdown/kit/prose/model').Node} doc
 * @returns {{ node: import('@milkdown/kit/prose/model').Node, pos: number }[]} */
export const topHeadings = (doc) => {
  const found = [];
  doc.forEach((node, pos) => void (node.type.name === 'heading' && found.push({ node, pos })));
  return found;
};

/** @type {import('@milkdown/kit/utils').$Prose} */
export const firstHeading = $prose(
  () =>
    new Plugin({
      appendTransaction: (transactions, _before, state) => {
        if (!transactions.some((tr) => tr.docChanged && tr.getMeta('addToHistory') !== false)) return null;
        const found = topHeadings(state.doc);
        const levels = headingLevels(found.map(({ node }) => node.attrs.level));
        let tr = null;
        found.forEach(({ node, pos }, i) => {
          if (node.attrs.level === levels[i]) return;
          tr ??= state.tr;
          tr.setNodeMarkup(pos, undefined, { ...node.attrs, level: levels[i] });
        });
        return tr;
      },
    }),
);
