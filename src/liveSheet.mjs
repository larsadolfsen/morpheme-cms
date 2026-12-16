import { closeHistory } from '@milkdown/kit/prose/history';

let lastGroup = 2 ** 30;

/** The undo steps of one open sheet.
 * @returns {{ change: (field: object | null) => { fresh: boolean, group: number }, end: () => void }} */
export function sheetSteps() {
  /** @type {object | null} */
  let field = null;
  let group = 0;
  return {
    change(at) {
      if (at && at === field) return { fresh: false, group };
      field = at ?? null;
      group = ++lastGroup;
      return { fresh: true, group };
    },
    end() {
      field = null;
    },
  };
}

/** The transaction with its undo step: a fresh step closes the one before (closeHistory), and every change of one step has its group.
 * @template {import('@milkdown/kit/prose/state').Transaction} T @param {T} tr @param {{ fresh: boolean, group: number }} step @returns {T} */
export function stepOf(tr, step) {
  if (step.fresh) closeHistory(tr);
  return /** @type {T} */ (tr.setMeta('composition', step.group));
}

/** Where a node is after a change: its start and end mapped, null when nothing is left of it (removed, or the whole text replaced).
 * A node changed in place (setNodeMarkup) keeps its range; text put in just before it moves it, text put in just after it does not.
 * @param {{ from: number, to: number }} range @param {{ map: (pos: number, assoc?: number) => number }} mapping
 * @returns {{ from: number, to: number } | null} */
export function mapRange(range, mapping) {
  const from = mapping.map(range.from, 1);
  const to = mapping.map(range.to, -1);
  return from < to ? { from, to } : null;
}
