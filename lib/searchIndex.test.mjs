import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withDatabaseEntries } from './searchIndex.mjs';

test('the search index of a database site lists the database’s pages and posts, a file’s address once, and nothing hidden', async () => {
  const rows = {
    WebPage: [
      { name: 'In the database', url: '/db/' },
      { name: 'Same address as a file', url: '/about/' },
      { name: 'Noindex', url: '/no/', noindex: true },
      { name: 'Unlisted', url: '/un/', unlisted: true },
      { name: 'Not found', url: '/404/' },
    ],
    BlogPosting: [{ name: 'A post', description: 'About it', url: '/a-post/' }],
  };
  const gateway = { list: async (_reader, { type }) => ({ ok: true, value: rows[type] }) };
  const file = { name: 'About', description: '', url: '/about/' };
  assert.deepEqual(await withDatabaseEntries([file], gateway, (url) => url === '/404/'), [
    file,
    { name: 'In the database', description: '', url: '/db/' },
    { name: 'A post', description: 'About it', url: '/a-post/' },
  ]);
});
