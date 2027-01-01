import { BLOCK_LINE } from '../../../lib/blocks.mjs';
import { plainOf } from '../../../lib/changeTo.mjs';
import { choose } from '../../ask';
import { t } from '../../i18n';
import { shortDate } from '../../when';
import type { Crop } from '../../../lib/crop.mjs';
import type { mergeEdits } from './mergeEdits.mjs';

const say = t.forms.merge;

type Choose = Parameters<typeof mergeEdits>[2];
type Shown = { text: string; image?: { src: string; crop?: Crop } };

const sourceOf = (parts: string[]) => parts.join('\n\n').replace(BLOCK_LINE, t.app.block);
const plain = (source: string) => plainOf(source.replace(/^#+ /gm, ''));

/** Shows both versions of what two people changed on the same page, and asks which one to keep. `imageOf` gives what to show for an
 * image a page uses. */
export const chooseVersion =
  (post: boolean, imageOf: (use: Record<string, any> | undefined) => Shown): Choose =>
  async (field, ...versions) => {
    const show = (version: any): Shown => {
      if (field === 'image') return imageOf(version);
      if (field === 'datePublished') return { text: version ? shortDate(version.slice(0, 10)) : '' };
      if (field === 'name') return { text: version ?? '' };
      const [own, other] = versions.map(sourceOf);
      return { text: plain(own) === plain(other) ? sourceOf(version) : plain(sourceOf(version)) };
    };
    const [mine, theirs] = versions.map(show);
    const answer = await choose({
      title: say.title[field],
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
  };
