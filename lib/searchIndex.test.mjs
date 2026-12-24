import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withDatabaseEntries } from './searchIndex.mjs';

test('the search index of a database site adds the database’s pages, and nothing hidden or left to a file', async () => {
  const pages = [
    { name: 'In the database', url: '/db/' },
    { name: 'A file’s address', url: '/about/' },
    { name: 'Noindex', url: '/no/', noindex: true },
    { name: 'Unlisted', url: '/un/', unlisted: true },
  ];
  const gateway = { list: async () => ({ ok: true, value: pages }) };
  const file = { name: 'About', description: '', url: '/about/' };
  assert.deepEqual(await withDatabaseEntries([file], gateway, (url) => url === '/about/'), [
    file,
    { name: 'In the database', description: '', url: '/db/' },
  ]);
});
