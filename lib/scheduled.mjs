// The folders of pages and blog posts, how a file is named in a commit, and whether a waiting version's time has come.
// No dependencies, so the Worker can use it.
import { isOver } from './notice.mjs';

/** The folders with pages and posts, and what one is called in a commit (English: the Worker translates it, worker/publish.js). */
export const KINDS = [
  { dir: 'src/content/blog', name: 'blog post' },
  { dir: 'src/content/pages', name: 'page' },
];

/** Whether a Scheduled page or post with this time is to be published at `now`. */
export const isDue = (publishAt, now = Date.now()) => isOver(String(publishAt ?? ''), now);

/** A file as a commit names it: `blog post "x"`. `translate` writes the kind's name in the site's language. */
export function nameOf(path, translate = (text) => text) {
  const kind = KINDS.find((k) => path.startsWith(`${k.dir}/`));
  return `${kind ? translate(kind.name) : 'file'} "${path.slice((kind?.dir.length ?? -1) + 1).replace(/(\/index)?\.md$/, '')}"`;
}
