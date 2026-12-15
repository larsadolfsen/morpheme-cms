import fs from 'node:fs';
import path from 'node:path';

const FILE = path.resolve('.morpheme/build-installs.json');

export function GET() {
  return new Response(fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '{"installs":[]}', {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}
