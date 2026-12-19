import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PRIVATE_FIELDS, PRIVATE_TYPES } from './storage.mjs';

const WRITER = { kind: 'account', id: 'morpheme-cli' };
const VISITOR = { kind: 'visitor' };
const SAFE_ID = /^[A-Za-z0-9_-]+$/;
const DRAFT = '.draft.json';

const same = (a, b) => JSON.stringify({ ...a, dateModified: undefined }) === JSON.stringify({ ...b, dateModified: undefined });

const withoutPrivateFields = (document) => {
  const kept = { ...document };
  for (const field of PRIVATE_FIELDS[document['@type']] ?? []) delete kept[field];
  return kept;
};

/** @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder @param {{ includePrivate?: boolean }} [options] */
export async function exportDocuments(gateway, folder, { includePrivate = false } = {}) {
  const listed = await gateway.list(WRITER, {});
  if (!listed.ok) throw new Error(listed.error.message);
  const files = [];
  for (const saved of listed.value) {
    if (!includePrivate && PRIVATE_TYPES.has(saved['@type'])) continue;
    const id = saved['@id'];
    if (!SAFE_ID.test(id)) throw new Error(`The id "${id}" can't be a file name`);
    const document = includePrivate ? saved : withoutPrivateFields(saved);
    const live = saved.creativeWorkStatus === 'Published' ? await gateway.get(VISITOR, { id }) : null;
    if (live?.ok && live.value && !same(live.value, saved) && !PRIVATE_FIELDS[saved['@type']]) {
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

/** @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway @param {string} folder */
export async function importDocuments(gateway, folder) {
  const names = (await readdir(folder)).filter((name) => name.endsWith('.json'));
  const stored = await readDocuments(
    folder,
    names.filter((name) => !name.endsWith(DRAFT)),
  );
  const drafts = await readDocuments(
    folder,
    names.filter((name) => name.endsWith(DRAFT)),
  );

  const openedAt = async (document) => {
    const current = await gateway.get(WRITER, { id: document['@id'] });
    if (!current.ok) throw new Error(current.error.message);
    return { document, openedAt: current.value?.dateModified ?? null };
  };
  const saved = await gateway.save(WRITER, await Promise.all(stored.map(openedAt)));
  if (!saved.ok) throw new Error(saved.error.message);
  for (const { '@id': id, creativeWorkStatus } of stored) {
    if (creativeWorkStatus !== 'Published') continue;
    const published = await gateway.publish(WRITER, id);
    if (!published.ok) throw new Error(published.error.message);
  }
  if (drafts.length) {
    const edited = await gateway.save(WRITER, await Promise.all(drafts.map(openedAt)));
    if (!edited.ok) throw new Error(edited.error.message);
  }
  return stored.length;
}
