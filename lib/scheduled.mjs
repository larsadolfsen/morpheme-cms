import { stateOf } from './status.mjs';

const FENCE = /^---\r?\n([\s\S]*?)\r?\n---/;
/** A front matter line and its value. A line starts where YAML starts one: after a line feed, not after U+2028 or U+2029, where `^` starts one too.
 * @param {string} name */
export const line = (name) => new RegExp(`(?<![^\\n])${name}: *"?([^"\\r\\n]*)"?\\r?\\n?`);

export const KINDS = [
  { dir: 'src/content/blog', name: 'blog post' },
  { dir: 'src/content/pages', name: 'page' },
];

export function scheduleOf(text) {
  const yaml = text.match(FENCE)?.[1] ?? '';
  return { status: yaml.match(line('status'))?.[1], publishAt: yaml.match(line('publishAt'))?.[1] };
}

export const isDue = (publishAt, now = Date.now()) => stateOf({ status: 'scheduled', publishAt }, now) === 'published';

export function published(text) {
  const yaml = text.match(FENCE)?.[1] ?? '';
  const rest = `${yaml}\n`.replace(line('status'), '').replace(line('publishAt'), '').replace(/\n$/, '');
  return text.replace(FENCE, `---\n${rest}\n---`);
}

export function nameOf(path, translate = (text) => text) {
  const kind = KINDS.find((k) => path.startsWith(`${k.dir}/`));
  return `${kind ? translate(kind.name) : 'file'} "${path.slice((kind?.dir.length ?? -1) + 1).replace(/(\/index)?\.md$/, '')}"`;
}
