import { cropOf } from '../../../lib/crop.mjs';
import { isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { wholeImage } from '../../imageAlt.mjs';
import { shownAt } from '../../images';
import { t } from '../../i18n';
import { chooseVersion } from './chooseVersion';
import { mergeEdits } from './mergeEdits.mjs';
import { unitsOf } from './pageText.mjs';

type Row = Record<string, any>;

/** What a person typed in a page together with what someone else saved of it, or null when they choose to merge nothing. */
export function mergeSaves(before: Row, mine: Row, theirs: Row, rows: Map<string, Row>) {
  const lookOf = (use?: Row) => {
    if (!use) return;
    const { contentUrl: src, description: alt, decorative, crop } = wholeImage(use, rows.get(use['@id']));
    return { src, alt, decorative, crop: cropOf(crop) };
  };
  const asStored = ({ image, ...edits }: Row) => {
    const look = JSON.stringify(lookOf(image));
    return { ...edits, image: [theirs.image, before.image].find((each) => JSON.stringify(lookOf(each)) === look) ?? image };
  };
  const post = theirs['@type'] === 'BlogPosting';
  return mergeEdits(
    { before: asStored(before), mine: asStored(mine), theirs },
    (text) => unitsOf(text, (id) => isHeldRow(rows.get(id))),
    chooseVersion(post, (use) => {
      const { src, alt, crop } = lookOf(use) ?? {};
      return src ? { image: { src: shownAt(src), crop }, text: alt || t.forms.merge.noAlt } : { text: '' };
    }),
  );
}
