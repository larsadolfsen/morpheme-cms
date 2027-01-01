import type { Mark } from '@milkdown/kit/prose/model';
import type { EditorState } from '@milkdown/kit/prose/state';
import type { EditorView } from '@milkdown/kit/prose/view';
import { askLink } from '../blocks/fields/LinkSheet';

/** Whether the selected text has a mark, or the text typed next. */
export function hasMark({ selection: { $from, from, to, empty }, storedMarks, doc, schema }: EditorState, name: string) {
  const mark = schema.marks[name];
  return empty ? !!mark.isInSet(storedMarks ?? $from.marks()) : doc.rangeHasMark(from, to, mark);
}

export function linkAt(state: EditorState) {
  const type = state.schema.marks.link;
  const { from, to, empty, $from } = state.selection;
  if (!empty) {
    let href = '';
    state.doc.nodesBetween(from, to, (n) => void (href ||= type.isInSet(n.marks)?.attrs.href ?? ''));
    return href ? { from, to, href } : null;
  }
  type Run = { from: number; to: number; mark: Mark };
  const start = $from.start();
  let run: Run | null = null;
  let found = null as Run | null;
  $from.parent.forEach((child, offset) => {
    const mark = type.isInSet(child.marks);
    const a = start + offset;
    const b = a + child.nodeSize;
    if (mark && run && run.mark.eq(mark) && run.to === a) run.to = b;
    else run = mark ? { from: a, to: b, mark } : null;
    if (run && run.from < from && from < run.to) found = { ...run };
  });
  return found && { from: found.from, to: found.to, href: String(found.mark.attrs.href) };
}

export async function editLink(view: EditorView) {
  const link = linkAt(view.state);
  const answer = await askLink(link?.href ?? '');
  view.focus();
  if (!answer) return;
  const { state } = view;
  const type = state.schema.marks.link;
  const { from, to } = link ?? state.selection;
  if (from === to) {
    if (answer.href)
      view.dispatch(state.tr.insertText(answer.text, from).addMark(from, from + answer.text.length, type.create({ href: answer.href })));
    return;
  }
  const tr = state.tr.removeMark(from, to, type);
  view.dispatch(answer.href ? tr.addMark(from, to, type.create({ href: answer.href })) : tr);
}
