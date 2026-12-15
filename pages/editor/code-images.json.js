import fs from 'node:fs';
import path from 'node:path';

const SRC = `${path.resolve('src')}/`;
const SKIP = ['content', 'data/image-manifest.json'];
const CODE = /\.(astro|ts|tsx|js|mjs|css)$/;
const ADDRESS = /\/images\/uploads\/[^\s'"`)<>,]+\.(?:webp|jpe?g|png|gif|svg|avif)/gi;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const file = path.join(dir, e.name);
    if (SKIP.includes(path.relative(SRC, file))) return [];
    return e.isDirectory() ? walk(file) : CODE.test(e.name) ? [file] : [];
  });
}

export function GET() {
  const used = new Set(walk(SRC).flatMap((file) => fs.readFileSync(file, 'utf8').match(ADDRESS) ?? []));
  return new Response(JSON.stringify([...used].sort()));
}
