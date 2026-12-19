import { openSiteStorage } from '../lib/storage/site.mjs';

const { file, storage } = openSiteStorage(process.cwd());
await storage.setup();
storage.close();
console.log(`The database is set up: ${file}`);
