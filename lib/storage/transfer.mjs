import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { documentsFromMarkdown, idMaker } from './markdownImport.mjs';
import { PRIVATE_TYPES } from './storage.mjs';

const WRITER = { kind: 'account', id: 'morpheme-cli' };

/**
 * Writes every document as `<@id>.json`. Private documents stay out unless `includePrivate` is set.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {string} folder
 * @param {{ includePrivate?: boolean }} [options]
 */
export async function exportDocuments(gateway, folder, { includePrivate = false } = {}) {
  const listed = await gateway.list(WRITER, {});
  if (!listed.ok) throw new Error(listed.error.message);
  const documents = listed.value.filter((document) => includePrivate || !PRIVATE_TYPES.has(document['@type']));
  await mkdir(folder, { recursive: true });
  await Promise.all(
    documents.map((document) => writeFile(join(folder, `${document['@id']}.json`), `${JSON.stringify(document, null, 2)}\n`)),
  );
  return documents.length;
}

/** The Markdown files of an import are pages, except those under `blog/`, which are posts.
 * @param {string} file the path of the file below the folder */
const markdownKind = (file) => {
  const [top, ...rest] = file.slice(0, -'.md'.length).split('/');
  if (top === 'blog' && rest.length) return { kind: 'post', slug: rest.join('/') };
  return { kind: 'page', slug: top === 'pages' && rest.length ? rest.join('/') : [top, ...rest].join('/') };
};

/**
 * Saves the documents of a folder in one transaction, and publishes those whose status is `Published`. A JSON file is a
 * document as `morpheme export` writes it, and replaces the one with its `@id`. A Markdown file with front matter becomes a page
 * or a post, its blocks and its media records, all new. Nothing is saved when a Markdown file holds something with no name in
 * the data model.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {string} folder
 * @returns {Promise<{ count: number, notes: string[] }>}
 */
export async function importDocuments(gateway, folder) {
  const files = (await readdir(folder, { recursive: true })).filter((file) => file.endsWith('.json') || file.endsWith('.md'));
  const stored = await Promise.all(
    files.filter((file) => file.endsWith('.json')).map(async (file) => JSON.parse(await readFile(join(folder, file), 'utf8'))),
  );
  const newId = idMaker(new Set(stored.map((document) => document['@id'])));
  const media = new Map();
  const created = [];
  const problems = [];
  const notes = [];
  for (const file of files.filter((each) => each.endsWith('.md'))) {
    const made = documentsFromMarkdown(await readFile(join(folder, file), 'utf8'), { ...markdownKind(file), newId, media });
    created.push(...made.documents);
    problems.push(...made.problems);
    notes.push(...made.notes);
  }
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);
  created.push(...media.values());

  const replaced = await Promise.all(
    stored.map(async (document) => {
      const current = await gateway.get(WRITER, { id: document['@id'] });
      if (!current.ok) throw new Error(current.error.message);
      return { document, openedAt: current.value?.dateModified ?? null };
    }),
  );
  const documents = [...stored, ...created];
  const saved = await gateway.save(WRITER, [...replaced, ...created.map((document) => ({ document, openedAt: null }))]);
  if (!saved.ok) throw new Error(saved.error.message);
  for (const { '@id': id, creativeWorkStatus } of documents) {
    if (creativeWorkStatus !== 'Published') continue;
    const published = await gateway.publish(WRITER, id);
    if (!published.ok) throw new Error(published.error.message);
  }
  return { count: documents.length, notes };
}
