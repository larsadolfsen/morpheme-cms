import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { documentsFromGlobals } from '../lib/storage/globalsImport.mjs';
import { idMaker } from '../lib/storage/markdownImport.mjs';
import { seedSql } from './database-seed.mjs';

const text = `This page is not a file. It is stored in the demo's database, and the Worker draws it when someone asks for its address.

- It is read through the gateway's storage contract
- Only a published version is ever shown
- Its text is Markdown, drawn with the same sanitising as every other page`;

const page = {
  '@type': 'WebPage',
  '@id': 'dbpg1',
  url: '/from-the-database/',
  name: 'A page from the database',
  description: 'A page of the demo that lives in its D1 database, not in a file',
  text,
  creativeWorkStatus: 'Published',
};

const data = (name) => JSON.parse(readFileSync(join(import.meta.dirname, '..', 'demo', 'src', 'data', `${name}.json`), 'utf8'));
const menu = { items: [{ label: page.name, href: page.url }] };

const { documents: globals, problems } = documentsFromGlobals(
  {
    menu,
    mobileMenu: { ...data('mobile-menu'), ...menu },
    footer: data('footer'),
    header: data('header'),
    contact: data('contact'),
    colors: data('colors'),
  },
  { newId: idMaker(new Set()), pages: new Map([[page.url, { id: page['@id'], name: page.name }]]) },
);
if (problems.length) throw new Error(problems.join('\n'));

export const demoDocuments = [page, ...globals];

const directory = join(process.cwd(), '.morpheme', 'demo');
mkdirSync(directory, { recursive: true });
rmSync(join(directory, 'seed.sqlite'), { force: true });
console.log(await seedSql(demoDocuments, directory));
