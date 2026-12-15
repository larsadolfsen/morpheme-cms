import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DATA_MODEL_VERSION, openSqlite } from './sqlite.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', text: '## Plans\n\n::block{#b4m9}' };
const block = { '@type': 'ItemList', '@id': 'b4m9', componentType: 'StandardList', itemListElement: [] };

const store = () => {
  const storage = openSqlite(':memory:');
  storage.setup();
  return storage;
};

test('setup is repeatable and records the data model version', () => {
  const storage = store();
  storage.setup();
  assert.equal(storage.get(writer, { id: 'site' }).dataModelVersion, DATA_MODEL_VERSION);
  assert.equal(storage.get(visitor, { id: 'header' })['@type'], 'WPHeader');
});

test('a draft stays hidden from visitors until it is published, together with its blocks', () => {
  const storage = store();
  const { saved } = storage.save(writer, [
    { document: page, openedAt: null },
    { document: block, openedAt: null },
  ]);
  assert.equal(saved.length, 2);
  assert.equal(storage.get(visitor, { url: '/pricing/' }), null);
  assert.equal(storage.get(writer, { url: '/pricing/' }).name, 'Pricing');

  storage.publish(writer, 'p3k9w');
  assert.equal(storage.get(visitor, { url: '/pricing/' }).name, 'Pricing');
  assert.equal(storage.get(visitor, { id: 'b4m9' }).componentType, 'StandardList');

  storage.save(writer, [{ document: { ...page, name: 'Plans' }, openedAt: storage.get(writer, { id: 'p3k9w' }).dateModified }]);
  assert.equal(storage.get(visitor, { id: 'p3k9w' }).name, 'Pricing');
});

test('a save from an out-of-date page is refused and changes nothing', () => {
  const storage = store();
  const { saved } = storage.save(writer, [{ document: page, openedAt: null }]);
  storage.save(writer, [{ document: { ...page, name: 'First' }, openedAt: saved[0].dateModified }]);
  const result = storage.save(writer, [{ document: { ...page, name: 'Second' }, openedAt: saved[0].dateModified }]);
  assert.deepEqual(result, { conflicts: ['p3k9w'] });
  assert.equal(storage.get(writer, { id: 'p3k9w' }).name, 'First');
  assert.equal(storage.history(writer, 'p3k9w').length, 2);
});

test('a visitor never gets a person’s email, and an archived page is deleted only after archiving', () => {
  const storage = store();
  const person = { '@type': 'Person', '@id': 'u5n2', name: 'Sam', email: 'sam@example.com' };
  storage.save(writer, [{ document: person, openedAt: null }]);
  storage.publish(writer, 'u5n2');
  assert.equal(storage.get(visitor, { id: 'u5n2' }).email, undefined);
  assert.equal(storage.get(writer, { id: 'u5n2' }).email, 'sam@example.com');

  assert.throws(() => storage.delete(writer, 'u5n2'));
  storage.archive(writer, 'u5n2');
  storage.delete(writer, 'u5n2');
  assert.equal(storage.get(writer, { id: 'u5n2' }), null);
  assert.deepEqual(storage.history(writer, 'u5n2'), []);
});

test('list filters by a rule on a field inside the document', () => {
  const storage = store();
  const product = (id, price) => ({ '@type': 'Product', '@id': id, name: id, offers: { price } });
  storage.save(writer, [
    { document: product('a1', 10), openedAt: null },
    { document: product('a2', 30), openedAt: null },
  ]);
  const found = storage.list(writer, {
    type: 'Product',
    filter: { match: 'all', rules: [{ field: 'offers.price', comparison: 'lessThan', value: 20 }] },
  });
  assert.deepEqual(
    found.map((each) => each['@id']),
    ['a1'],
  );
});
