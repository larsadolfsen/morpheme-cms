import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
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
async function askOriginal(files) {
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  console.log('These files have the same ID, because one is a copy of another. The original keeps the ID.');
  files.forEach((file, index) => console.log(`  ${index + 1}. ${file}`));
  let original;
  while (!original) original = files[Number(await terminal.question('Number of the original: ')) - 1];
  terminal.close();
  return original;
}

const { storage, gateway } = openSiteStorage(process.cwd());
try {
  await storage.setup();
  const { count, notes } = await (globals
    ? importGlobals(gateway, resolve(folder))
    : importDocuments(gateway, resolve(folder), { perPage, askOriginal: process.stdin.isTTY ? askOriginal : undefined }));
  for (const note of notes) console.log(note);
  console.log(`${count} documents saved from ${folder}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  storage.close();
}
