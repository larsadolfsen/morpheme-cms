import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { documentsFromMarkdown, idMaker, inOwnerOrder, writtenIds } from './markdownImport.mjs';
import { PRIVATE_FIELDS, PRIVATE_TYPES, withoutPrivate } from './storage.mjs';

export const WRITER = { kind: 'account', id: 'morpheme-cli' };
const VISITOR = { kind: 'visitor', asStored: true };
const SAFE_ID = /^[A-Za-z0-9_-]+$/;
const DRAFT = '.draft.json';

const same = (a, b) => JSON.stringify({ ...a, dateModified: undefined }) === JSON.stringify({ ...b, dateModified: undefined });

/** @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder @param {{ includePrivate?: boolean }} [options] */
export async function exportDocuments(gateway, folder, { includePrivate = false } = {}) {
  const listed = await gateway.list(WRITER, {});
  if (!listed.ok) throw new Error(listed.error.message);
  const files = [];
  for (const saved of listed.value) {
    if (!includePrivate && PRIVATE_TYPES.has(saved['@type'])) continue;
    const id = saved['@id'];
    if (!SAFE_ID.test(id)) throw new Error(`The id "${id}" can't be a file name`);
    const document = includePrivate ? saved : withoutPrivate(saved);
    const live = await gateway.get(VISITOR, { id });
    if (live.ok && live.value && !same(live.value, saved) && !PRIVATE_FIELDS[saved['@type']]) {
      files.push([`${id}.json`, live.value], [`${id}${DRAFT}`, document]);
    } else {
      files.push([`${id}.json`, document]);
    }
  }
  await mkdir(folder, { recursive: true });
  for (const [name, document] of files) await writeFile(join(folder, name), `${JSON.stringify(document, null, 2)}\n`);
  return files.filter(([name]) => !name.endsWith(DRAFT)).length;
}

const readDocuments = (folder, names) =>
  Promise.all(
    names.map(async (name) => {
      const text = await readFile(join(folder, name), 'utf8');
      let document;
      try {
        document = JSON.parse(text);
      } catch (error) {
        throw new Error(`${name} is not valid JSON: ${error.message}`);
      }
      if (typeof document?.['@id'] !== 'string' || typeof document['@type'] !== 'string') throw new Error(`${name} has no @id and @type`);
      return document;
    }),
  );

const markdownKind = (file) => {
  const [top, ...rest] = file.slice(0, -'.md'.length).split('/');
  if (top === 'blog' && rest.length) return { kind: 'post', slug: rest.join('/') };
  return { kind: 'page', slug: top === 'pages' && rest.length ? rest.join('/') : [top, ...rest].join('/') };
};

/**
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder
 * @param {{ perPage?: boolean }} [options] perPage: a Markdown file with a problem is left out and listed in `stay`, the others are saved; without it nothing is saved when any file has a problem
 * @returns {Promise<{ count: number, notes: string[], stay: string[] }>} */
export async function importDocuments(gateway, folder, { perPage = false } = {}) {
  const files = await readdir(folder, { recursive: true });
  const names = files.filter((name) => name.endsWith('.json') && !name.includes('/'));
  const stored = await readDocuments(
    folder,
    names.filter((name) => !name.endsWith(DRAFT)),
  );
  const drafts = await readDocuments(
    folder,
    names.filter((name) => name.endsWith(DRAFT)),
  );

  const newId = idMaker(new Set(stored.map((document) => document['@id'])));
  let media = new Map();
  const created = [];
  const problems = [];
  const notes = [];
  const stay = [];
  const markdown = await Promise.all(
    files
      .filter((name) => name.endsWith('.md'))
      .map(async (file) => {
        const text = await readFile(join(folder, file), 'utf8');
        return { path: file, ...markdownKind(file), text, ids: writtenIds(text) };
      }),
  );
  for (const { path: file, kind, slug, text } of inOwnerOrder(markdown)) {
    const scratch = new Map(media);
    const made = documentsFromMarkdown(text, { kind, slug, newId, media: scratch });
    if (perPage && (made.problems.length || made.lost.length)) {
      stay.push(file);
      notes.push(...[...made.problems, ...made.lost].map((reason) => `${file} stays a file: ${reason}`));
      continue;
    }
    media = scratch;
    created.push(...made.documents);
    problems.push(...made.problems);
    notes.push(...made.notes);
  }
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);
  created.push(...media.values());

  const all = [...stored, ...created];
  await saveAndPublish(gateway, all, drafts);
  return { count: all.length, notes, stay };
}

/**
 * Saves each document over what is stored (a new one as new), publishes the ones that are `Published`, and then saves the drafts
 * of published documents.
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {Record<string, any>[]} documents @param {Record<string, any>[]} [drafts]
 */
export async function saveAndPublish(gateway, documents, drafts = []) {
  const openedAt = async (document) => {
    const current = await gateway.get(WRITER, { id: document['@id'] });
    if (!current.ok) throw new Error(current.error.message);
    return { document, openedAt: current.value?.dateModified ?? null };
  };
  const saved = await gateway.save(WRITER, await Promise.all(documents.map(openedAt)));
  if (!saved.ok) throw new Error(saved.error.message);
  for (const { '@id': id, creativeWorkStatus } of documents) {
    if (creativeWorkStatus !== 'Published') continue;
    const published = await gateway.publish(WRITER, id);
    if (!published.ok) throw new Error(published.error.message);
  }
  if (drafts.length) {
    const edited = await gateway.save(WRITER, await Promise.all(drafts.map(openedAt)));
    if (!edited.ok) throw new Error(edited.error.message);
  }
}
