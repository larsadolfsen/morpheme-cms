import { resolve } from 'node:path';
import { importDocuments } from '../lib/storage/transfer.mjs';
import { openSiteStorage } from '../lib/storage/site.mjs';

const [folder] = process.argv.slice(2);
if (!folder) {
  console.error('Usage: morpheme import <folder>');
  process.exit(1);
}
const { storage, gateway } = openSiteStorage(process.cwd());
await storage.setup();
try {
  const { count, notes } = await importDocuments(gateway, resolve(folder));
  for (const note of notes) console.log(note);
  console.log(`${count} documents saved from ${folder}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  storage.close();
}
