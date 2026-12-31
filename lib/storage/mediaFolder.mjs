import { mkdir, open, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';

/** @typedef {{ put: (path: string, bytes: Uint8Array) => Promise<void>, delete: (path: string) => Promise<void> }} MediaFiles `put` never writes over a file that is there. */

const PART = /^bytes=(?:(\d+)-(\d*)|-(\d+))$/;

/** The part of a file a `range` header asks for, or the whole file. @param {string | null | undefined} header @param {number} size */
function partOf(header, size) {
  const [, from, to, last] = PART.exec(header ?? '') ?? [];
  const offset = Number(from ?? Math.max(0, size - Number(last ?? size)));
  return { offset, length: Math.min(to ? Number(to) + 1 : size, size) - offset };
}

/** The site's media files in a folder on the disk. @param {string} folder @returns {MediaFiles & import('../gateway/media.mjs').ReadFiles} */
export const mediaFolder = (folder) => ({
  async put(path, bytes) {
    const file = join(folder, path);
    await mkdir(dirname(file), { recursive: true });
    const handle = await open(file, 'wx');
    try {
      await writeFile(handle, bytes);
    } catch (error) {
      await rm(file, { force: true });
      throw error;
    } finally {
      await handle.close();
    }
  },
  delete: (path) => rm(join(folder, path), { force: true }),
  async read(path, headers) {
    const handle = await open(join(folder, path)).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!handle) return null;
    const { size, mtimeMs } = await handle.stat();
    const etag = `"${size}-${mtimeMs}"`;
    const range = partOf(headers?.get('range'), size);
    if (range.length <= 0) {
      await handle.close();
      return { body: null, size, etag };
    }
    const { offset: start, length } = range;
    return { body: Readable.toWeb(handle.createReadStream({ start, end: start + length - 1 })), size, etag, range };
  },
});
