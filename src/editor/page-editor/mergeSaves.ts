import { blockIdsOf } from '../../../lib/blocks.mjs';
import { cropOf } from '../../../lib/crop.mjs';
import { isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { contentOf } from '../../../lib/storage/pageFileBlocks.mjs';
import { wholeImage } from '../../imageAlt.mjs';
import { shownAt } from '../../images';
import { t } from '../../i18n';
import { chooseBlock, chooseVersion } from './chooseVersion';
import { mergeBlock, mergeEdits } from './mergeEdits.mjs';
import { changedIn } from './newRows.mjs';
import { unitsOf } from './pageText.mjs';

type Row = Record<string, any>;
type Rows = Map<string, Row>;

/** What a person changed in a page and its blocks together with what someone else saved of it, or null when they choose to merge nothing.
 * `rows` are the blocks and media of each version. */
export async function mergeSaves(before: Row, mine: Row, theirs: Row, rows: { before: Rows; mine: Rows; theirs: Rows }) {
  const all = new Map([...rows.mine, ...rows.theirs]);
  const lookOf = (use?: Row) => {
    if (!use) return;
    const { contentUrl: src, description: alt, decorative, crop } = wholeImage(use, all.get(use['@id']));
    return { src, alt, decorative, crop: cropOf(crop) };
  };
  const asStored = ({ image, ...edits }: Row) => {
    const look = JSON.stringify(lookOf(image));
    return { ...edits, image: [theirs.image, before.image].find((each) => JSON.stringify(lookOf(each)) === look) ?? image };
  };
  const post = theirs['@type'] === 'BlogPosting';
  const changed: Record<string, string[]> = {
    before: [],
    mine: changedIn(mine, rows.mine, rows.before),
    theirs: changedIn(theirs, rows.theirs, rows.before),
  };
  const merged = await mergeEdits(
    { before: asStored(before), mine: asStored(mine), theirs },
    (text, version) => {
      const units = unitsOf(text, (id) => isHeldRow(all.get(id)));
      return units.map((unit) => ({ ...unit, isChanged: changed[version].includes(blockIdsOf({ text: unit.source })[0]) }));
    },
    chooseVersion(post, (use) => {
      const { src, alt, crop } = lookOf(use) ?? {};
      return src ? { image: { src: shownAt(src), crop }, text: alt || t.forms.merge.noAlt } : { text: '' };
    }),
  );
  if (!merged) return null;
  for (const id of blockIdsOf(merged).filter((id) => changed.mine.includes(id))) {
    const own = rows.mine.get(id)!;
    const other = rows.theirs.get(id);
    if (!other || !changed.theirs.includes(id)) {
      all.set(id, own);
      continue;
    }
    const mergedAs = (wins: 'mine' | 'theirs') => mergeBlock(contentOf(rows.before.get(id)), contentOf(own), contentOf(other), wins);
    const [kept, given] = [mergedAs('mine'), mergedAs('theirs')];
    const side = JSON.stringify(kept) === JSON.stringify(given) ? 'mine' : await chooseBlock(post, kept, given, all);
    if (!side) return null;
    all.set(id, side === 'mine' ? kept : given);
  }
  return { edits: merged, rows: all };
}
