import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { seedSql } from './database-seed.mjs';

const text = `This page is not a file. It is stored in the demo's database, and the Worker draws it when someone asks for its address.

- It is read through the gateway's storage contract
- Only a published version is ever shown
- Its text is Markdown, drawn with the same sanitising as every other page`;

export const demoDocuments = [
  {
    '@type': 'WebPage',
    '@id': 'dbpg1',
    url: '/from-the-database/',
    name: 'A page from the database',
    description: 'A page of the demo that lives in its D1 database, not in a file',
    text,
    creativeWorkStatus: 'Published',
  },
];

const directory = join(process.cwd(), '.morpheme', 'demo');
mkdirSync(directory, { recursive: true });
console.log(await seedSql(demoDocuments, directory));
