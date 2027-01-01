import { randomUUID } from 'node:crypto';
import { MEDIA_TYPES } from '../blocks.mjs';
import { cleanCopy } from '../cleanCopy.mjs';
import { encodingFormatOf, FILE_MAX_BYTES, IMAGE_WIDTHS, mediaFile } from '../mediaFile.mjs';
import { slugify } from '../ownList.mjs';
import { idMaker } from '../storage/markdownImport.mjs';
import { comesAlong, PRIVATE_TYPES } from '../storage/storage.mjs';

export const MEDIA_FOLDER = '/media/';
export const TOO_LARGE = 'The file is larger than 10 MB';

const ACCOUNT = { kind: 'account' };

const UPLOADS_AT_ONCE = 4;
const LONGEST_TURN_MS = 10_000;
const LOOK_AGAIN_MS = 20;
/** @type {Set<{ app: string, started: number }>} */
const turns = new Set();

/** @template T @param {string} app @param {() => Promise<T>} upload @returns {Promise<T>} */
async function inTurn(app, upload) {
  const isBusy = (turn) => turn.app === app && turn.started > Date.now() - LONGEST_TURN_MS;
  while ([...turns].filter(isBusy).length >= UPLOADS_AT_ONCE) await new Promise((resolve) => setTimeout(resolve, LOOK_AGAIN_MS));
  for (const turn of turns) if (turn.app === app && !isBusy(turn)) turns.delete(turn);
  const turn = { app, started: Date.now() };
  turns.add(turn);
  try {
    return await upload();
  } finally {
    turns.delete(turn);
  }
}

const refused = (message) => ({ ok: false, error: { code: 'denied', message } });
const mayUpload = (reader) =>
  reader?.kind === 'account' ||
  (reader?.kind === 'app' &&
    !!reader.permissions?.some(({ contract, operations }) => contract === 'media' && operations.includes('upload')));

/** The gateway's own copy of what an app sent, which the app can't change during the upload. Nothing when it's no file. @param {unknown} file */
function appFile(file) {
  try {
    const { name, bytes, ...rest } = structuredClone(file);
    const isFile = typeof name === 'string' && bytes instanceof Uint8Array && !Object.keys(rest).length;
    return isFile ? { name, bytes: new Uint8Array(bytes) } : null;
  } catch {
    return null;
  }
}

/**
 * The smaller sizes sent with an image, without personal information. Nothing when one of them isn't a WebP or JPEG copy of the
 * image, smaller and in the same shape, at a width of its own from `IMAGE_WIDTHS`.
 *
 * @param {Uint8Array[]} sizes @param {{ width?: number, height?: number }} image
 */
function smallerSizes(sizes, { width: fullWidth = 0, height: fullHeight = 0 }) {
  const read = sizes.map((bytes) => ({ bytes, ...mediaFile(bytes) }));
  const fits = ({ extension, width, height }, i) =>
    ['webp', 'jpg'].includes(extension) &&
    IMAGE_WIDTHS.includes(width) &&
    width < fullWidth &&
    Math.abs(height - (width * fullHeight) / fullWidth) <= 1 &&
    read.findIndex((size) => size.width === width) === i;
  if (!read.every(fits)) return null;
  return read.map(({ bytes, extension, width, height }) => ({ bytes: cleanCopy(bytes, extension), extension, width, height }));
}

/**
 * `gateway.media`: every upload of a file. `upload` saves the file, then its media record as a draft, and answers with the record in
 * the gateway's fixed shape. An image or a video is saved without the personal information in the file, and what was sent isn't kept.
 * An image's `sizes` are saved next to it and listed in `encoding`. The files are removed again when the record isn't there, and kept
 * when the storage can't say. An app uploads with the `media` permission alone, which covers the record of what it uploads, and
 * without smaller sizes, four files at a time.
 *
 * @param {Pick<ReturnType<typeof import('./storage.mjs').gatewayStorage>, 'get' | 'save'>} storage
 * @param {import('../storage/mediaFolder.mjs').MediaFiles} files where the site keeps its files
 */
export function gatewayMedia(storage, files) {
  const newId = idMaker(new Set());
  const save = async (reader, file) => {
    const sent = reader.kind === 'app' ? appFile(file) : file;
    if (!sent) return refused('An app uploads a file with only a `name`, and `bytes` as a Uint8Array');
    const { name, bytes, sizes = [] } = sent;
    if ([bytes, ...sizes].some(({ length }) => length > FILE_MAX_BYTES)) return refused(TOO_LARGE);
    const known = mediaFile(bytes);
    if (!known) return refused('A site takes no files of this type');
    const { type, extension, ...size } = known;
    let clean, smaller;
    try {
      clean = type === 'MediaObject' ? bytes : cleanCopy(bytes, extension);
      smaller = smallerSizes(sizes, size);
    } catch {
      return refused('The file can’t be read, so personal information in it can’t be removed');
    }
    if (!smaller) return refused('A smaller size doesn’t fit the image');
    const kept = [];
    const keep = async (path, content) => {
      await files.put(path, content);
      kept.push(path);
    };
    const forget = () => Promise.allSettled(kept.map((path) => files.delete(path)));
    const saver = reader.kind === 'app' ? { ...reader, permissions: [{ contract: 'storage', type, operations: ['save'] }] } : reader;
    try {
      let id, taken;
      do {
        id = newId(randomUUID());
        taken = await storage.get(ACCOUNT, { id });
        if (!taken.ok) return taken;
      } while (taken.value);
      const stem = `${new Date().toISOString().slice(0, 7).replace('-', '/')}/${slugify(name.replace(/\.[^.]*$/, '')).slice(0, 80) || 'file'}-${id}`;
      const path = `${stem}.${extension}`;
      const encoding = [];
      try {
        await keep(path, clean);
        for (const { bytes: content, extension: ending, ...shown } of smaller) {
          const at = `${stem}-${shown.width}.${ending}`;
          await keep(at, content);
          encoding.push({ '@type': 'ImageObject', contentUrl: `${MEDIA_FOLDER}${at}`, ...shown });
        }
      } catch (error) {
        await forget();
        throw error;
      }
      const document = {
        '@type': type,
        '@id': id,
        creativeWorkStatus: 'Draft',
        contentUrl: `${MEDIA_FOLDER}${path}`,
        ...size,
        ...(encoding.length && { encoding }),
      };
      const saved = await storage.save(saver, [{ document, openedAt: null }]);
      if (saved.ok) return { ok: true, value: saved.value[0] };
      const stored = await storage.get(ACCOUNT, { id });
      if (stored.value?.contentUrl === document.contentUrl) return stored;
      if (stored.ok) await forget();
      return { ok: false, error: { code: 'failed', message: saved.error.message } };
    } catch (error) {
      return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
    }
  };

  return {
    /**
     * @param {import('./storage.mjs').Reader | undefined} reader
     * @param {{ name: string, bytes: Uint8Array, sizes?: Uint8Array[] }} file `sizes` are smaller copies of an image
     * @returns {Promise<import('./storage.mjs').GatewayResult>}
     */
    async upload(reader, file) {
      if (!mayUpload(reader)) return refused(`${reader?.kind ?? 'No reader'} may not upload`);
      return reader.kind === 'app' ? inTurn(reader.id, () => save(reader, file)) : save(reader, file);
    },
  };
}

const PUBLIC_FILE = /^\/media\/(\d{4}\/\d\d\/[a-z0-9-]+\.([a-z0-9]+))$/;
const OWN_FILE = /^\/media\/\d{4}\/\d\d\/[a-z0-9-]+?-([a-z][a-z0-9]*)(?:-\d+)?\.[a-z0-9]+$/;

const addressesOf = ({ '@id': id, contentUrl, encoding }) =>
  [contentUrl, ...[encoding].flat().map((size) => size?.contentUrl)].filter((address) => OWN_FILE.exec(address)?.[1] === id);

/**
 * The versions of other documents that use a media record or its file. For a block, a copy or another media record it's what places
 * it. A block that nothing places uses nothing, unless it's archived and can be restored. A promotion counts by itself. A change set
 * only lists the record, and a private document that only has the address in its text doesn't use it.
 *
 * @param {Pick<ReturnType<typeof import('../storage/storage.mjs').openStorage>, 'versions'>} uses everywhere the site keeps documents
 * @param {Record<string, any>} record
 * @param {Map<string, Awaited<ReturnType<typeof uses.versions>>>} [known] the users found so far, by `@id`
 * @returns {ReturnType<typeof uses.versions>}
 */
export async function usersOf(uses, record, known = new Map()) {
  const id = record['@id'];
  const reference = `"@id":"${id}"`;
  const users = [];
  known.set(id, users);
  const found = (await uses.versions([reference, `{#${id}}`, ...addressesOf(record)]))
    .filter(({ document }) => document['@id'] !== id && document['@type'] !== 'UpdateAction')
    .filter(({ document }) => !PRIVATE_TYPES.has(document['@type']) || JSON.stringify(document).includes(reference));
  for (const version of found) {
    const { state, document } = version;
    if (!document.blockType && !comesAlong(document['@type'])) users.push(version);
    else {
      const placing = known.get(document['@id']) ?? (await usersOf(uses, document, known));
      const isBlock = document.blockType || document['@type'] === 'ItemList';
      const isLeftOver = isBlock && state !== 'archived' && document.creativeWorkStatus !== 'Archived';
      users.push(...(placing.length || isLeftOver ? placing : [version]));
    }
  }
  return users;
}

/**
 * What a delete for good of a media record does first: it removes the record's file and its smaller sizes, or fails while another
 * document uses them. Only a file that was saved for this record, which has its `@id` in the name.
 *
 * @param {Pick<import('../storage/mediaFolder.mjs').MediaFiles, 'delete'>} files
 * @param {Pick<ReturnType<typeof import('../storage/storage.mjs').openStorage>, 'versions'>} uses everywhere the site keeps documents
 */
export const removesFiles =
  (files, uses) =>
  /** @param {Record<string, any>} record */
  async (record) => {
    const addresses = addressesOf(record);
    if (!MEDIA_TYPES.includes(record['@type']) || !addresses.length) return;
    const users = (await usersOf(uses, record)).map(({ document }) => document['@id']);
    if (users.length) throw new Error(`${record['@id']} is used by ${[...new Set(users)].join(', ')}`);
    const answers = await Promise.allSettled(addresses.map((address) => files.delete(PUBLIC_FILE.exec(address)[1])));
    const failed = answers.find((answer) => answer.status === 'rejected');
    if (failed) throw failed.reason;
  };

/** @typedef {{ body: ReadableStream | null, size: number, etag: string, range?: { offset: number, length: number } }} ReadFile no `body` when the part asked for is outside the file */
/** @typedef {{ read: (path: string, headers?: Headers) => Promise<ReadFile | null> }} ReadFiles */

/**
 * The file at the address of a request, for a file storage without public addresses. Only the address of an uploaded file opens one. A
 * file never changes at its address, so a browser keeps it.
 *
 * @param {ReadFiles} files @param {Request} request @returns {Promise<Response | null>}
 */
export async function servedFile(files, request) {
  const [, path, extension] = PUBLIC_FILE.exec(new URL(request.url).pathname) ?? [];
  const type = extension && encodingFormatOf(extension);
  if (!type) return null;
  const head = request.method === 'HEAD';
  const file = await files.read(path, head ? undefined : request.headers);
  if (!file) return null;
  const { body, size, etag, range } = file;
  if (!body) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  const headers = new Headers({
    'accept-ranges': 'bytes',
    'cache-control': 'public, max-age=31536000, immutable',
    'content-type': type,
    etag,
  });
  const known = request.headers.get('if-none-match')?.includes(etag);
  if (known || head) {
    await body.cancel();
    if (known) return new Response(null, { status: 304, headers });
    headers.set('content-length', String(size));
    return new Response(null, { headers });
  }
  if (!range || range.length === size) return new Response(body, { headers });
  headers.set('content-range', `bytes ${range.offset}-${range.offset + range.length - 1}/${size}`);
  return new Response(body, { status: 206, headers });
}
