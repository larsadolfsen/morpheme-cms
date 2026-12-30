import { Fragment, Slice } from '@milkdown/kit/prose/model';
import { Plugin } from '@milkdown/kit/prose/state';
import { $prose } from '@milkdown/kit/utils';
import { ITEM_LIST_BLOCKS } from '../lib/itemList.mjs';
import { withEntryIds } from '../lib/storage/pageFileBlocks.mjs';

const holdsId = (type) => type.includes('/') || ITEM_LIST_BLOCKS.includes(type) || type === 'search' || type === 'sitetitle';

/** A block's node as a copy: with an ID of its own, and entries that get theirs when the page is saved. Any other node as it is.
 * @param {import('@milkdown/kit/prose/model').Node} node */
export function copyOfBlock(node) {
  if (node.type.name !== 'siteBlock' || !holdsId(node.attrs.type)) return node;
  const props = { ...withEntryIds(node.attrs.props, () => undefined), '@id': crypto.randomUUID() };
  return node.type.create({ ...node.attrs, props }, null, node.marks);
}

/** Pasted and dropped blocks are copies, except a block that was cut or dragged from its place: that one is moved. One
 * that is back after an undo is a copy too. */
export const pastedCopies = $prose(() => {
  let cut = false;
  return new Plugin({
    props: {
      handleDOMEvents: {
        cut: () => void (cut = true),
        copy: () => void (cut = false),
      },
      transformPasted: (slice, view) => {
        if (view.dragging?.move) return slice;
        const moved = cut && !view.dragging;
        if (!view.dragging) cut = false;
        const onPage = view.state.doc.children;
        const nodes = slice.content.content.map((node) => (moved && !onPage.some((each) => each.eq(node)) ? node : copyOfBlock(node)));
        return new Slice(Fragment.from(nodes), slice.openStart, slice.openEnd);
      },
    },
  });
});
