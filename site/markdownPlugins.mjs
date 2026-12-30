import { rehypeChecklist } from '@morphemecms/cms/lib/rehype-checklist.mjs';
import { rehypeEmphasize } from '@morphemecms/cms/lib/rehype-emphasize.mjs';
import { rehypeSanitize } from '@morphemecms/cms/lib/rehype-sanitize.mjs';
import { remarkBlockLabels } from '@morphemecms/cms/lib/remark-block-label.mjs';
import { remarkChecklists } from '@morphemecms/cms/lib/remark-checklist.mjs';
import { remarkListHeads } from '@morphemecms/cms/lib/remark-list-head.mjs';
import { rehypeAlign } from '@morphemecms/cms/lib/text-align.mjs';
import { rehypeVideo } from '@morphemecms/cms/lib/video.mjs';
import { rehypeAutoLinks } from './autolinks.mjs';
import { rehypeResponsiveImages } from './images.mjs';

export const remarkPlugins = [remarkChecklists, remarkListHeads, remarkBlockLabels];

/** The rehype plugins of a page's text, the one list a build and a Worker both draw from.
 * @param {{ digest?: string, play?: string | null, check?: string | null }} [options] `digest`: what the links depend on, for the build's cache; `play` and `check`: the theme's
 * play button and check mark */
export const rehypePlugins = ({ digest, play, check } = {}) => [
  rehypeSanitize,
  rehypeEmphasize,
  [rehypeChecklist, { check }],
  rehypeAlign,
  [rehypeResponsiveImages, { sizes: '(min-width: 800px) 720px, calc(100vw - 40px)' }],
  [rehypeAutoLinks, { digest }],
  [rehypeVideo, { play }],
];
