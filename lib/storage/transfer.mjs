import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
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

/**
 * Saves the JSON documents of a folder in one transaction, and publishes those whose status is `Published`.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {string} folder
 */
export async function importDocuments(gateway, folder) {
  const files = (await readdir(folder)).filter((file) => file.endsWith('.json'));
  const documents = await Promise.all(files.map(async (file) => JSON.parse(await readFile(join(folder, file), 'utf8'))));
  const changes = await Promise.all(
    documents.map(async (document) => {
      const current = await gateway.get(WRITER, { id: document['@id'] });
      if (!current.ok) throw new Error(current.error.message);
      return { document, openedAt: current.value?.dateModified ?? null };
    }),
  );
  const saved = await gateway.save(WRITER, changes);
  if (!saved.ok) throw new Error(saved.error.message);
  for (const { '@id': id, creativeWorkStatus } of documents) {
    if (creativeWorkStatus !== 'Published') continue;
    const published = await gateway.publish(WRITER, id);
    if (!published.ok) throw new Error(published.error.message);
  }
  return documents.length;
}
