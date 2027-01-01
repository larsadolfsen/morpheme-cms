import { statSync } from 'node:fs';
import { join } from 'node:path';
import { canBeBuilt } from '../lib/storage/pageBody.mjs';

/** The first parts of the addresses where the build writes the editor and files like `rss.xml`, `sitemap-0.xml` and `_headers`. */
const OF_THE_SITE = /^(editor$|404$|[._])|\.(xml|json|txt)$/;

const isPublicFile = (path) => statSync(join(process.cwd(), 'public', path), { throwIfNoEntry: false })?.isFile() ?? false;

/** Whether the build can write a page at this address: it's not where the site has files of its own, and none of its folders is a file in
 * the site's `public/`. @param {string} path */
export const isBuildable = (path) => {
  const parts = path.split('/').filter(Boolean);
  return (
    canBeBuilt(path) && !OF_THE_SITE.test(parts[0] ?? '') && !parts.some((_part, last) => isPublicFile(join(...parts.slice(0, last + 1))))
  );
};

/** Whether the build can write the page of the tag with this slug. @param {string} slug */
export const isBuildableTag = (slug) => !slug.includes('/') && isBuildable(`/blog/tags/${slug}/`);
