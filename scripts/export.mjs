import { resolve } from 'node:path';
import { exportDocuments } from '../lib/storage/transfer.mjs';
import { openSiteStorage } from '../lib/storage/site.mjs';

const [folder, ...flags] = process.argv.slice(2);
if (!folder) {
  console.error('Usage: morpheme export <folder> [--private]');
  process.exit(1);
}
const { storage, gateway } = openSiteStorage(process.cwd());
const count = await exportDocuments(gateway, resolve(folder), { includePrivate: flags.includes('--private') });
storage.close();
console.log(`${count} documents written to ${folder}`);
