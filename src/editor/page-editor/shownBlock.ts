import { parseBlock } from '../../../lib/blocks.mjs';
import { fileBlock } from '../../../lib/storage/markdownExport.mjs';
import { blockDiv } from '../../../lib/storage/pageFileBlocks.mjs';
import { t } from '../../i18n';
import { siteBlocks } from '../data/blocks/registry';

type Row = Record<string, any>;

/** A stored block as its settings have it, what it is, and its name. */
export function shownBlockOf(row: Row | undefined, rows: Map<string, Row>) {
  const block = row && parseBlock(blockDiv(fileBlock(row, rows)) ?? '');
  const made = siteBlocks.find(({ type }) => type === block?.type);
  const name = made?.nameOf?.(block!.props) ?? made?.label ?? t.blocks.unknown.label;
  return { block, made, name };
}
