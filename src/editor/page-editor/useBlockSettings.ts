import { useEffect, useRef } from 'react';
import { parseBlock } from '../../../lib/blocks.mjs';
import { blockDivOf } from '../../../lib/storage/markdownExport.mjs';
import type { BlockAsk, LiveBlock } from '../../BlockDialog';
import type { BlockProps } from '../../blocks';
import { siteBlocks } from '../data/blocks/registry';
import { clean, savedValue } from '../data/save/check';
import { changedBlockOf, hasSameContent } from './newRows.mjs';
import type { Typed, Typing } from './pageTyping';

type Row = Record<string, any>;
type Panel = { id: string; row: Row; show: (props: BlockProps | null) => void };

/** Opens and closes the settings of the one selected block, null when there is none that has settings. What a person changes there
 * shows on the page at once. */
export function useBlockSettings(ask: BlockAsk, typing: Typing | null, typed: Typed | null, rows: Map<string, Row>) {
  const panel = useRef<Panel | null>(null);
  const chosen = typed?.blocks.filter(({ selected }) => selected) ?? [];
  const id = chosen.length === 1 ? chosen[0].id : undefined;
  const block = id && rows.has(id) ? parseBlock(blockDivOf(id, rows) ?? '') : null;
  const made = siteBlocks.find(({ type }) => type === block?.type);
  useEffect(() => {
    const open = panel.current;
    if (!open) return;
    if (open.id !== id || !block) return open.show(null);
    const row = rows.get(id)!;
    if (!hasSameContent(row, open.row)) open.show(block.props);
    open.row = row;
  }, [typed]);
  useEffect(() => () => panel.current?.show(null), [typing, rows]);
  if (!typing || !id || !block || !made?.fields.length) return null;
  const link = (): LiveBlock => {
    const open: Panel = { id, row: rows.get(id)!, show: () => {} };
    return {
      write: (props, { group }) => {
        const was = clean(made.fields, savedValue(made.fields, parseBlock(blockDivOf(id, rows) ?? '')!.props));
        const row = changedBlockOf(open.row, was, props);
        if (hasSameContent(row, open.row)) return;
        open.row = row;
        typing.change(row, group);
      },
      follow: (show) => {
        panel.current = show && Object.assign(open, { show });
      },
      end: () => {},
    };
  };
  return () => {
    if (panel.current) ask.close();
    else void ask.edit(made.type, block.props, false, link);
  };
}
