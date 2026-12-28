import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { line } from './scheduled.mjs';
import { published } from './versions.mjs';

const FILES_FOLDERS = ['public/filer', 'public/files'];

const isDirectory = (path) => statSync(path, { throwIfNoEntry: false })?.isDirectory() ?? false;
const readText = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
};
const frontMatter = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
const field = (fm, name) => fm.match(line(name))?.[1].trim() ?? '';

const markdown = (dir) => {
  try {
    return readdirSync(dir, { recursive: true, encoding: 'utf8' })
      .map((f) => f.replaceAll('\\', '/'))
      .filter((f) => f.endsWith('.md'));
  } catch {
    return [];
  }
};

/**
 * @param {string} [root] The site's root.
 * @param {{ pages?: string }} [folders] The site's folders (config.folders); the pages' folder is `pages`.
 * @returns {{ dirs: string[]; pageAddresses: string[]; contactText: string }}
 */
export function detectFacts(root = process.cwd(), folders = {}) {
  const pagesFolder = join(root, folders.pages ?? 'src/content/pages');
  const pages = markdown(pagesFolder)
    .map((f) => {
      const text = readText(join(pagesFolder, f));
      return { address: field(frontMatter(text), 'path') || `/${f.slice(0, -3)}/`, text };
    })
    .filter(({ text }) => published(text));

  let contact = '';
  try {
    const standard = JSON.parse(readText(join(root, 'src/data/standard-pages.json')));
    if (typeof standard?.contact === 'string') contact = standard.contact;
  } catch {}

  return {
    dirs: FILES_FOLDERS.filter((d) => isDirectory(join(root, d))),
    pageAddresses: pages.map((p) => p.address),
    contactText: contact ? (pages.find((p) => p.address === contact)?.text ?? '') : '',
  };
}
