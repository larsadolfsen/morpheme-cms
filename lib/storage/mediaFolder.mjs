import { mkdir, open, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/** @typedef {{ put: (path: string, bytes: Uint8Array) => Promise<void>, delete: (path: string) => Promise<void> }} MediaFiles `put` never writes over a file that is there. */

/** The site's media files in a folder on the disk. @param {string} folder @returns {MediaFiles} */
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
});
