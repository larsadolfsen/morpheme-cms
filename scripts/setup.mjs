import { join } from 'node:path';
import { sqliteConnection } from '../lib/storage/connection.mjs';
import { openStorage } from '../lib/storage/storage.mjs';

const file = join(process.cwd(), '.morpheme', 'site.sqlite');
const storage = openStorage(sqliteConnection(file));
await storage.setup();
storage.close();
console.log(`The database is set up: ${file}`);
