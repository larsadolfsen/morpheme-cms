import { parserCtx } from '@milkdown/kit/core';
import { DOMParser, DOMSerializer, Fragment, type Node, Slice } from '@milkdown/kit/prose/model';
import { Plugin } from '@milkdown/kit/prose/state';
import type { EditorView } from '@milkdown/kit/prose/view';
import { $prose } from '@milkdown/kit/utils';
import { entryIdsOf, hasStoredForm, withEntryIds } from '../lib/storage/pageFileBlocks.mjs';
import { isMac } from './editor/shell/shortcuts.ts';

/** A block's node as a copy: with an ID of its own, and entries that get theirs when the page is saved. Any other node as it is. */
export function copyOfBlock(node: Node): Node {
  if (node.type.name !== 'siteBlock' || !hasStoredForm(node.attrs.type)) return node;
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
  const withCopies = (slice: Slice, view: EditorView) => {
    const isPasted = cut ? isOnPage(view.state.doc) : () => true;
    return new Slice(copiesIn(slice.content, view.dragging ? () => copyKey : isPasted), slice.openStart, slice.openEnd);
  };
  return new Plugin({
    props: {
      handleDOMEvents: {
        cut: () => void (cut = true),
        copy: () => void (cut = false),
        drop: (_view, event) => void (copyKey = event[isMac() ? 'altKey' : 'ctrlKey']),
      },
      transformPasted: withCopies,
      handlePaste: (view, event) => {
        const text = event.clipboardData?.getData('text/plain') ?? '';
        const isCode = view.state.selection.$from.parent.type.spec.code;
        const isOther = ['text/html', 'vscode-editor-data'].some((type) => event.clipboardData?.getData(type));
        if (isCode || isOther || !text.includes('<div data-block=')) return false;
        const { schema } = view.state;
        const dom = DOMSerializer.fromSchema(schema).serializeFragment(ctx.get(parserCtx)(text).content);
        view.dispatch(view.state.tr.replaceSelection(withCopies(DOMParser.fromSchema(schema).parseSlice(dom), view)));
        return true;
      },
    },
  });
});
