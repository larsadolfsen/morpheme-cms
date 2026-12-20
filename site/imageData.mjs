import fs from 'node:fs';
import path from 'node:path';

const FILE_RECORDS = 'src/data/files';

/**
 * What the pictures' helpers read from the site's folder: the image manifest and the picture records. A bundle takes
 * `imageData.vite.mjs` instead, which holds the same data from the build.
 *
 * @param {string} [records] the site's `fileRecords` folder, when it names another
 * @returns {{ manifest: Record<string, any>, folder: string, files: { path: string, oid: string, text: string }[] }}
 */
export function readImageData(records = FILE_RECORDS) {
  const file = path.resolve('src/data/image-manifest.json');
  const folder = path.resolve(records);
  const names = fs.existsSync(folder) ? fs.readdirSync(folder).filter((name) => name.endsWith('.json')) : [];
  return {
    manifest: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {},
    folder: records,
    files: names.map((name) => ({ path: `${records}/${name}`, oid: '', text: fs.readFileSync(path.join(folder, name), 'utf8') })),
  };
}
