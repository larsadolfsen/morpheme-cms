import fs from 'node:fs';
import path from 'node:path';

/**
 * The image manifest the pictures' helpers read from the site's folder. A bundle takes `imageData.vite.mjs` instead, which holds the
 * same data from the build.
 *
 * @returns {Record<string, any>}
 */
export function readImageData() {
  const file = path.resolve('src/data/image-manifest.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}
