import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { openSiteStorage } from '../lib/storage/site.mjs';
import { exportDocuments } from '../lib/storage/transfer.mjs';

const [folder, ...flags] = process.argv.slice(2);
if (!folder || flags.some((flag) => flag !== '--private')) {
  console.error('Usage: morpheme export <folder> [--private]');
  process.exit(1);
}
if (!existsSync(resolve('.morpheme', 'site.sqlite'))) {
  console.error('There is no database here. Run morpheme setup first.');
  process.exit(1);
}
const { storage, gateway } = openSiteStorage(process.cwd());
try {
  const count = await exportDocuments(gateway, resolve(folder), { includePrivate: flags.includes('--private') });
  console.log(`${count} documents written to ${folder}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  storage.close();
}
