import { Plugin } from '@milkdown/kit/prose/state';
import { Decoration, DecorationSet } from '@milkdown/kit/prose/view';
import { $prose } from '@milkdown/kit/utils';
import { svgHtml } from '../lib/svg.mjs';

const isTask = (node) => node?.type.name === 'list_item' && node.attrs.checked != null;

function box(checked, check) {
  const span = document.createElement('span');
  span.className = 'mo-checkbox';
  span.contentEditable = 'false';
  span.innerHTML = `<span class="mo-checkbox__box"><span class="mo-checkbox__input"${checked ? ' data-checked' : ''}></span>${check}</span>`;
  return span;
}

/** The checkbox component before each item of a check list; a tap on it checks or unchecks the item. It is no part of the text.
 * @param {string} file the SVG file of its check mark */
export const checkBoxes = (file) =>
  $prose(() => {
    const check = svgHtml(file, 14, 'mo-checkbox__icon');
    const drawn = (doc) => {
      const boxes = [];
      doc.descendants((node, pos) => {
        if (isTask(node))
          boxes.push(Decoration.widget(pos + 1, () => box(node.attrs.checked, check), { side: -1, key: `check:${node.attrs.checked}` }));
        return !node.isTextblock;
      });
      return DecorationSet.create(doc, boxes);
    };
    return new Plugin({
      state: {
        init: (_, { doc }) => drawn(doc),
        apply: (tr, boxes) => (tr.docChanged ? drawn(tr.doc) : boxes),
      },
      props: {
        decorations(state) {
          return this.getState(state);
        },
        handleDOMEvents: {
          mousedown: (view, event) => {
            const item = event.target.closest?.('.mo-checkbox')?.parentElement;
            if (!item) return false;
            const pos = view.posAtDOM(item, 0) - 1;
            const node = view.state.doc.nodeAt(pos);
            if (!isTask(node)) return false;
            view.dispatch(view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, checked: !node.attrs.checked }));
            event.preventDefault();
            return true;
          },
        },
      },
    });
  });
