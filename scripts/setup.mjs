import { join } from 'node:path';
import { openSqlite } from '../lib/storage/sqlite.mjs';

const file = join(process.cwd(), '.morpheme', 'site.sqlite');
const storage = openSqlite(file);
storage.setup();
storage.close();
console.log(`The database is set up: ${file}`);
