import { BLOCK_LINE } from '../../../lib/blocks.mjs';
import { plainOf } from '../../../lib/changeTo.mjs';
import { eyebrowText } from '../../../lib/eyebrow.mjs';
import { MARKER_TAG } from '../../../lib/section-marker.mjs';
import { choose, type Picture } from '../../ask';
import { t } from '../../i18n';
import { shortDate } from '../../when';
import { blockLines } from './blockLines.mjs';
import type { mergeEdits } from './mergeEdits.mjs';
import { shownBlockOf } from './shownBlock';

const say = t.forms.merge;

type Choose = Parameters<typeof mergeEdits>[2];
type Shown = { text: string; image?: Picture };
type Row = Record<string, any>;

const inParagraphs = (text: string) => text.replace(/\n+/g, '\n\n');
const sourceOf = (parts: string[]) =>
  inParagraphs(
    parts
      .map((part) => eyebrowText(part) ?? part)
      .join('\n')
      .replace(BLOCK_LINE, t.app.block),
  );
const HIDDEN = new RegExp(`${MARKER_TAG}|^#+ |&#x20;`, 'gm');
const plain = (source: string) => inParagraphs(plainOf(source.replace(HIDDEN, '')));

async function askVersion(title: string, post: boolean, mine: Shown, theirs: Shown) {
  const answer = await choose({
    title,
    text: say.text(post),
    notes: [
      { title: say.mine, ...mine, text: mine.text || say.removed },
      { title: say.theirs, ...theirs, text: theirs.text || say.removed },
    ],
    input: {
      label: say.keep,
      value: '',
      options: [
        { value: 'mine', label: say.mine },
        { value: 'theirs', label: say.theirs },
      ],
    },
    choices: [{ value: 'save', label: t.common.save }],
  });
  return (answer?.text as 'mine' | 'theirs' | undefined) ?? null;
}

/** Asks which version of a block to keep, after two people changed the same thing in it. */
export function chooseBlock(post: boolean, mine: Row, theirs: Row, rows: Map<string, Row>) {
  const [own, other] = [mine, theirs].map((row) => shownBlockOf(row, rows));
  const show = (a: Row, b: Row) => ({ text: inParagraphs(blockLines(own.made?.fields ?? [], a, b).join('\n')) || own.name });
  return askVersion(say.blockTitle(own.name), post, show(own.block!.props, other.block!.props), show(other.block!.props, own.block!.props));
}

/** Shows both versions of what two people changed on the same page, and asks which one to keep. `imageOf` gives what to show for an
 * image a page uses. */
export const chooseVersion =
  (post: boolean, imageOf: (use: Record<string, any> | undefined) => Shown): Choose =>
  async (field, ...versions) => {
    const show = (version: any): Shown => {
      if (field === 'image') return imageOf(version);
      if (field === 'datePublished') return { text: version ? shortDate(version.slice(0, 10)) : '' };
      if (field === 'name' || field === 'description') return { text: version ?? '' };
      const [own, other] = versions.map(sourceOf);
      return { text: plain(own) === plain(other) ? sourceOf(version) : plain(sourceOf(version)) };
    };
    const [mine, theirs] = versions.map(show);
    return askVersion(say.title[field], post, mine, theirs);
  };
