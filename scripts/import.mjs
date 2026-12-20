import { resolve } from 'node:path';
import { importGlobals } from '../lib/storage/globalsImport.mjs';
import { openSiteStorage } from '../lib/storage/site.mjs';
import { importDocuments } from '../lib/storage/transfer.mjs';

const perPage = process.argv.includes('--per-page');
const args = process.argv.slice(2).filter((arg) => arg !== '--per-page');
const globals = args[0] === 'globals';
const [folder = globals ? 'src/data' : undefined, ...rest] = globals ? args.slice(1) : args;
if (!folder || rest.length) {
  console.error('Usage: morpheme import <folder> [--per-page]\n       morpheme import globals [folder]');
  process.exit(1);
}
const { storage, gateway } = openSiteStorage(process.cwd());
try {
  await storage.setup();
  const { count, notes } = await (globals
    ? importGlobals(gateway, resolve(folder))
    : importDocuments(gateway, resolve(folder), { perPage }));
  for (const note of notes) console.log(note);
  console.log(`${count} documents saved from ${folder}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  storage.close();
}
