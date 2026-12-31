import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { blockIdsOf, isBlockRow } from '../blocks.mjs';
import { unreadable } from './markdownExport.mjs';
import { documentsFromMarkdown, idMaker, writtenId } from './markdownImport.mjs';
import { ownBlocksOf, placesOf, withOwnBlocks } from './ownBlocks.mjs';
import { writtenIds } from './pageFileIds.mjs';
import { PAGE_TYPES, PRIVATE_FIELDS, PRIVATE_TYPES, withoutPrivate } from './storage.mjs';

export const WRITER = { kind: 'account', id: 'morpheme-cli' };
const VISITOR = { kind: 'visitor', asStored: true };
const SAFE_ID = /^[A-Za-z0-9_-]+$/;
const DRAFT = '.draft.json';

const same = (a, b) => JSON.stringify({ ...a, dateModified: undefined }) === JSON.stringify({ ...b, dateModified: undefined });

/** @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder @param {{ includePrivate?: boolean }} [options] */
export async function exportDocuments(gateway, folder, { includePrivate = false } = {}) {
  const files = [];
  for (const saved of await listOf(gateway, WRITER)) {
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

const refuseCopies = (files) => {
  throw new Error(`Nothing was saved: ${files.join(' and ')} have the same ID. Run the command in a terminal to choose the original.`);
};

/**
 * Which file each written ID belongs to. A file folder has no commits, so a person names the original of files with the same one.
 *
 * @param {{ file: string, text: string }[]} pages @param {(files: string[]) => Promise<string>} askOriginal
 */
async function ownersOf(pages, askOriginal) {
  const holders = new Map();
  for (const { file, text } of pages) for (const id of writtenIds(text)) holders.set(id, (holders.get(id) ?? new Set()).add(file));
  const originals = new Map();
  const owners = new Map();
  for (const [id, held] of holders) {
    const files = [...held].sort();
    const key = files.join('\n');
    if (!originals.has(key)) originals.set(key, files.length > 1 ? await askOriginal(files) : files[0]);
    owners.set(id, originals.get(key));
  }
  return owners;
}

const listOf = async (gateway, reader) => {
  const listed = await gateway.list(reader, {});
  if (!listed.ok) throw new Error(listed.error.message);
  return listed.value;
};

const byId = (documents) => new Map(documents.map((document) => [document['@id'], document]));

/** A document and the blocks of `blocks` it places, also inside one another. @param {Record<string, any>} document @param {{ get: (id: string) => Record<string, any> | undefined }} blocks */
const withPlacedBlocks = (document, blocks) => {
  const found = byId([document]);
  for (const each of found.values())
    for (const id of blockIdsOf(each)) if (!found.has(id) && isBlockRow(blocks.get(id))) found.set(id, blocks.get(id));
  return [...found.values()];
};

/**
 * Gives the documents of an import blocks of their own, one document after the other: `settle` copies each block that a document in
 * the database, or one before it, places.
 *
 * @param {Record<string, any>[]} saved every version of the database's documents
 * @param {{ rowOf: (id: string) => Record<string, any> | undefined, newId: (key: string) => string }} context
 */
function blockSettler(saved, context) {
  let places = placesOf(saved);
  return (versions) => {
    const id = versions[0][0]['@id'];
    const others = places.filter((each) => each.id !== id);
    const own = ownBlocksOf(id, [...others, ...placesOf(versions.flat())]);
    const settled = versions.map((documents) => withOwnBlocks(documents, { ...context, own }));
    places = [...others, ...placesOf(settled.flat())];
    return settled;
  };
}

/** Settles the JSON documents of an import. @param {Map<string, Record<string, any>>} documents @param {Map<string, Record<string, any>>} drafts @param {ReturnType<typeof blockSettler>} settle */
function settleDocuments(documents, drafts, settle) {
  const blocks = new Map(documents);
  const draftBlocks = new Map([...documents, ...drafts]);
  const kept = new Set();
  const left = new Set();
  for (const id of draftBlocks.keys()) {
    const [live, draft] = [documents.get(id), drafts.get(id)];
    if (isBlockRow(live ?? draft) || ![live, draft].some((each) => each && blockIdsOf(each).length)) continue;
    const versions = [live && withPlacedBlocks(live, blocks), draft && withPlacedBlocks(draft, draftBlocks)].filter(Boolean);
    const settled = settle(versions);
    for (const each of versions.flat()) left.add(each['@id']);
    for (const each of settled.flat()) kept.add(each['@id']);
    if (live) for (const each of settled[0]) documents.set(each['@id'], each);
    if (draft) for (const each of settled.at(-1)) if (!same(documents.get(each['@id']) ?? {}, each)) drafts.set(each['@id'], each);
  }
  for (const id of left) if (!kept.has(id)) for (const each of [documents, drafts]) each.delete(id);
}

/**
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage> & { schedule: ReturnType<typeof import('../gateway/schedule.mjs').gatewaySchedule> }} gateway @param {string} folder
 * @param {{ perPage?: boolean, askOriginal?: (files: string[]) => Promise<string> }} [options] askOriginal: which of the files with the same ID is the original; without it such files stop the import. perPage: a Markdown file with a problem is left out and listed in `stay`, the others are saved; without it nothing is saved when any file has a problem
 * @returns {Promise<{ count: number, notes: string[], stay: string[] }>} */
export async function importDocuments(gateway, folder, { perPage = false, askOriginal = refuseCopies } = {}) {
  const files = await readdir(folder, { recursive: true });
  const names = files.filter((name) => name.endsWith('.json') && !name.includes('/'));
  const documents = byId(
    await readDocuments(
      folder,
      names.filter((name) => !name.endsWith(DRAFT)),
    ),
  );
  const drafts = byId(
    await readDocuments(
      folder,
      names.filter((name) => name.endsWith(DRAFT)),
    ),
  );

  const pages = await Promise.all(
    files.filter((name) => name.endsWith('.md')).map(async (file) => ({ file, text: await readFile(join(folder, file), 'utf8') })),
  );
  const owners = await ownersOf(pages, askOriginal);
  const taken = new Set(documents.keys());
  const newId = idMaker(taken, owners);
  const [saved, live] = await Promise.all([listOf(gateway, WRITER), listOf(gateway, VISITOR)]);
  const rows = byId([...live, ...saved]);
  const rowOf = (id) => documents.get(id) ?? rows.get(id);
  const settle = blockSettler([...saved, ...live], { rowOf, newId });
  settleDocuments(documents, drafts, settle);
  let media = new Map();
  const times = [];
  const problems = [];
  const notes = [];
  const stay = [];
  for (const { file, text } of pages) {
    const scratch = new Map(media);
    const pageId = writtenId(text);
    const isPage = (id) => !rowOf(id) || PAGE_TYPES.has(rowOf(id)['@type']);
    const owns = (id) => owners.get(id) === file && !taken.has(id) && (id !== pageId || isPage(id));
    const made = documentsFromMarkdown(text, { ...markdownKind(file), newId, owns, media: scratch });
    const [page] = made.documents;
    const problem = unreadable([...made.documents, ...withPlacedBlocks(page, { get: rowOf }).slice(1)]);
    if (problem) made.problems.push(`${file}: ${problem}`);
    if (perPage && (made.problems.length || made.lost.length)) {
      stay.push(file);
      notes.push(...[...made.problems, ...made.lost].map((reason) => `${file} stays a file: ${reason}`));
      continue;
    }
    media = scratch;
    for (const document of settle([made.documents])[0]) documents.set(document['@id'], document);
    if (page.creativeWorkStatus === 'Draft') times.push({ file, id: page['@id'], publishTime: made.publishTime ?? null });
    problems.push(...made.problems);
    notes.push(...made.notes);
  }
  if (problems.length) throw new Error(`Nothing was saved:\n${problems.join('\n')}`);

  const all = [...documents.values(), ...media.values()];
  await saveAndPublish(gateway, all, [...drafts.values()]);
  for (const { file, id, publishTime } of times) {
    const set = await gateway.schedule.save(WRITER, id, { publishTime });
    if (!set.ok) notes.push(`${file} is a draft without its time to publish: ${set.error.message}`);
  }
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
