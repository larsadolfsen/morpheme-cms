import { Plugin } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view';
import { $prose } from '@milkdown/kit/utils';
import { svgHtml } from '../lib/svg.mjs';

/** The check mark before each item of a check list. It is no part of the text.
 * @param {string} file the SVG file of the check mark */
export const checkMarks = (file) =>
  $prose(() => {
    const mark = () => {
      const span = document.createElement('span');
      span.innerHTML = svgHtml(file, 20);
      return span.firstChild;
    };
    const drawn = (doc) => {
      const marks = [];
      doc.descendants((node, pos) => {
        if (node.type.name === 'list_item' && node.attrs.checked != null)
          marks.push(Decoration.widget(pos + 1, mark, { side: -1, key: 'check' }));
        return !node.isTextblock;
      });
      return DecorationSet.create(doc, marks);
    };
    return new Plugin({
      state: {
        init: (_, { doc }) => drawn(doc),
        apply: (tr, marks) => (tr.docChanged ? drawn(tr.doc) : marks),
      },
      props: {
        decorations(state) {
          return this.getState(state);
        },
      },
    });
  });
