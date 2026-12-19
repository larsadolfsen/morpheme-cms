import { resolve } from 'node:path';
import { openSiteStorage } from '../lib/storage/site.mjs';
import { importDocuments } from '../lib/storage/transfer.mjs';

const [folder, ...rest] = process.argv.slice(2);
if (!folder || rest.length) {
  console.error('Usage: morpheme import <folder>');
  process.exit(1);
}
const { storage, gateway } = openSiteStorage(process.cwd());
try {
  await storage.setup();
  const { count, notes } = await importDocuments(gateway, resolve(folder));
  for (const note of notes) console.log(note);
  console.log(`${count} documents saved from ${folder}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  storage.close();
}
