import { statSync } from 'node:fs';
import { join } from 'node:path';
import { canBeBuilt } from '../lib/storage/pageBody.mjs';

const isPublicFile = (path) => statSync(join(process.cwd(), 'public', path), { throwIfNoEntry: false })?.isFile() ?? false;

/** Whether the build can write a page at this address: none of its folders is a file in the site's `public/`. @param {string} path */
export const isBuildable = (path) => {
  const parts = path.split('/').filter(Boolean);
  return canBeBuilt(path) && !parts.some((_part, last) => isPublicFile(join(...parts.slice(0, last + 1))));
};

/** Whether the build can write the page of the tag with this slug. @param {string} slug */
export const isBuildableTag = (slug) => !slug.includes('/') && isBuildable(`/blog/tags/${slug}/`);
