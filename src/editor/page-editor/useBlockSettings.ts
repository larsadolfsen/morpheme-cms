import { useEffect, useRef } from 'react';
import type { BlockAsk, LiveBlock } from '../../BlockDialog';
import type { BlockProps } from '../../blocks';
import { clean, savedValue } from '../data/save/check';
import { hasSameContent } from '../../../lib/storage/pageFileBlocks.mjs';
import { changedBlockOf } from './newRows.mjs';
import type { Typed, Typing } from './pageTyping';
import { shownBlockOf } from './shownBlock';

type Row = Record<string, any>;
type Panel = { row: Row; show: (props: BlockProps | null) => void };

/** Opens and closes the settings of the one selected block, null when there is none that has settings. What a person changes there
 * shows on the page at once. */
export function useBlockSettings(ask: BlockAsk, typing: Typing | null, typed: Typed | null, rows: Map<string, Row>) {
  const panel = useRef<Panel | null>(null);
  const chosen = typed?.blocks.filter(({ selected }) => selected) ?? [];
  const id = chosen.length === 1 ? chosen[0].id : undefined;
  const { block, made } = shownBlockOf(id ? rows.get(id) : undefined, rows);
  useEffect(() => {
    const open = panel.current;
    if (!open) return;
    if (!id || !block || open.row['@id'] !== id) return open.show(null);
    const row = rows.get(id)!;
    if (!hasSameContent(row, open.row)) open.show(block.props);
    open.row = row;
  }, [typed]);
  useEffect(() => () => panel.current?.show(null), [typing, rows]);
  if (!typing || !id || !block || !made?.fields.length) return null;
  const link = (): LiveBlock => ({
    write: (props, { group }) => {
      const open = panel.current!;
      const was = clean(made.fields, savedValue(made.fields, shownBlockOf(rows.get(id), rows).block!.props));
      const row = changedBlockOf(open.row, was, props);
      if (hasSameContent(row, open.row)) return;
      open.row = row;
      typing.change(row, group);
    },
    follow: (show) => {
      panel.current = show && { row: rows.get(id)!, show };
    },
    end: () => {},
  });
  return () => {
    if (panel.current) ask.close();
    else void ask.edit(made.type, block.props, false, link);
  };
}
