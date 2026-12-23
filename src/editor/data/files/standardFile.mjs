import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';

const slugOf = (path, folder) => path.slice(folder.length + 1).replace(/(\/index)?\.(md|json)$/, '');

export function standardFileOf(files, settings, folder, key) {
  let address;
  try {
    address = JSON.parse(files.find((f) => f.path === settings)?.text ?? '{}')[key];
  } catch {
    return undefined;
  }
  if (!address) return undefined;
  return files.find((f) => {
    if (!f.path.startsWith(`${folder}/`) || !f.path.endsWith('.md')) return false;
    return String(readFields(splitFrontmatter(f.text).yaml).path ?? `/${slugOf(f.path, folder)}/`) === address;
  })?.path;
}
