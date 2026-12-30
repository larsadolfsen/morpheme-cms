import { Fragment, Slice } from '@milkdown/kit/prose/model';
import { Plugin } from '@milkdown/kit/prose/state';
import { $prose } from '@milkdown/kit/utils';
import { ITEM_LIST_BLOCKS } from '../lib/itemList.mjs';
import { entryIdsOf, withEntryIds } from '../lib/storage/pageFileBlocks.mjs';
import { isMac } from './editor/shell/shortcuts.ts';

const holdsId = (type) => type.includes('/') || ITEM_LIST_BLOCKS.includes(type) || type === 'search' || type === 'sitetitle';

/** A block's node as a copy: with an ID of its own, and entries that get theirs when the page is saved. Any other node as it is.
 * @param {import('@milkdown/kit/prose/model').Node} node */
export function copyOfBlock(node) {
  if (node.type.name !== 'siteBlock' || !holdsId(node.attrs.type)) return node;
  const props = { ...withEntryIds(node.attrs.props, () => undefined), '@id': crypto.randomUUID() };
  return node.type.create({ ...node.attrs, props }, null, node.marks);
}

const copiesIn = (fragment, isCopy) =>
  Fragment.from(fragment.content.map((node) => (isCopy(node) ? copyOfBlock(node) : node).copy(copiesIn(node.content, isCopy))));

const isOnPage = (doc) => {
  const blocks = [];
  doc.descendants((node) => void (node.type.name === 'siteBlock' && blocks.push(node)));
  const ids = new Set(blocks.flatMap((node) => entryIdsOf(node.attrs.props)));
  return (node) => blocks.some((each) => each.eq(node)) || entryIdsOf(node.attrs.props ?? {}).some((id) => ids.has(id));
};

/** Pasted and dropped blocks are copies, except a block that was cut or dragged from its place: that one is moved. One that is back
 * after an undo is a copy too. */
export const pastedCopies = $prose(() => {
  let cut = false;
  let copyKey = false;
  return new Plugin({
    props: {
      handleDOMEvents: {
        cut: () => void (cut = true),
        copy: () => void (cut = false),
        drop: (_view, event) => void (copyKey = event[isMac() ? 'altKey' : 'ctrlKey']),
      },
      transformPasted: (slice, view) => {
        if (view.dragging && !copyKey) return slice;
        const isCopy = cut && !view.dragging ? isOnPage(view.state.doc) : () => true;
        if (!view.dragging) cut = false;
        return new Slice(copiesIn(slice.content, isCopy), slice.openStart, slice.openEnd);
      },
    },
  });
});
