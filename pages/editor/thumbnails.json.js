import fs from 'node:fs';
import path from 'node:path';

const MANIFEST = path.resolve('src/data/image-manifest.json');
const WIDTH = 480;

export function GET() {
  const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : {};
  const thumbnails = Object.fromEntries(
    Object.entries(manifest).map(([src, { width, height, variants }]) => {
      const small = variants.find((v) => v.w === WIDTH);
      return [src, { width, height, ...(small ? { src: small.src } : {}) }];
    }),
  );
  return new Response(JSON.stringify(thumbnails));
}
