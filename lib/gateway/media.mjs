import { randomUUID } from 'node:crypto';
import { cleanCopy } from '../cleanCopy.mjs';
import { encodingFormatOf, mediaFile } from '../mediaFile.mjs';
import { slugify } from '../ownList.mjs';
import { idMaker } from '../storage/markdownImport.mjs';

export const MEDIA_FOLDER = '/media/';
export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const ORIGINALS = 'originals/';
export const TOO_LARGE = 'The file is larger than 10 MB';
export const IMAGE_WIDTHS = [160, 480, 800, 1200, 2000];

const refused = (message) => ({ ok: false, error: { code: 'denied', message } });

/**
 * The smaller sizes sent with an image, without personal information. Nothing when one of them isn't a WebP copy of the image,
 * smaller and in the same shape, at a width of its own from `IMAGE_WIDTHS`.
 *
 * @param {Uint8Array[]} sizes @param {{ width?: number, height?: number }} image
 */
function smallerSizes(sizes, { width: fullWidth = 0, height: fullHeight = 0 }) {
  const read = sizes.map((bytes) => ({ bytes, ...mediaFile(bytes) }));
  const fits = ({ extension, width, height }, i) =>
    extension === 'webp' &&
    IMAGE_WIDTHS.includes(width) &&
    width < fullWidth &&
    Math.abs(height - (width * fullHeight) / fullWidth) <= 1 &&
    read.findIndex((size) => size.width === width) === i;
  if (!read.every(fits)) return null;
  return read.map(({ bytes, width, height }) => ({ bytes: cleanCopy(bytes, 'webp'), width, height }));
}

/**
 * `gateway.media`: every upload of a file. `upload` saves the file, then its media record as a draft, and answers with the record in
 * the gateway's fixed shape. An image or a video is saved twice: the original as it was sent, in `ORIGINALS`, and the copy visitors get,
 * which `contentUrl` is the address of. An image's `sizes` are saved next to that copy and listed in `encoding`. The files are removed
 * again when the record isn't there, and kept when the storage can't say.
 *
 * @param {Pick<ReturnType<typeof import('./storage.mjs').gatewayStorage>, 'get' | 'save'>} storage
 * @param {import('../storage/mediaFolder.mjs').MediaFiles} files where the site keeps its files
 */
export function gatewayMedia(storage, files) {
  const newId = idMaker(new Set());
  return {
    /**
     * @param {import('./storage.mjs').Reader | undefined} reader
     * @param {{ name: string, bytes: Uint8Array, sizes?: Uint8Array[] }} file `sizes` are smaller copies of an image
     * @returns {Promise<import('./storage.mjs').GatewayResult>}
     */
    async upload(reader, { name, bytes, sizes = [] }) {
      if (reader?.kind !== 'account') return refused(`${reader?.kind ?? 'No reader'} may not upload`);
      if ([bytes, ...sizes].some(({ length }) => length > FILE_MAX_BYTES)) return refused(TOO_LARGE);
      const file = mediaFile(bytes);
      if (!file) return refused('A site takes no files of this type');
      const { type, extension, ...size } = file;
      let copy, smaller;
      try {
        copy = type !== 'MediaObject' && cleanCopy(bytes, extension);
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
      try {
        let id, taken;
        do {
          id = newId(randomUUID());
          taken = await storage.get(reader, { id });
          if (!taken.ok) return taken;
        } while (taken.value);
        const stem = `${new Date().toISOString().slice(0, 7).replace('-', '/')}/${slugify(name.replace(/\.[^.]*$/, '')).slice(0, 80) || 'file'}-${id}`;
        const path = `${stem}.${extension}`;
        const encoding = [];
        try {
          if (copy) await keep(`${ORIGINALS}${path}`, bytes);
          await keep(path, copy || bytes);
          for (const { bytes: content, ...shown } of smaller) {
            const at = `${stem}-${shown.width}.webp`;
            await keep(at, content);
            encoding.push({ '@type': 'ImageObject', contentUrl: `${MEDIA_FOLDER}${at}`, ...shown });
          }
        } catch (error) {
          await forget();
          throw error;
        }
        const document = { '@type': type, '@id': id, contentUrl: `${MEDIA_FOLDER}${path}`, ...size, ...(encoding.length && { encoding }) };
        const saved = await storage.save(reader, [{ document, openedAt: null }]);
        if (saved.ok) return { ok: true, value: saved.value[0] };
        const stored = await storage.get(reader, { id });
        if (stored.value?.contentUrl === document.contentUrl) return stored;
        if (stored.ok) await forget();
        return { ok: false, error: { code: 'failed', message: saved.error.message } };
      } catch (error) {
        return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
      }
    },
  };
}

const PUBLIC_FILE = /^\/media\/(\d{4}\/\d\d\/[a-z0-9-]+\.([a-z0-9]+))$/;

/**
 * What a delete for good of a media record does first: it removes the record's file and its smaller sizes. Only a file that was saved
 * for this record, which has its `@id` in the name.
 *
 * @param {Pick<import('../storage/mediaFolder.mjs').MediaFiles, 'delete'>} files
 */
export const removesFiles =
  (files) =>
  /** @param {Record<string, any>} record */
  async ({ '@id': id, contentUrl, encoding = [] }) => {
    const paths = [contentUrl, ...encoding.map((size) => size.contentUrl)].map((address) => PUBLIC_FILE.exec(address)?.[1]);
    const own = paths.filter((path) => path?.replace(/(-\d+)?\.\w+$/, '').endsWith(`-${id}`));
    await Promise.all(own.map((path) => files.delete(path)));
  };

/** @typedef {{ body: ReadableStream | null, size: number, etag: string, range?: { offset: number, length: number } }} ReadFile no `body` when the part asked for is outside the file */
/** @typedef {{ read: (path: string, headers?: Headers) => Promise<ReadFile | null> }} ReadFiles */

/**
 * The file at the address of a request, for a file storage without public addresses. Only the address of a file for visitors opens
 * one, so an original never does. A file never changes at its address, so a browser keeps it.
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
