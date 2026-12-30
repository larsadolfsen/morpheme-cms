import { parserCtx } from '@milkdown/kit/core';
import { Fragment, type Node, Slice } from '@milkdown/kit/prose/model';
import { Plugin } from '@milkdown/kit/prose/state';
import type { EditorView } from '@milkdown/kit/prose/view';
import { $prose } from '@milkdown/kit/utils';
import { ITEM_LIST_BLOCKS } from '../lib/itemList.mjs';
import { entryIdsOf, withEntryIds } from '../lib/storage/pageFileBlocks.mjs';
import { isMac } from './editor/shell/shortcuts.ts';

const holdsId = (type: string) => type.includes('/') || ITEM_LIST_BLOCKS.includes(type) || type === 'search' || type === 'sitetitle';

/** A block's node as a copy: with an ID of its own, and entries that get theirs when the page is saved. Any other node as it is. */
export function copyOfBlock(node: Node): Node {
  if (node.type.name !== 'siteBlock' || !holdsId(node.attrs.type)) return node;
  const props = { ...withEntryIds(node.attrs.props, () => undefined), '@id': crypto.randomUUID() };
  return node.type.create({ ...node.attrs, props }, null, node.marks);
}

const copiesIn = (fragment: Fragment, isCopy: (node: Node) => boolean): Fragment =>
  Fragment.from(fragment.content.map((node) => (isCopy(node) ? copyOfBlock(node) : node).copy(copiesIn(node.content, isCopy))));

const idsOf = ({ attrs: { props } }: Node): string[] => [props?.['@id'], ...entryIdsOf(props ?? {})].filter(Boolean);

const isOnPage = (doc: Node) => {
  const blocks: Node[] = [];
  doc.descendants((node) => void (node.type.name === 'siteBlock' && blocks.push(node)));
  const ids = new Set(blocks.flatMap(idsOf));
  return (node: Node) => blocks.some((each) => each.eq(node)) || idsOf(node).some((id) => ids.has(id));
};

/** Makes pasted and dropped blocks copies, except a block that was cut or dragged from its place: that one is moved. One that is back
 * after an undo is a copy too. The clipboard plugin reads plain text itself, so this one goes before it. */
export const pastedCopies = $prose((ctx) => {
  let cut = false;
  let copyKey = false;
  const pasted = (slice: Slice, view: EditorView) => {
    const isCopy = cut ? isOnPage(view.state.doc) : () => true;
    cut = false;
    return new Slice(copiesIn(slice.content, isCopy), slice.openStart, slice.openEnd);
  };
  return new Plugin({
    props: {
      handleDOMEvents: {
        cut: () => void (cut = true),
        copy: () => void (cut = false),
        drop: (_view, event) => void (copyKey = event[isMac() ? 'altKey' : 'ctrlKey']),
      },
      transformPasted: (slice, view) => {
        if (!view.dragging) return pasted(slice, view);
        return copyKey
          ? new Slice(
              copiesIn(slice.content, () => true),
              slice.openStart,
              slice.openEnd,
            )
          : slice;
      },
      handlePaste: (view, event) => {
        const text = event.clipboardData?.getData('text/plain') ?? '';
        const isCode = view.state.selection.$from.parent.type.spec.code;
        if (isCode || !text.includes('<div data-block=') || event.clipboardData?.getData('text/html')) return false;
        const { content } = ctx.get(parserCtx)(text);
        view.dispatch(view.state.tr.replaceSelection(pasted(Slice.maxOpen(content), view)));
        return true;
      },
    },
  });
});
