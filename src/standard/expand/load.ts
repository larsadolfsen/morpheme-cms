import { standard } from '@site/standard';
import { markdownHtml } from '../../../lib/inline';
import { imageOf } from '../load';
import type { Load } from '../view';
import { loadRows } from '../rows/load';
import { withRows } from '../rows/rows.mjs';
import shared from '../list/shared';
import { loadButtons } from '../../buttonsLoad';
import { expandOf, rowButtons, type ExpandView, type FoldRow } from './view';

export const load: Load<ExpandView> = async (all, { index, texts, preview }) => {
  const found = await loadRows(all);
  if (found && !found.rows.length) return null;
  const view = expandOf(withRows(all, found), texts.showMore ?? shared.values.showMore, imageOf);
  const rows = (
    await Promise.all(
      view.rows.map(async (drawn, i): Promise<FoldRow | null> => {
        const row = { ...drawn, buttons: await loadButtons(rowButtons(view.items[i])) };
        const text = view.items[i]?.text?.trim();
        if (text) return { ...row, html: await markdownHtml(text) };
        if (row.html || !row.href) return row;
        const opening = await standard.pageOpening(row.href, preview);
        return opening === undefined ? null : { ...row, html: `<p>${opening.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>` };
      }),
    )
  ).filter((row) => row !== null);
  return { ...view, rows, group: `expand-${index}` };
};
