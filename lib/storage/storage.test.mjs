import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { D1_FREE_LIMIT, d1Connection, sqliteConnection } from './connection.mjs';
import { DATA_MODEL_VERSION, openStorage, PAGE_TASKS } from './storage.mjs';
import { LAST_PUBLISHED, PROMOTIONS } from '../promotions.mjs';
import { gatewayTasks } from '../gateway/tasks.mjs';

const writer = { kind: 'account', id: 'u5n2' };
const visitor = { kind: 'visitor' };
const page = { '@type': 'WebPage', '@id': 'p3k9w', url: '/pricing/', name: 'Pricing', text: '## Plans\n\n::block{#b4m9}' };
const block = { '@type': 'ItemList', '@id': 'b4m9', componentType: 'StandardList', itemListElement: [] };

const store = async (connection = sqliteConnection(':memory:')) => {
  const storage = openStorage(connection);
  await await storage.setup();
  return storage;
};

const timed = async () => {
  const connection = sqliteConnection(':memory:');
  const storage = openStorage(connection);
  await storage.setup();
  const run = (minutes) =>
    gatewayTasks(connection, () => Date.now() + minutes * 60_000).run(PAGE_TASKS, ({ scheduledTime, data }) =>
      storage[data.operation](writer, data.id, { scheduledTime }),
    );
  return { storage, run };
};

test('setup is repeatable and records the data model version', async () => {
  const storage = await store();
  await storage.setup();
  assert.equal((await storage.get(writer, { id: 'site' })).schemaVersion, DATA_MODEL_VERSION);
  assert.equal((await storage.get(visitor, { id: 'footer' }))['@type'], 'WPFooter');
});

test('setup never publishes a draft of the site', async () => {
  const connection = sqliteConnection(':memory:');
  const storage = await store(connection);
  const site = await storage.get(writer, { id: 'site' });
  await storage.save(writer, [{ document: { ...site, name: 'Draft name', schemaVersion: '0' }, openedAt: site.dateModified }]);
  await storage.setup();
  assert.equal((await storage.get(writer, { id: 'site' })).schemaVersion, DATA_MODEL_VERSION);
  assert.equal((await storage.get(visitor, { id: 'site' })).name, undefined);
});

test('a draft stays hidden from visitors until it is published, together with its blocks', async () => {
  const storage = await store();
  const { saved } = await storage.save(writer, [
    { document: page, openedAt: null },
    { document: block, openedAt: null },
  ]);
  assert.equal(saved.length, 2);
  assert.equal(await storage.get(visitor, { url: '/pricing/' }), null);
  assert.equal((await storage.get(writer, { url: '/pricing/' })).name, 'Pricing');

  await storage.publish(writer, 'p3k9w');
  assert.equal((await storage.get(visitor, { url: '/pricing/' })).name, 'Pricing');
  assert.equal((await storage.get(visitor, { id: 'b4m9' })).componentType, 'StandardList');

  await storage.save(writer, [
    { document: { ...page, name: 'Plans' }, openedAt: (await storage.get(writer, { id: 'p3k9w' })).dateModified },
  ]);
  assert.equal((await storage.get(visitor, { id: 'p3k9w' })).name, 'Pricing');
});

test('blocks inside blocks, in every area, breakpoint and tab panel, follow their header through publish, archive, restore and delete', async () => {
  const storage = await store();
  const header = { '@type': 'WPHeader', '@id': 'h4m7', text: '::block{#a2k9}' };
  const bar = {
    '@type': 'WebPageElement',
    '@id': 'a2k9',
    leading: '::block{#t1w4}',
    center: '::block{#a2k9}',
    breakpoints: { medium: { trailing: '::block{#b3n8}' } },
  };
  const element = (id, text) => ({ '@type': 'WebPageElement', '@id': id, text });
  const tabs = { '@type': 'ItemList', '@id': 'b7t3', itemListElement: [{ item: { text: '::block{#c6h1}' } }] };
  const documents = [
    header,
    bar,
    element('t1w4', '::block{#d5p2}'),
    element('b3n8', '::block{#b7t3}\n\n::block{#gone}'),
    element('d5p2', '::block{#h4m7}'),
    tabs,
    element('c6h1'),
  ];
  await storage.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  const ids = documents.map((document) => document['@id']);
  const statuses = () => Promise.all(ids.map(async (id) => (await storage.get(writer, { id }))?.creativeWorkStatus));

  const published = await storage.publish(writer, 'h4m7');
  assert.deepEqual(published.map((document) => document['@id']).sort(), [...ids].sort());
  await storage.archive(writer, 'h4m7');
  assert.deepEqual(
    await statuses(),
    ids.map(() => 'Archived'),
  );
  await storage.restore(writer, 'h4m7');
  assert.deepEqual(
    await statuses(),
    ids.map(() => 'Published'),
  );
  await storage.archive(writer, 'h4m7');
  await storage.delete(writer, 'h4m7');
  assert.deepEqual(
    await statuses(),
    ids.map(() => undefined),
  );
});

test('a block that two pages place stays with the other page when one is archived, restored and deleted', async () => {
  const storage = await store();
  const element = (id, text) => ({ '@type': 'WebPageElement', '@id': id, text });
  const of = (id, text) => ({ '@type': 'WebPage', '@id': id, url: `/${id}/`, name: id, text });
  const documents = [
    of('one', '::block{#both}'),
    of('two', '::block{#outer}\n\n::block{#two}'),
    element('outer', 'Outer ::block{#both}'),
    element('both', 'Both'),
    of('draft', 'Not live'),
  ];
  await storage.save(
    writer,
    documents.map((document) => ({
      document: document['@id'] === 'two' ? { ...document, text: `${document.text}\n\n::block{#draft}` } : document,
      openedAt: null,
    })),
  );
  await storage.publish(writer, 'one');
  await storage.publish(writer, 'two');
  assert.equal(await storage.get(visitor, { id: 'draft' }), null);
  const both = await storage.get(visitor, { id: 'both' });
  const { dateModified } = await storage.get(writer, { id: 'both' });
  await storage.save(writer, [{ document: { ...both, text: 'Not live yet' }, openedAt: dateModified }]);

  await storage.archive(writer, 'two');
  assert.deepEqual(await storage.get(visitor, { id: 'both' }), both);
  assert.equal(await storage.get(visitor, { id: 'outer' }), null);
  await storage.restore(writer, 'two');
  assert.deepEqual(await storage.get(visitor, { id: 'both' }), both);
  const copies = await Promise.all(
    [visitor, writer].map(async (reader) => {
      const [, copy] = (await storage.get(reader, { id: 'outer' })).text.match(/^Outer ::block\{#(\w+)\}$/);
      assert.equal((await storage.get(reader, { id: copy })).text, 'Both');
      return copy;
    }),
  );
  assert.equal(copies[0], copies[1]);
  assert.notEqual(copies[0], 'both');

  await storage.archive(writer, 'two');
  await storage.delete(writer, 'two');
  assert.equal(await storage.get(writer, { id: copies[0] }), null);
  assert.deepEqual(await storage.get(visitor, { id: 'both' }), both);
  assert.equal((await storage.get(writer, { id: 'draft' })).name, 'draft');
});

test('a block a save leaves out is archived with what is inside it, once no version on the site has it', async () => {
  const storage = await store();
  const element = (id, text) => ({ '@type': 'WebPageElement', '@id': id, text });
  const of = (id, text) => ({ '@type': 'WebPage', '@id': id, url: `/${id}/`, name: id, text });
  const save = async (...documents) =>
    storage.save(
      writer,
      await Promise.all(
        documents.map(async (document) => ({
          document,
          openedAt: (await storage.get(writer, { id: document['@id'] }))?.dateModified ?? null,
        })),
      ),
    );
  const statuses = async (...ids) => Promise.all(ids.map(async (id) => (await storage.get(writer, { id })).creativeWorkStatus ?? 'Draft'));
  const all = '::block{#panel}\n\n::block{#shared}\n\n::block{#moved}';
  await save(
    of('page', all),
    of('other', 'Other ::block{#shared}'),
    element('panel', '::block{#inner}\n\n::block{#lifted}'),
    ...['inner', 'lifted', 'shared', 'moved'].map((id) => element(id, id)),
  );
  await save(of('page', '::block{#lifted}'), of('target', '::block{#moved}'));
  assert.deepEqual(await statuses('panel', 'inner', 'lifted', 'shared', 'moved'), ['Archived', 'Archived', 'Draft', 'Draft', 'Draft']);

  await storage.publish(writer, 'page');
  await save(of('page', 'Nothing'));
  assert.equal((await storage.get(visitor, { id: 'lifted' })).text, 'lifted');
  await storage.publish(writer, 'page');
  assert.equal(await storage.get(visitor, { id: 'lifted' }), null);
  assert.deepEqual(await statuses('lifted'), ['Archived']);

  await save(of('page', '::block{#panel}'));
  assert.deepEqual(await statuses('panel', 'inner', 'lifted'), ['Draft', 'Draft', 'Draft']);
  assert.equal(await storage.get(visitor, { id: 'lifted' }), null, 'off the site until the page is published');

  await storage.publish(writer, 'target');
  await save(of('target', 'Nothing'));
  await storage.unpublish(writer, 'target');
  assert.deepEqual(await statuses('moved'), ['Archived']);

  await storage.publish(writer, 'page');
  await storage.archive(writer, 'page');
  await save(of('target', '::block{#panel}'));
  assert.deepEqual(await statuses('panel', 'inner'), ['Archived', 'Archived'], 'the blocks of an archived page stay with it');
  await save(of('target', 'Nothing'));
  await storage.restore(writer, 'page');
  assert.equal((await storage.get(visitor, { id: 'inner' })).text, 'inner');
});

/** A storage whose next write waits for `before`, as when two people change a site at the same time. */
const overlapping = async () => {
  const connection = sqliteConnection(':memory:');
  let meanwhile;
  const late = openStorage({
    ...connection,
    async batch(statements) {
      const first = meanwhile;
      meanwhile = undefined;
      await first?.();
      return connection.batch(statements);
    },
  });
  const storage = openStorage(connection);
  await storage.setup();
  const write = async (to, documents, changeSet) => {
    const changes = documents.map(async (document) => ({
      document,
      openedAt: (await storage.get(writer, { id: document['@id'] }))?.dateModified ?? null,
    }));
    const { conflicts } = await to.save(writer, await Promise.all(changes), { changeSet });
    assert.equal(conflicts, undefined);
  };
  return {
    storage,
    late,
    save: (...documents) => write(storage, documents),
    saveLate: (...documents) => write(late, documents),
    saveIn: (changeSet, ...documents) => write(storage, documents, changeSet),
    before: (change) => (meanwhile = change),
    openSet: async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
      const startTime = new Date().toISOString();
      await write(storage, [
        { '@type': 'UpdateAction', '@id': 'set', name: 'Set', actionStatus: 'ActiveActionStatus', object: [], startTime },
      ]);
    },
    statusOf: async (id) => (await storage.get(writer, { id })).creativeWorkStatus ?? 'Draft',
    isLive: async (id) => (await storage.get(visitor, { id })) !== null,
  };
};

const without = { ...page, text: 'Nothing' };
const secondPage = { '@type': 'WebPage', '@id': 'other', url: '/other/', name: 'Other', text: page.text };

test('a block stays when a page places it again while another change is being written', async () => {
  const changes = {
    'put back during a publish without it': async ({ late, save, before }) => {
      await save(without);
      before(() => save(page));
      await late.publish(writer, page['@id']);
    },
    'put back while a publish archives it': async ({ storage, save, saveLate, before }) => {
      await save(without);
      before(() => storage.publish(writer, page['@id']));
      await saveLate(page);
      await storage.publish(writer, page['@id']);
    },
    'removed while a publish puts it on the site': async ({ storage, save, saveLate, before }) => {
      await save(without);
      await storage.publish(writer, page['@id']);
      await save(page);
      before(() => storage.publish(writer, page['@id']));
      await saveLate(without);
    },
    'taken by another page during a publish without it': async ({ storage, late, save, before }) => {
      await save(without);
      before(() => save(secondPage));
      await late.publish(writer, page['@id']);
      await storage.publish(writer, 'other');
    },
  };
  for (const [name, change] of Object.entries(changes)) {
    const site = await overlapping();
    await site.save(page, block);
    await site.storage.publish(writer, page['@id']);
    await change(site);
    assert.equal(await site.isLive('b4m9'), true, name);
  }
});

test('a publish takes the blocks of the page it puts on the site, also when a save comes in between', async () => {
  const { late, save, before, statusOf, isLive } = await overlapping();
  await save(without);
  before(() => save(page, block));
  await late.publish(writer, page['@id']);
  assert.equal(await isLive('b4m9'), true, 'added');
  await save({ ...page, text: `More\n\n${page.text}` });
  before(() => save(without));
  await late.publish(writer, page['@id']);
  assert.equal(await statusOf('b4m9'), 'Archived', 'removed');
});

test('a page and a block that are saved while the page is published stay on the site', async () => {
  for (const changed of [page, block]) {
    const { storage, save, saveLate, before, isLive } = await overlapping();
    await save(page, block);
    before(() => storage.publish(writer, page['@id']));
    await saveLate({ ...changed, name: 'Changed' });
    assert.deepEqual([await isLive(page['@id']), await isLive('b4m9')], [true, true]);
  }
});

test('a live page keeps the new address it gets while it is being saved', async () => {
  const moved = { ...page, url: '/moved/' };
  const { storage, save, saveLate, before } = await overlapping();
  await save(page);
  await storage.publish(writer, page['@id']);
  await save(moved);
  before(() => storage.publish(writer, page['@id']));
  await saveLate({ ...moved, name: 'Changed' });
  assert.equal((await storage.get(visitor, { url: '/moved/' }))?.['@id'], page['@id']);
});

test('an app leaves a document archived that is archived while the app saves it', async () => {
  const { storage, late, save, before, statusOf } = await overlapping();
  await save(page);
  const openedAt = (await storage.get(writer, { id: page['@id'] })).dateModified;
  before(() => storage.archive(writer, page['@id']));
  await assert.rejects(late.save({ kind: 'app', id: 'blog' }, [{ document: without, openedAt }]), /is archived/);
  assert.equal(await statusOf(page['@id']), 'Archived');
});

test('a page takes a block with it when it is deleted, also one that a save added after it was archived', async () => {
  const { storage, save } = await overlapping();
  await save(page);
  await storage.publish(writer, page['@id']);
  await storage.archive(writer, page['@id']);
  await save({ ...page, creativeWorkStatus: 'Archived', text: `More\n\n${page.text}` }, block);
  await storage.delete(writer, page['@id']);
  assert.equal(await storage.get(writer, { id: 'b4m9' }), null);
  assert.deepEqual(await storage.history(writer, 'b4m9'), []);
});

test('a page leaves a block that a block without a page took after the page was archived', async () => {
  const { storage, save } = await overlapping();
  await save(page, block);
  await storage.archive(writer, page['@id']);
  await save({ '@type': 'WebPageElement', '@id': 'panel', text: page.text });
  await storage.delete(writer, page['@id']);
  assert.notEqual(await storage.get(writer, { id: 'b4m9' }), null);
});

test('a discarded change set leaves a block that its page has on the site', async () => {
  const { storage, save, saveIn, openSet, isLive } = await overlapping();
  await save(without);
  await storage.publish(writer, page['@id']);
  await openSet();
  await saveIn('set', page, block);
  await storage.publish(writer, page['@id']);
  await storage.archive(writer, 'set');
  assert.equal(await isLive('b4m9'), true);
  await storage.publish(writer, page['@id']);
  assert.equal(await isLive('b4m9'), false);
});

test('a block that a block outside its page also has stays when the page is archived and deleted', async () => {
  const { storage, save, statusOf } = await overlapping();
  await save(page, block, { '@type': 'WebPageElement', '@id': 'panel', text: page.text });
  await storage.archive(writer, page['@id']);
  assert.equal(await statusOf('b4m9'), 'Draft');
  await storage.delete(writer, page['@id']);
  assert.equal(await statusOf('b4m9'), 'Draft');
});

test('a change set that changes a block and then removes it archives the block when it is published', async () => {
  const panel = { '@type': 'WebPageElement', '@id': 'panel', text: page.text };
  for (const holder of [page, panel]) {
    const { storage, save, saveIn, openSet, statusOf, isLive } = await overlapping();
    await save({ ...page, text: holder === page ? page.text : '::block{#panel}' }, panel, block);
    if (holder === page) await save({ ...panel, text: 'Nothing' });
    await storage.publish(writer, page['@id']);
    await openSet();
    await saveIn('set', { ...block, name: 'Changed' });
    await saveIn('set', { ...holder, text: 'Nothing' });
    await storage.publish(writer, 'set');
    assert.deepEqual([await isLive('b4m9'), await statusOf('b4m9')], [false, 'Archived']);
  }
});

test('a discarded change set leaves each block as it was before', async () => {
  const { storage, save, saveIn, openSet, statusOf } = await overlapping();
  await save(page, block);
  await save(without, { ...block, name: 'Changed with it' });
  assert.equal(await statusOf('b4m9'), 'Archived', 'also when the save has the block itself');
  await openSet();
  await saveIn('set', page);
  assert.equal(await statusOf('b4m9'), 'Draft');
  await storage.archive(writer, 'set');
  assert.equal(await statusOf('b4m9'), 'Archived');

  await save(page);
  await openSet();
  await saveIn('set', without, secondPage);
  await storage.archive(writer, 'set');
  assert.deepEqual([await statusOf('other'), await statusOf('b4m9')], ['Archived', 'Draft'], 'a block moved to a new page comes back');
});

test('a block inside a removed block goes and comes back with it, in every version', async () => {
  const panel = { '@type': 'WebPageElement', '@id': 'panel', text: page.text };
  const added = { ...block, '@id': 'added' };
  const withPanel = { ...page, text: '::block{#panel}' };
  const { storage, save, statusOf } = await overlapping();
  const statuses = () => Promise.all(['panel', 'b4m9', 'added'].map(statusOf));
  await save(withPanel, panel, block);
  await storage.publish(writer, page['@id']);
  await save({ ...panel, text: `${page.text}\n\n::block{#added}` }, added);
  await save(without);
  await storage.archive(writer, page['@id']);
  assert.deepEqual(await statuses(), ['Archived', 'Archived', 'Archived']);
  await storage.restore(writer, page['@id']);
  assert.equal((await statuses()).includes('Archived'), false);
  await storage.publish(writer, page['@id']);
  assert.deepEqual(await statuses(), ['Archived', 'Archived', 'Archived']);
});

test('a block moved out of a removed block stays with its page', async () => {
  const panel = { '@type': 'WebPageElement', '@id': 'panel', text: page.text };
  const { storage, save, statusOf } = await overlapping();
  await save({ ...page, text: '::block{#panel}' }, panel, block);
  await save(page);
  assert.deepEqual([await statusOf('panel'), await statusOf('b4m9')], ['Archived', 'Draft']);
  await storage.archive(writer, page['@id']);
  await storage.restore(writer, page['@id']);
  assert.equal((await storage.get(writer, { id: page['@id'] })).text, page.text);
  assert.equal(await statusOf('b4m9'), 'Draft');
  await storage.archive(writer, page['@id']);
  await storage.delete(writer, page['@id']);
  assert.equal(await storage.get(writer, { id: 'b4m9' }), null);
});

test('a block only the live version has is archived, restored and deleted with its page', async () => {
  const { storage, save, statusOf, isLive } = await overlapping();
  await save(page, block);
  await storage.publish(writer, page['@id']);
  await save(without);
  await storage.archive(writer, page['@id']);
  assert.equal(await statusOf('b4m9'), 'Archived');
  await storage.restore(writer, page['@id']);
  assert.equal(await isLive('b4m9'), true);
  await storage.archive(writer, page['@id']);
  await storage.delete(writer, page['@id']);
  assert.equal(await storage.get(writer, { id: 'b4m9' }), null);
});

test('a discarded change set brings back a block that a save in it left out', async () => {
  const storage = await store();
  await storage.save(
    writer,
    [page, block].map((document) => ({ document, openedAt: null })),
  );
  const set = { '@type': 'UpdateAction', '@id': 'set', name: 'Set', actionStatus: 'ActiveActionStatus', object: [] };
  await new Promise((resolve) => setTimeout(resolve, 5));
  await storage.save(writer, [{ document: { ...set, startTime: new Date().toISOString() }, openedAt: null }]);
  const openedAt = (await storage.get(writer, { id: page['@id'] })).dateModified;
  const { dateModified } = await storage.get(writer, { id: 'b4m9' });
  const changed = [
    { document: { ...page, text: `Changed\n\n${page.text}` }, openedAt },
    { document: { ...block, name: 'Changed' }, openedAt: dateModified },
  ];
  const { saved } = await storage.save(writer, changed, { changeSet: 'set' });
  await storage.save(writer, [{ document: { ...page, text: 'Nothing' }, openedAt: saved[0].dateModified }], { changeSet: 'set' });
  assert.equal((await storage.get(writer, { id: 'b4m9' })).creativeWorkStatus, 'Archived');
  await storage.archive(writer, 'set');
  assert.equal((await storage.get(writer, { id: page['@id'] })).text, page.text);
  const back = await storage.get(writer, { id: 'b4m9' });
  assert.deepEqual([back.creativeWorkStatus, back.name], ['Draft', block.name]);
});

test('a header keeps one block for its window sizes, and a message never counts as a page that places a block', async () => {
  const storage = await store();
  const line = '::block{#link}';
  const bar = { '@type': 'WebPageElement', '@id': 'bar', trailing: line, breakpoints: { medium: { trailing: `${line} ::block{#more}` } } };
  const documents = [
    { '@type': 'WPHeader', '@id': 'head', text: '::block{#bar}' },
    bar,
    { '@type': 'WebPageElement', '@id': 'link', text: 'Link' },
    { '@type': 'WebPageElement', '@id': 'more', text: 'More' },
    { '@type': 'Message', '@id': 'note', text: line },
  ];
  await storage.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  await storage.publish(writer, 'head');
  await storage.archive(writer, 'head');
  assert.equal(await storage.get(visitor, { id: 'link' }), null);
  await storage.restore(writer, 'head');
  const { trailing, breakpoints } = await storage.get(visitor, { id: 'bar' });
  assert.deepEqual({ trailing, breakpoints }, { trailing: bar.trailing, breakpoints: bar.breakpoints });
  assert.equal((await storage.get(visitor, { id: 'link' })).text, 'Link');
});

test('a save from an out-of-date page is refused and changes nothing', async () => {
  const storage = await store();
  const { saved } = await storage.save(writer, [{ document: page, openedAt: null }]);
  await storage.save(writer, [{ document: { ...page, name: 'First' }, openedAt: saved[0].dateModified }]);
  const result = await storage.save(writer, [{ document: { ...page, name: 'Second' }, openedAt: saved[0].dateModified }]);
  assert.deepEqual(result, { conflicts: ['p3k9w'] });
  assert.equal((await storage.get(writer, { id: 'p3k9w' })).name, 'First');
  assert.equal((await storage.history(writer, 'p3k9w')).length, 2);
});

test('an archived page in a change set stays archived when the set is published or discarded', async () => {
  for (const end of ['publish', 'archive']) {
    const storage = await store();
    const old = { '@type': 'WebPage', '@id': 'p1', url: '/old/', name: 'Old', text: '' };
    await storage.save(writer, [{ document: old, openedAt: null }]);
    await storage.save(writer, [
      {
        document: {
          '@type': 'UpdateAction',
          '@id': 'c1',
          name: 'Set',
          actionStatus: 'ActiveActionStatus',
          startTime: new Date(Date.now() + 5).toISOString(),
        },
        openedAt: null,
      },
    ]);
    const { dateModified } = await storage.get(writer, { id: 'p1' });
    await new Promise((done) => setTimeout(done, 10));
    await storage.save(writer, [{ document: { ...old, name: 'Changed' }, openedAt: dateModified }], { changeSet: 'c1' });
    await storage.archive(writer, 'p1');
    await storage.save(writer, [{ document: { ...old, '@id': 'p2' }, openedAt: null }]);
    await storage.publish(writer, 'p2');
    await storage[end](writer, 'c1');
    const kept = await storage.get(writer, { id: 'p1' });
    assert.deepEqual([kept.creativeWorkStatus, kept.name], ['Archived', end === 'archive' ? 'Old' : 'Changed']);
    assert.equal((await storage.get(visitor, { url: '/old/' }))['@id'], 'p2');
  }
});

test('an unpublished page leaves the site as a draft with its latest text, and goes live again when it is published', async () => {
  const storage = await store();
  const other = { ...page, '@id': 'p2', url: '/other/', name: 'Other', text: '::block{#shared}' };
  await storage.save(
    writer,
    [{ ...page, text: '::block{#b4m9}\n\n::block{#shared}' }, block, { ...block, '@id': 'shared' }, other].map((document) => ({
      document,
      openedAt: null,
    })),
  );
  await storage.publish(writer, 'p3k9w');
  await storage.publish(writer, 'p2');
  const live = await storage.get(writer, { id: 'p3k9w' });
  await storage.save(writer, [{ document: { ...live, name: 'Draft name', text: '::block{#shared}' }, openedAt: live.dateModified }]);
  const draft = await storage.get(writer, { id: 'p3k9w' });

  const [left] = await storage.unpublish(writer, 'p3k9w');
  assert.deepEqual([left.name, left.creativeWorkStatus], ['Draft name', 'Draft']);
  assert.equal(await storage.get(visitor, { url: '/pricing/' }), null);
  assert.deepEqual(
    (await storage.list(visitor, { type: 'WebPage' })).map((document) => document.name),
    ['Other'],
  );
  assert.equal(await storage.get(visitor, { id: 'b4m9' }), null);
  assert.equal((await storage.get(visitor, { id: 'shared' }))['@id'], 'shared');
  assert.ok((await storage.history(writer, 'p3k9w')).some((revision) => revision.data.name === 'Pricing'));
  assert.deepEqual((await storage.save(writer, [{ document: draft, openedAt: draft.dateModified }])).conflicts, ['p3k9w']);
  await assert.rejects(storage.unpublish(writer, 'p3k9w'), /is not a published page/);
  await assert.rejects(storage.unpublish(writer, 'footer'), /is not a published page/);

  await storage.publish(writer, 'p3k9w');
  assert.equal((await storage.get(visitor, { url: '/pricing/' })).name, 'Draft name');
});

test('unpublishing follows the blocks that are live, not the blocks of a draft', async () => {
  const storage = await store();
  const list = (id, text) => ({ ...block, '@id': id, text });
  const put = async (...documents) => {
    for (const document of documents) {
      const openedAt = (await storage.get(writer, { id: document['@id'] }))?.dateModified ?? null;
      await storage.save(writer, [{ document, openedAt }]);
    }
  };
  const seen = async () => Promise.all(['outer', 'inner'].map(async (id) => !!(await storage.get(visitor, { id }))));
  const other = { ...page, '@id': 'p2', url: '/other/', text: '::block{#outer}' };
  await put(list('inner', 'Text'), list('outer', '::block{#inner}'), { ...page, text: '::block{#outer}\n\n::block{#inner}' }, other);
  await storage.publish(writer, 'p3k9w');
  await storage.publish(writer, 'p2');
  await put(list('outer', 'No block here'));
  await storage.unpublish(writer, 'p3k9w');
  assert.deepEqual(await seen(), [true, true]);
  await storage.unpublish(writer, 'p2');
  assert.deepEqual(await seen(), [false, false]);
});

test('a page is Published only while it has a live version', async () => {
  const storage = await store();
  const states = async () => {
    const { creativeWorkStatus } = await storage.get(writer, { id: 'p3k9w' });
    return [creativeWorkStatus, (await storage.get(visitor, { id: 'p3k9w' }))?.creativeWorkStatus];
  };
  await storage.save(writer, [{ document: { ...page, creativeWorkStatus: 'Published' }, openedAt: null }]);
  assert.deepEqual(await states(), ['Draft', undefined]);
  await storage.publish(writer, 'p3k9w');
  assert.deepEqual(await states(), ['Published', 'Published']);
  await new Promise((done) => setTimeout(done, 5));
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  const live = await storage.get(writer, { id: 'p3k9w' });
  await storage.save(writer, [{ document: { ...live, name: 'In the set' }, openedAt: live.dateModified }], { changeSet: 'c4w9' });
  await storage.unpublish(writer, 'p3k9w');
  await storage.archive(writer, 'c4w9');
  assert.deepEqual(await states(), ['Draft', undefined]);
  await storage.publish(writer, 'p3k9w');
  assert.deepEqual(await states(), ['Published', 'Published']);
});

test('unpublishing keeps the version that was live in the history, also when its revision was already dropped', async () => {
  const storage = await store();
  const site = await storage.get(writer, { id: 'site' });
  await storage.save(writer, [{ document: { ...site, revisionsKept: 1 }, openedAt: site.dateModified }]);
  await storage.save(writer, [{ document: page, openedAt: null }]);
  await storage.publish(writer, 'p3k9w');
  for (const name of ['Second', 'Third']) {
    const { dateModified } = await storage.get(writer, { id: 'p3k9w' });
    await storage.save(writer, [{ document: { ...page, name }, openedAt: dateModified }]);
  }
  assert.ok(!(await storage.history(writer, 'p3k9w')).some((revision) => revision.data.name === 'Pricing'));
  await storage.unpublish(writer, 'p3k9w');
  assert.ok((await storage.history(writer, 'p3k9w')).some((revision) => revision.data.name === 'Pricing'));
});

test('every publish and unpublish stays listed with who did it, whatever revisionsKept is, until the page is deleted for good', async () => {
  const storage = await store();
  const listed = async () => (await storage.publications(writer, 'p3k9w')).map(({ operation, agent }) => [operation, agent]);
  const site = await storage.get(writer, { id: 'site' });
  await storage.save(writer, [{ document: { ...site, revisionsKept: 1 }, openedAt: site.dateModified }]);
  await storage.save(writer, [
    { document: page, openedAt: null },
    { document: block, openedAt: null },
  ]);
  await storage.publish(writer, 'p3k9w');
  const [first] = await storage.publications(writer, 'p3k9w');
  for (const name of ['Second', 'Third']) {
    const { dateModified } = await storage.get(writer, { id: 'p3k9w' });
    await storage.save(writer, [{ document: { ...page, name }, openedAt: dateModified }]);
  }
  await storage.unpublish({ kind: 'account', id: 'u8r1' }, 'p3k9w');
  await new Promise((done) => setTimeout(done, 5));
  await storage.publish(writer, 'p3k9w');
  assert.deepEqual(await listed(), [
    ['publish', 'u5n2'],
    ['unpublish', 'u8r1'],
    ['publish', 'u5n2'],
  ]);
  assert.deepEqual((await storage.publications(writer, 'p3k9w')).at(-1), first);
  assert.equal((await storage.get(visitor, { id: 'p3k9w' })).datePublished, first.startTime, 'the date of the first publish');
  assert.deepEqual(await storage.publications(writer, 'b4m9'), [], 'a block goes live with its page');

  await storage.archive(writer, 'p3k9w');
  assert.equal((await listed()).length, 3);
  await storage.delete(writer, 'p3k9w');
  assert.deepEqual(await listed(), []);
});

test('a change set lists a publish for each page in it, and one whose time was moved lists nothing', async () => {
  const storage = await store();
  const second = { ...page, '@id': 'p7s2', url: '/hours/', text: '' };
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  await storage.save(
    writer,
    [page, second, block].map((document) => ({ document, openedAt: null })),
    { changeSet: 'c4w9' },
  );
  await storage.publish(writer, 'c4w9');
  for (const id of ['p3k9w', 'p7s2']) assert.equal((await storage.publications(writer, id)).length, 1);
  assert.deepEqual(await storage.publications(writer, 'b4m9'), []);
  const scheduledTime = '2027-01-05T09:00:00.000Z';
  await storage.schedule(writer, 'p7s2', { unpublishTime: '2027-02-05T09:00:00.000Z' });
  assert.deepEqual(await storage.unpublish(writer, 'p7s2', { scheduledTime }), []);
  assert.equal((await storage.publications(writer, 'p7s2')).length, 1);
});

const redirecting = async () => {
  const storage = await store();
  const plain = (id, url, more) => ({ '@type': 'WebPage', '@id': id, url, name: id, text: '', ...more });
  for (const document of [
    plain('p1', '/offer/', { previousUrls: [{ '@id': 'r1', url: '/old-offer/' }] }),
    plain('p2', '/now/'),
    plain('p3', '/draft/'),
  ])
    await storage.save(writer, [{ document, openedAt: null }]);
  await storage.publish(writer, 'p1');
  await storage.publish(writer, 'p2');
  return { storage, at: async (url) => (await storage.get(visitor, { url }))?.['@id'] };
};

test('an unpublished page’s addresses go to the page chosen for them, until it is published again', async () => {
  const { storage, at } = await redirecting();
  await storage.save(writer, [{ document: { ...block, url: '/plans/' }, openedAt: null }]);
  await storage.publish(writer, 'b4m9');
  for (const redirect of ['p3', 'p1', 'b4m9', 'none'])
    await assert.rejects(storage.unpublish(writer, 'p1', { redirect }), /is not a live page/);
  assert.equal(await at('/offer/'), 'p1');
  const target = await storage.get(writer, { id: 'p2' });
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  assert.deepEqual([await at('/offer/'), await at('/old-offer/')], ['p2', 'p2']);
  assert.deepEqual(await storage.get(writer, { id: 'p2' }), target, 'the chosen page is not changed');
  assert.ok((await storage.urls(visitor)).includes('/old-offer/'));
  assert.deepEqual((await storage.urls(null, ['p2'])).sort(), ['/now/', '/offer/', '/old-offer/'], 'cleared from the cache with it');
  await storage.publish(writer, 'p1');
  assert.deepEqual([await at('/offer/'), await at('/old-offer/')], ['p1', 'p1']);
  await storage.unpublish(writer, 'p1');
  assert.equal(await at('/offer/'), undefined, 'nothing chosen this time');
});

test('a redirect survives what happens to the page it leads to', async () => {
  const { storage, at } = await redirecting();
  const both = async () => [await at('/offer/'), await at('/old-offer/')];
  await storage.publish(writer, 'p3');
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  await storage.unpublish(writer, 'p2', { redirect: 'p3' });
  assert.deepEqual([...(await both()), await at('/now/')], ['p3', 'p3', 'p3'], 'straight to the last page');
  await storage.publish(writer, 'p1');
  await storage.publish(writer, 'p2');
  assert.deepEqual(await both(), ['p1', 'p1'], 'its own addresses are its own again');

  await storage.save(writer, [
    {
      document: {
        '@type': 'UpdateAction',
        '@id': 'c4w9',
        name: 'Set',
        actionStatus: 'ActiveActionStatus',
        startTime: new Date().toISOString(),
      },
      openedAt: null,
    },
  ]);
  const page = await storage.get(writer, { id: 'p2' });
  await storage.save(writer, [{ document: { ...page, name: 'Edited' }, openedAt: page.dateModified }], { changeSet: 'c4w9' });
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  await storage.archive(writer, 'c4w9');
  assert.deepEqual(await both(), ['p2', 'p2'], 'a discarded change set leaves it');

  const draft = await storage.get(writer, { id: 'p1' });
  await storage.save(writer, [{ document: { ...draft, url: '/offer-2027/' }, openedAt: draft.dateModified }]);
  await storage.publish(writer, 'p1');
  assert.deepEqual([...(await both()), await at('/offer-2027/')], ['p1', 'p1', 'p1'], 'a new address keeps the one it had');
});

test('a page off the site keeps the address it had, and an address of another page is not kept', async () => {
  const { storage, at } = await redirecting();
  const edit = async (more, id = 'p1') => {
    const draft = await storage.get(writer, { id });
    await storage.save(writer, [{ document: { ...draft, ...more }, openedAt: draft.dateModified }]);
    return (await storage.get(writer, { id })).previousUrls?.map((each) => each.url);
  };
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  assert.deepEqual(await edit({ url: '/offer-2027/' }), ['/old-offer/', '/offer/']);
  await storage.publish(writer, 'p1');
  assert.equal(await at('/offer/'), 'p1');
  await edit({ url: '/old-offer/' }, 'p3');
  await storage.publish(writer, 'p3');
  assert.equal(await at('/old-offer/'), 'p3');
  await storage.publish(writer, 'p1');
  assert.deepEqual([await at('/offer/'), await at('/offer-2027/')], ['p1', 'p1']);
  const { previousUrls } = await storage.get(visitor, { id: 'p1' });
  assert.deepEqual(
    previousUrls.map((each) => each.url),
    ['/offer/'],
    'another page took the other one',
  );
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  await storage.unpublish(writer, 'p3');
  await edit({ url: '/offer/' }, 'p3');
  assert.deepEqual(await edit({ url: '/draft/' }, 'p3'), ['/old-offer/']);
});

test('a page keeps the address it had when it gets a new one while it is off the site', async () => {
  const { storage, at } = await redirecting();
  const edit = async (more) => {
    const draft = await storage.get(writer, { id: 'p1' });
    await storage.save(writer, [{ document: { ...draft, ...more }, openedAt: draft.dateModified }]);
  };
  const old = async () => (await storage.get(visitor, { id: 'p1' })).previousUrls.map((each) => each.url);
  await storage.unpublish(writer, 'p1');
  await edit({ url: '/offer-2027/' });
  const draft = await storage.get(writer, { id: 'p1' });
  assert.deepEqual(
    draft.previousUrls.map((each) => each.url),
    ['/old-offer/', '/offer/'],
    'the writer sees it before the page is published',
  );
  await edit({ url: '/offer-soon/' });
  await edit({ url: '/offer/' });
  await edit({ url: '/offer-2027/' });
  assert.equal(await at('/offer/'), undefined);
  await storage.publish(writer, 'p1');
  assert.deepEqual((await storage.get(visitor, { id: 'p1' })).previousUrls, draft.previousUrls, 'an address no visitor saw is not kept');

  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  await edit({ previousUrls: draft.previousUrls.slice(1) });
  assert.ok((await storage.urls(visitor)).includes('/old-offer/'), 'it redirects');
  await storage.archive(writer, 'p2');
  await storage.delete(writer, 'p2');
  assert.equal((await storage.urls(visitor)).includes('/old-offer/'), false, 'a page file there is shown again');
  assert.ok((await storage.urls(null, ['p1'])).includes('/old-offer/'), 'still cleared from the cache with the page');
  await edit({ url: '/offer-2028/', previousUrls: draft.previousUrls.slice(1) });
  await storage.publish(writer, 'p1');
  assert.deepEqual(await old(), ['/offer/', '/offer-2027/'], 'the one the writer removed is gone');
  assert.equal(await at('/old-offer/'), undefined);

  await storage.unpublish(writer, 'p1');
  const [moved] = (await storage.get(writer, { id: 'p1' })).previousUrls;
  await edit({ url: '/offer-2029/', previousUrls: [] });
  await edit({ previousUrls: [] });
  const other = await storage.save(writer, [
    { document: { '@type': 'WebPage', '@id': 'p6', url: '/plans/', name: 'p6', text: '', previousUrls: [moved] }, openedAt: null },
  ]);
  assert.ok(other.saved);
  await storage.publish(writer, 'p6');
  await storage.publish(writer, 'p1');
  assert.deepEqual([await old(), await at('/offer/'), await at('/offer-2028/')], [[], 'p6', undefined], 'one moved, one removed');

  await edit({ previousUrls: [{ '@id': 'r5', url: '/offer-2028/' }] });
  await storage.publish(writer, 'p1');
  await edit({ previousUrls: [] });
  assert.equal(await at('/offer-2028/'), 'p1', 'a draft changes nothing for visitors');
  assert.ok((await storage.urls(visitor)).includes('/offer-2028/'));
  await storage.publish(writer, 'p1');
  assert.deepEqual([await old(), await at('/offer-2028/')], [[], undefined]);
});

test('a new page that takes a redirected address keeps it from the page that had it', async () => {
  const { storage, at } = await redirecting();
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  const taker = { '@type': 'WebPage', '@id': 'p4', url: '/old-offer/', name: 'p4', text: '' };
  await storage.save(writer, [{ document: taker, openedAt: null }]);
  assert.equal(await at('/old-offer/'), 'p2', 'a draft does not stop the redirect');
  await storage.publish(writer, 'p4');
  assert.equal(await at('/old-offer/'), 'p4');
  await storage.archive(writer, 'p4');
  assert.deepEqual([await at('/old-offer/'), await at('/offer/')], [undefined, 'p2']);

  const page = await storage.get(writer, { id: 'p2' });
  await storage.save(writer, [{ document: { ...page, previousUrls: [{ '@id': 'r9', url: '/then/' }] }, openedAt: page.dateModified }]);
  await storage.publish(writer, 'p2');
  const { dateModified } = await storage.get(writer, { id: 'p2' });
  await storage.save(writer, [{ document: { ...page, previousUrls: [] }, openedAt: dateModified }]);
  await storage.save(writer, [{ document: { ...taker, '@id': 'p5', url: '/then/' }, openedAt: null }]);
  await storage.publish(writer, 'p5');
  await storage.archive(writer, 'p5');
  assert.equal(await at('/then/'), undefined, 'also from a page whose draft no longer has it');

  const offer = await storage.get(writer, { id: 'p1' });
  await storage.save(writer, [
    { document: { ...offer, previousUrls: [{ '@id': 'r1', url: '/old-offer/' }] }, openedAt: offer.dateModified },
  ]);
  await storage.publish(writer, 'p1');
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  assert.equal(await at('/old-offer/'), 'p2');
  await storage.restore(writer, 'p4');
  assert.equal(await at('/old-offer/'), 'p4');
  await storage.archive(writer, 'p4');
  assert.equal(await at('/old-offer/'), undefined, 'also when it comes back from the archive');

  const set = { '@type': 'UpdateAction', '@id': 'c4w9', name: 'Set', actionStatus: 'ActiveActionStatus' };
  await storage.save(writer, [{ document: { ...set, startTime: new Date().toISOString() }, openedAt: null }]);
  const stored = await storage.get(writer, { id: 'p1' });
  await storage.save(writer, [{ document: { ...stored, name: 'Edited' }, openedAt: stored.dateModified }], { changeSet: 'c4w9' });
  await storage.publish(writer, 'c4w9');
  assert.equal(await at('/offer/'), 'p1');
  await storage.archive(writer, 'p1');
  assert.equal(await at('/offer/'), undefined, 'also when it goes live with a change set');
});

test('a redirect stays until the page is live, and goes when the page is deleted for good', async () => {
  const { storage, at } = await redirecting();
  await storage.unpublish(writer, 'p1', { redirect: 'p2' });
  const draft = await storage.get(writer, { id: 'p1' });
  assert.equal(await at('/offer/'), 'p2');
  await storage.save(writer, [{ document: { ...draft, url: '/offer-2999/' }, openedAt: draft.dateModified }]);
  assert.equal(await at('/offer/'), 'p2');
  await storage.publish(writer, 'p1');
  assert.ok((await storage.urls(visitor)).includes('/offer/'));
  await storage.unpublish(writer, 'p1');
  assert.equal(await at('/offer/'), undefined, 'nothing chosen this time');
  await storage.archive(writer, 'p1');
  await storage.delete(writer, 'p1');
  assert.equal(await at('/offer/'), undefined);
  assert.equal((await storage.urls(visitor)).includes('/offer/'), false);
});

test('a page chosen with the time to unpublish is where visitors go then, and nothing while it is off the site', async () => {
  const { storage, at } = await redirecting();
  const unpublishTime = '2999-01-01T00:00:00.000Z';
  const other = { kind: 'account', id: 'other' };
  await assert.rejects(storage.schedule(writer, 'p1', { redirect: 'p2' }), /needs a time to unpublish/);
  await assert.rejects(storage.schedule(writer, 'p1', { unpublishTime, redirect: 'p3' }), /is not a live page/);
  await storage.schedule(writer, 'p1', { unpublishTime });
  assert.equal((await storage.schedule(other, 'p1', { redirect: 'p2' })).redirect, 'p2');
  await storage.schedule(writer, 'p1', { publishTime: '2998-01-01T00:00:00Z' });
  await storage.schedule(writer, 'p1', { publishTime: null });
  assert.deepEqual(await storage.scheduled(), [{ id: 'p1', unpublishTime, redirect: 'p2' }]);
  await storage.unpublish(writer, 'p2');
  await storage.unpublish(writer, 'p1', { scheduledTime: unpublishTime, redirect: 'p2' });
  assert.equal(await at('/offer/'), undefined);
  await storage.publish(writer, 'p2');
  assert.equal(await at('/offer/'), 'p2');

  await storage.publish(writer, 'p1');
  await storage.schedule(writer, 'p1', { unpublishTime, redirect: 'p2' });
  await storage.schedule(writer, 'p1', { redirect: null });
  assert.deepEqual(await storage.scheduled(), [{ id: 'p1', unpublishTime }]);
  await storage.schedule(writer, 'p1', { redirect: 'p2' });
  assert.equal((await storage.schedule(writer, 'p1', { unpublishTime: null })).redirect, null);
});

test('a redirect on an archived page’s address works until a new page is published there', async () => {
  const storage = await store();
  const at = async (url) => (await storage.get(visitor, { url }))?.['@id'];
  const old = { '@type': 'WebPage', '@id': 'p1', url: '/old/', name: 'Old', text: '' };
  const home = { '@type': 'WebPage', '@id': 'p2', url: '/now/', name: 'Now', text: '' };
  await storage.save(writer, [
    { document: old, openedAt: null },
    { document: home, openedAt: null },
  ]);
  await storage.publish(writer, 'p1');
  await storage.publish(writer, 'p2');
  await storage.archive(writer, 'p1');
  assert.equal(await at('/old/'), undefined);
  const { dateModified } = await storage.get(writer, { id: 'p2' });
  await storage.save(writer, [
    {
      document: {
        ...home,
        previousUrls: [
          { '@id': 'r1', url: '/old/' },
          { '@id': 'r2', url: '/older/' },
        ],
      },
      openedAt: dateModified,
    },
  ]);
  await storage.publish(writer, 'p2');
  assert.equal(await at('/old/'), 'p2');
  const before = await storage.get(writer, { id: 'p2' });
  await new Promise((done) => setTimeout(done, 5));
  await storage.save(writer, [{ document: { ...old, '@id': 'p3', name: 'New' }, openedAt: null }]);
  assert.equal(await at('/old/'), 'p2', 'a draft does not stop the redirect');
  await storage.publish(writer, 'p3');
  assert.equal(await at('/old/'), 'p3');
  const moved = await storage.get(writer, { id: 'p2' });
  assert.deepEqual((await storage.get(visitor, { id: 'p2' })).previousUrls, [{ '@id': 'r2', url: '/older/' }]);
  const stale = { ...home, previousUrls: [{ '@id': 'r1', url: '/old/' }] };
  assert.deepEqual(await storage.save(writer, [{ document: stale, openedAt: before.dateModified }]), { conflicts: ['p2'] });
  await storage.save(writer, [{ document: moved, openedAt: moved.dateModified }]);
  await assert.rejects(storage.restore(writer, 'p1'), /another page has \/old\//);
});

test('an old address that two live pages share leads to the one that was made first', async () => {
  const storage = await store();
  for (const [id, url] of [
    ['p1', '/z/'],
    ['p2', '/a/'],
  ]) {
    const document = { ...page, '@id': id, url, previousUrls: [{ '@id': `r-${id}`, url: '/old/' }] };
    await storage.save(writer, [{ document, openedAt: null }]);
    await storage.publish(writer, id);
  }
  assert.equal((await storage.get(visitor, { url: '/old/' }))['@id'], 'p1');
});

test('a visit to an address nobody has never reads the rows without an address', async () => {
  const connection = sqliteConnection(':memory:');
  const asked = [];
  const storage = await store({ ...connection, run: (sql, args) => (asked.push([sql, args]), connection.run(sql, args)) });
  asked.length = 0;
  assert.equal(await storage.get(visitor, { url: '/nowhere/' }), null);
  const steps = [];
  for (const [sql, args] of [...asked]) steps.push(...(await connection.run(`EXPLAIN QUERY PLAN ${sql}`, args)));
  const read = steps.map(({ detail }) => detail).filter((detail) => / rows\b/.test(detail));
  assert.ok(read.length);
  for (const detail of read) assert.match(detail, /^SEARCH rows USING INDEX sqlite_autoindex_rows_/);
});

test('a visitor never gets a person’s email, and an archived page is deleted only after archiving', async () => {
  const storage = await store();
  const person = { '@type': 'Person', '@id': 'u5n2', name: 'Sam', email: 'sam@example.com' };
  await storage.save(writer, [{ document: person, openedAt: null }]);
  await storage.publish(writer, 'u5n2');
  assert.equal((await storage.get(visitor, { id: 'u5n2' })).email, undefined);
  assert.equal((await storage.get(writer, { id: 'u5n2' })).email, 'sam@example.com');

  await assert.rejects(storage.delete(writer, 'u5n2'));
  await storage.archive(writer, 'u5n2');
  await storage.delete(writer, 'u5n2');
  assert.equal(await storage.get(writer, { id: 'u5n2' }), null);
  assert.deepEqual(await storage.history(writer, 'u5n2'), []);
});

test('list filters by a rule on a field inside the document', async () => {
  const storage = await store();
  const product = (id, price) => ({ '@type': 'Product', '@id': id, name: id, offers: { price } });
  await storage.save(writer, [
    { document: product('a1', 10), openedAt: null },
    { document: product('a2', 30), openedAt: null },
  ]);
  const found = await storage.list(writer, {
    type: 'Product',
    filter: { match: 'all', rules: [{ field: 'offers.price', comparison: 'lessThan', value: 20 }] },
  });
  assert.deepEqual(
    found.map((each) => each['@id']),
    ['a1'],
  );
});

test('a save that races another save between its read and its write is refused and changes nothing', async () => {
  const connection = sqliteConnection(':memory:');
  const storage = await store(connection);
  const { saved } = await storage.save(writer, [{ document: page, openedAt: null }]);
  const batch = connection.batch;
  connection.batch = async (statements) => {
    connection.batch = batch;
    await storage.save(writer, [{ document: { ...page, name: 'First' }, openedAt: saved[0].dateModified }]);
    return batch(statements);
  };
  const result = await storage.save(writer, [{ document: { ...page, name: 'Second' }, openedAt: saved[0].dateModified }]);
  assert.deepEqual(result, { conflicts: ['p3k9w'] });
  assert.equal((await storage.get(writer, { id: 'p3k9w' })).name, 'First');
});

test('the same storage runs on a D1 binding, whose batch is one transaction', async () => {
  const db = new DatabaseSync(':memory:');
  const binding = {
    prepare: (sql) => ({
      bind: (...args) => ({
        sql,
        args,
        all: async () => ({ results: db.prepare(sql).all(...args), meta: { size_after: 123_456 } }),
      }),
    }),
    batch: async (prepared) => {
      db.exec('BEGIN');
      try {
        for (const { sql, args } of prepared) db.prepare(sql).run(...args);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
  };
  const storage = await store(d1Connection(binding));
  await storage.save(writer, [{ document: page, openedAt: null }]);
  assert.equal((await storage.get(writer, { url: '/pricing/' })).name, 'Pricing');
  assert.deepEqual(await storage.usage(), { size: 123_456, limit: D1_FREE_LIMIT });
});

test('a fixed row can be saved as it was opened', async () => {
  const storage = await store();
  const site = await storage.get(writer, { id: 'site' });
  const result = await storage.save(writer, [{ document: { ...site, name: 'Harbor Cafe' }, openedAt: site.dateModified }]);
  assert.equal(result.saved[0].name, 'Harbor Cafe');
});

test("a visitor's limit counts only what the visitor can see, and filters by the live version", async () => {
  const storage = await store();
  const post = (id, datePublished, extra = {}) => ({
    '@type': 'BlogPosting',
    '@id': id,
    url: `/${id}/`,
    name: id,
    datePublished,
    keywords: ['recipes'],
    ...extra,
  });
  await storage.save(writer, [
    { document: post('old', '2026-01-01'), openedAt: null },
    { document: post('draft', '2026-12-01', { creativeWorkStatus: 'Draft' }), openedAt: null },
  ]);
  await storage.publish(writer, 'old');
  const opened = (await storage.get(writer, { id: 'old' })).dateModified;
  await storage.save(writer, [{ document: { ...post('old', '2026-01-01'), keywords: ['news'] }, openedAt: opened }]);

  const latest = await storage.list(visitor, { type: 'BlogPosting', sort: { field: 'datePublished', direction: 'desc' }, limit: 1 });
  assert.deepEqual(
    latest.map((each) => each.name),
    ['old'],
  );
  const rules = { match: 'all', rules: [{ field: 'keywords', comparison: 'contains', value: 'news' }] };
  assert.equal((await storage.list(visitor, { filter: rules })).length, 0);
  assert.equal((await storage.list(writer, { filter: rules })).length, 1);
});

test('a post published without a date keeps its first publish date through later edits', async () => {
  const storage = await store();
  const post = { '@type': 'BlogPosting', '@id': 'b7q2', url: '/news/', name: 'News' };
  const [saved] = (await storage.save(writer, [{ document: post, openedAt: null }])).saved;
  await storage.publish(writer, post['@id']);
  const { datePublished } = await storage.get(visitor, { id: post['@id'] });
  assert.ok(datePublished);

  await storage.save(writer, [{ document: { ...saved, name: 'Edited' }, openedAt: saved.dateModified }]);
  await storage.publish(writer, post['@id']);
  const [live] = await storage.list(visitor, { type: 'BlogPosting' });
  assert.deepEqual([live.name, live.datePublished], ['Edited', datePublished]);

  const [later] = (await storage.save(writer, [{ document: { ...live, datePublished: '2999-01-01' }, openedAt: live.dateModified }])).saved;
  await storage.publish(writer, post['@id']);
  assert.equal((await storage.get(visitor, { id: post['@id'] })).datePublished, '2999-01-01', 'a later date never delays it');
  const { datePublished: _removed, ...now } = later;
  await storage.save(writer, [{ document: now, openedAt: later.dateModified }]);
  await storage.publish(writer, post['@id']);
  assert.equal((await storage.get(visitor, { id: post['@id'] })).datePublished, datePublished);
});

test('a save and a discarded change set leave a published page at its address and date', async () => {
  const storage = await store();
  const live = { ...page, text: '', datePublished: '2999-01-01' };
  const [saved] = (await storage.save(writer, [{ document: live, openedAt: null }])).saved;
  await storage.publish(writer, page['@id']);
  const shown = async () => (await storage.list(visitor, { type: 'WebPage' })).map(({ url, datePublished }) => [url, datePublished]);

  const edited = { ...live, url: '/new/', datePublished: '2020-01-01' };
  const [later] = (await storage.save(writer, [{ document: edited, openedAt: saved.dateModified }])).saved;
  assert.deepEqual(await shown(), [['/pricing/', '2999-01-01']]);

  await new Promise((done) => setTimeout(done, 5));
  await storage.save(writer, [{ document: changeSet({ startTime: new Date().toISOString() }), openedAt: null }]);
  await storage.save(writer, [{ document: { ...edited, url: '/newer/' }, openedAt: later.dateModified }], { changeSet: 'c4w9' });
  await storage.archive(writer, 'c4w9');
  assert.deepEqual(await shown(), [['/pricing/', '2999-01-01']]);
});

test('a save never brings an archived page back', async () => {
  const storage = await store();
  const live = { ...page, text: '' };
  await storage.save(writer, [{ document: live, openedAt: null }]);
  await storage.publish(writer, page['@id']);
  await storage.archive(writer, page['@id']);
  const { dateModified } = await storage.get(writer, { id: page['@id'] });
  await storage.save(writer, [{ document: { ...live, creativeWorkStatus: 'Published' }, openedAt: dateModified }]);
  assert.equal(await storage.get(visitor, { id: page['@id'] }), null);
});

test('a page that loses its own date is shown with the date it was first published', async () => {
  const storage = await store();
  const dated = { '@type': 'WebPage', '@id': 'p3k9w', url: '/dated/', datePublished: '2020-01-01' };
  const [saved] = (await storage.save(writer, [{ document: dated, openedAt: null }])).saved;
  await storage.publish(writer, 'p3k9w');
  const [{ startTime }] = await storage.publications(writer, 'p3k9w');
  const { datePublished: _own, ...undated } = dated;
  await storage.save(writer, [{ document: undated, openedAt: saved.dateModified }]);
  await storage.publish(writer, 'p3k9w');
  assert.equal((await storage.get(visitor, { id: 'p3k9w' })).datePublished, startTime);
});

test('a page with a later date is live with its blocks and images as soon as it is published', async () => {
  const storage = await store();
  const later = {
    '@type': 'WebPage',
    '@id': 'p3k9w',
    url: '/soon/',
    datePublished: '2999-01-01',
    text: '::block{#b4m9}',
    image: { '@id': 'cover' },
  };
  const documents = [
    later,
    { '@type': 'ItemList', '@id': 'b4m9', name: 'Plans' },
    { '@type': 'ImageObject', '@id': 'cover', name: 'Cover' },
  ];
  await storage.save(
    writer,
    documents.map((document) => ({ document, openedAt: null })),
  );
  assert.equal(await storage.get(visitor, { id: later['@id'] }), null);
  await storage.publish(writer, later['@id']);
  for (const { '@id': id } of documents) assert.ok(await storage.get(visitor, { id }), id);
  assert.deepEqual(
    (await storage.list(visitor, { type: 'WebPage' })).map(({ url }) => url),
    ['/soon/'],
  );
});

test('a page is published at its time with its latest draft, and unpublished at its time', async () => {
  const { storage, run } = await timed();
  for (const document of [block, page]) await storage.save(writer, [{ document, openedAt: null }]);
  const at = (minutes) => new Date(Date.now() + minutes * 60_000).toISOString();
  const [publishTime, unpublishTime] = [at(10), at(20)];
  await storage.schedule(writer, 'p3k9w', { publishTime });
  assert.deepEqual(await storage.schedule(writer, 'p3k9w', { unpublishTime }), { id: 'p3k9w', publishTime, unpublishTime, redirect: null });
  assert.deepEqual(await storage.scheduled(), [{ id: 'p3k9w', publishTime, unpublishTime }]);
  for (const document of [
    { ...page, name: 'New prices' },
    { ...block, name: 'New plans' },
  ]) {
    const { dateModified } = await storage.get(writer, { id: document['@id'] });
    await storage.save(writer, [{ document, openedAt: dateModified }]);
  }
  await run(9);
  assert.equal(await storage.get(visitor, { url: '/pricing/' }), null);
  await run(11);
  assert.equal((await storage.get(visitor, { url: '/pricing/' })).name, 'New prices');
  assert.equal((await storage.get(visitor, { id: 'b4m9' })).name, 'New plans');
  assert.deepEqual(await storage.scheduled(), [{ id: 'p3k9w', unpublishTime }]);
  await run(21);
  assert.equal(await storage.get(visitor, { url: '/pricing/' }), null);
  assert.equal((await storage.get(writer, { id: 'p3k9w' })).creativeWorkStatus, 'Draft');
  assert.deepEqual(await storage.scheduled(), []);
});

test('a promotion is published, unpublished and timed like a page, and has no address to send visitors from', async () => {
  const { storage, run } = await timed();
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up', text: '::block{#b4m9}' };
  await storage.save(
    writer,
    [promotion, block, page].map((document) => ({ document, openedAt: null })),
  );
  await storage.publish(writer, 'p3k9w');
  await storage.publish(writer, 'g6p1');
  assert.equal((await storage.get(visitor, { id: 'g6p1' })).name, 'Sign up');
  await assert.rejects(storage.unpublish(writer, 'g6p1', { redirect: 'p3k9w' }), /has no address/);
  await storage.unpublish(writer, 'g6p1');
  assert.equal(await storage.get(visitor, { id: 'g6p1' }), null);
  assert.equal((await storage.get(writer, { id: 'g6p1' })).creativeWorkStatus, 'Draft');

  const [publishTime, unpublishTime] = [10, 20].map((minutes) => new Date(Date.now() + minutes * 60_000).toISOString());
  await assert.rejects(storage.schedule(writer, 'g6p1', { publishTime, unpublishTime, redirect: 'p3k9w' }), /has no address/);
  await storage.schedule(writer, 'g6p1', { publishTime, unpublishTime });
  await run(11);
  assert.equal((await storage.get(visitor, { id: 'g6p1' })).name, 'Sign up');
  await run(21);
  assert.equal(await storage.get(visitor, { id: 'g6p1' }), null);
  assert.deepEqual(
    (await storage.publications(writer, 'g6p1')).map(({ operation }) => operation),
    ['unpublish', 'publish', 'unpublish', 'publish'],
  );
});

test('live promotions come the one published last first, without a draft or one past its end', async () => {
  const { storage, run } = await timed();
  const promotion = (id) => ({ '@type': 'WebPageElement', '@id': id, componentType: 'BasicDialog', name: id });
  await storage.save(
    writer,
    ['first', 'second', 'draft', 'ended'].map((id) => ({ document: promotion(id), openedAt: null })),
  );
  for (const id of ['ended', 'first', 'second', 'first']) {
    await storage.publish(writer, id);
    await new Promise((resolve) => setTimeout(resolve, 2));
  }
  await storage.schedule(writer, 'ended', { unpublishTime: new Date(Date.now() + 60_000).toISOString() });
  await run(2);
  const live = await storage.list(visitor, { type: 'WebPageElement', filter: PROMOTIONS, sort: LAST_PUBLISHED });
  assert.deepEqual(
    live.map((document) => document['@id']),
    ['first', 'second'],
  );
  assert.ok(live[0].publication.startDate > live[1].publication.startDate);
});

test('a page with a line for a promotion places nothing, so it never publishes, archives or takes over the promotion', async () => {
  const storage = await store();
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up', text: '::block{#b4m9}' };
  const line = { ...page, text: '::block{#g6p1}' };
  await storage.save(
    writer,
    [promotion, block, line].map((document) => ({ document, openedAt: null })),
  );
  await storage.publish(writer, 'p3k9w');
  assert.equal(await storage.get(visitor, { id: 'g6p1' }), null);
  await storage.publish(writer, 'g6p1');
  await storage.unpublish(writer, 'p3k9w');
  await storage.archive(writer, 'p3k9w');
  assert.equal((await storage.get(visitor, { id: 'g6p1' })).name, 'Sign up');
  assert.equal((await storage.get(visitor, { id: 'b4m9' })).name, block.name);
  await storage.restore(writer, 'p3k9w');
  assert.equal((await storage.get(writer, { id: 'p3k9w' })).text, line.text);
  await storage.unpublish(writer, 'g6p1');
  assert.equal(await storage.get(visitor, { id: 'g6p1' }), null);
});

test('a stored document never becomes a promotion or stops being one', async () => {
  const storage = await store();
  const promotion = { '@type': 'WebPageElement', '@id': 'g6p1', componentType: 'BasicDialog', name: 'Sign up' };
  const save = async (document) =>
    storage.save(writer, [{ document, openedAt: (await storage.get(writer, { id: document['@id'] }))?.dateModified ?? null }]);
  await save(promotion);
  await save({ ...promotion, '@id': 'b4m9', componentType: 'SiteTitle' });
  await assert.rejects(save({ ...promotion, componentType: 'SiteTitle' }), /g6p1/);
  await assert.rejects(save({ ...promotion, '@id': 'b4m9' }), /b4m9/);
  await save({ ...promotion, componentType: 'ModalBottomSheet' });
  assert.equal((await storage.get(writer, { id: 'g6p1' })).componentType, 'ModalBottomSheet');
});

test('a page whose two times both passed while the site was down ends unpublished', async () => {
  const { storage, run } = await timed();
  await storage.save(writer, [{ document: { ...page, text: '' }, openedAt: null }]);
  await storage.publish(writer, 'p3k9w');
  await storage.schedule(writer, 'p3k9w', { publishTime: '2020-01-01T08:00:00Z', unpublishTime: '2020-01-02T08:00:00Z' });
  await run(0);
  await run(1);
  assert.equal(await storage.get(visitor, { id: 'p3k9w' }), null);
  assert.deepEqual(await storage.scheduled(), []);
});

test('a time that no longer applies goes, and a task whose time was moved does nothing', async () => {
  const { storage } = await timed();
  await storage.save(writer, [{ document: { ...page, text: '' }, openedAt: null }]);
  const both = { publishTime: '2999-01-01T00:00:00.000Z', unpublishTime: '2999-02-01T00:00:00.000Z' };
  const set = () => storage.schedule(writer, 'p3k9w', both);
  await set();
  await storage.schedule(writer, 'p3k9w', { publishTime: null });
  assert.deepEqual(await storage.scheduled(), [], 'a page that is not live loses both');
  await set();
  assert.deepEqual(await storage.publish(writer, 'p3k9w', { scheduledTime: '2020-01-01T00:00:00.000Z' }), []);
  assert.equal(await storage.get(visitor, { id: 'p3k9w' }), null);
  await storage.publish(writer, 'p3k9w');
  assert.deepEqual(await storage.scheduled(), [{ id: 'p3k9w', unpublishTime: both.unpublishTime }]);
  assert.deepEqual(await storage.unpublish(writer, 'p3k9w', { scheduledTime: '2020-01-01T00:00:00.000Z' }), []);
  await set();
  await storage.unpublish(writer, 'p3k9w');
  assert.deepEqual(await storage.scheduled(), [{ id: 'p3k9w', publishTime: both.publishTime }]);
  await storage.archive(writer, 'p3k9w');
  assert.deepEqual(await storage.scheduled(), []);
  await assert.rejects(set(), /not a page or promotion that can have a time/);
});

const during = async (change) => {
  const connection = sqliteConnection(':memory:');
  const storage = openStorage(connection);
  await storage.setup();
  await storage.save(writer, [{ document: { ...page, text: '' }, openedAt: null }]);
  let changed = false;
  const slower = openStorage({
    ...connection,
    batch: async (statements) => {
      if (!changed) await change(storage);
      changed = true;
      return connection.batch(statements);
    },
  });
  return { storage, slower };
};

test('a page archived while its time is set gets no time', async () => {
  const { storage, slower } = await during((site) => site.archive(writer, 'p3k9w'));
  await assert.rejects(slower.schedule(writer, 'p3k9w', { publishTime: '2999-01-01T00:00:00Z' }), /changed while its time was set/);
  assert.deepEqual(await storage.scheduled(), []);
});

test('a time set while another is set is kept, and a task that ran in between does not come back', async () => {
  const [publishTime, unpublishTime] = ['2999-01-01T00:00:00.000Z', '2999-02-01T00:00:00.000Z'];
  const both = await during((site) => site.schedule(writer, 'p3k9w', { unpublishTime }));
  await both.storage.publish(writer, 'p3k9w');
  await assert.rejects(both.slower.schedule(writer, 'p3k9w', { publishTime }), /changed while its time was set/);
  assert.deepEqual(await both.storage.scheduled(), [{ id: 'p3k9w', unpublishTime }]);

  const sent = await during((site) => site.schedule(writer, 'p3k9w', { redirect: 'p2' }));
  await sent.storage.publish(writer, 'p3k9w');
  await sent.storage.save(writer, [{ document: { ...page, '@id': 'p2', url: '/now/', text: '' }, openedAt: null }]);
  await sent.storage.publish(writer, 'p2');
  await sent.storage.schedule(writer, 'p3k9w', { unpublishTime });
  await assert.rejects(sent.slower.schedule(writer, 'p3k9w', { publishTime }), /changed while its time was set/);
  assert.deepEqual(await sent.storage.scheduled(), [{ id: 'p3k9w', unpublishTime, redirect: 'p2' }]);

  const ran = await during((site) => site.publish(writer, 'p3k9w'));
  await ran.storage.publish(writer, 'p3k9w');
  await ran.storage.schedule(writer, 'p3k9w', { publishTime });
  await assert.rejects(ran.slower.schedule(writer, 'p3k9w', { unpublishTime }), /changed while its time was set/);
  assert.deepEqual(await ran.storage.scheduled(), []);
});

test('a block two pages share stays while one of them is live, also when the other changes during an unpublish', async () => {
  const shared = async (change) => {
    const { storage, slower } = await during(change);
    for (const document of [block, { ...other, text: page.text }]) await storage.save(writer, [{ document, openedAt: null }]);
    const { dateModified } = await storage.get(writer, { id: 'p3k9w' });
    await storage.save(writer, [{ document: page, openedAt: dateModified }]);
    await storage.publish(writer, 'p3k9w');
    return { storage, slower };
  };
  const published = await shared((site) => site.publish(writer, 'p8x2k'));
  await published.slower.unpublish(writer, 'p3k9w');
  assert.equal((await published.storage.get(visitor, { id: 'b4m9' }))?.['@id'], 'b4m9');

  const left = await shared((site) => site.unpublish(writer, 'p8x2k'));
  await left.storage.publish(writer, 'p8x2k');
  await left.slower.unpublish(writer, 'p3k9w');
  assert.equal(await left.storage.get(visitor, { id: 'b4m9' }), null);
});

test('a page can be unpublished while another page only mentions its block, or places it in an archived block', async () => {
  const outer = { ...block, '@id': 'o1', text: '::block{#b4m9}' };
  const cases = [
    { blocks: [block], text: page.text, elsewhere: { text: '', description: 'Write ::block{#b4m9} to place it' } },
    { blocks: [block, outer], text: '::block{#o1}', elsewhere: { text: '::block{#o1}' }, archived: 'o1' },
  ];
  for (const { blocks, text, elsewhere, archived } of cases) {
    const storage = await store();
    const documents = [...blocks, { ...page, text }, { ...page, '@id': 'p8x2k', url: '/other/', ...elsewhere }];
    for (const document of documents) await storage.save(writer, [{ document, openedAt: null }]);
    for (const id of ['p3k9w', 'p8x2k']) await storage.publish(writer, id);
    if (archived) await storage.archive(writer, archived);
    await storage.unpublish(writer, 'p3k9w');
    assert.equal(await storage.get(visitor, { id: 'p3k9w' }), null);
    assert.equal(await storage.get(visitor, { id: 'b4m9' }), null);
  }
});

test('an app saves nothing that got a publish time while it saved', async () => {
  for (const placed of [block, { ...block, '@type': 'Event' }]) {
    const change = (site) => site.schedule(writer, 'p3k9w', { publishTime: '2999-01-01T00:00:00Z' });
    const { storage, slower } = await during(change);
    await storage.save(writer, [{ document: placed, openedAt: null }]);
    const opened = await storage.get(writer, { id: 'p3k9w' });
    await storage.save(writer, [{ document: page, openedAt: opened.dateModified }]);
    const { dateModified } = await storage.get(writer, { id: 'b4m9' });
    const changes = [{ document: { ...placed, name: 'By an app' }, openedAt: dateModified }];
    await assert.rejects(slower.save({ kind: 'app', id: 'blog' }, changes));
    assert.equal((await storage.get(writer, { id: 'b4m9' })).name, undefined);
  }
});

test('an open action that is not a change set is saved like any document', async () => {
  const storage = await store();
  const booking = {
    '@type': 'ReserveAction',
    '@id': 'r1',
    actionStatus: 'ActiveActionStatus',
    object: { '@type': 'Event', name: 'Course' },
  };
  assert.equal((await storage.save(writer, [{ document: booking, openedAt: null }])).saved.length, 1);
});

test('a time that cannot work is refused, and a page has a time of its own or is in a change set, never both', async () => {
  const { storage } = await timed();
  await storage.save(writer, [{ document: { ...page, text: '' }, openedAt: null }]);
  const set = (times) => storage.schedule(writer, 'p3k9w', times);
  await assert.rejects(set({ unpublishTime: '2999-01-01T00:00:00Z' }), /needs a time to publish/);
  await assert.rejects(set({ publishTime: '2999-02-01T00:00:00Z', unpublishTime: '2999-01-01T00:00:00Z' }), /comes after/);
  for (const publishTime of ['soon', '2999-01-01', '2999-01-01T08:00', '+012999-01-01T08:00:00Z'])
    await assert.rejects(set({ publishTime }), /with a Z or an offset/);
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  const join = async () => {
    const saved = await storage.get(writer, { id: 'p3k9w' });
    return storage.save(writer, [{ document: { ...saved, name: 'In the set' }, openedAt: saved.dateModified }], { changeSet: 'c4w9' });
  };
  await set({ publishTime: '2999-01-01T00:00:00Z' });
  await assert.rejects(join(), /time of its own/);
  const preset = changeSet({ '@id': 'c7r2', object: [{ '@id': 'p3k9w' }] });
  await assert.rejects(storage.save(writer, [{ document: preset, openedAt: null }]), /time of its own/);
  await set({ publishTime: null });
  await join();
  await assert.rejects(set({ publishTime: '2999-01-01T00:00:00Z' }), /in the change set/);
});

test('a site that sets no limit keeps 50 revisions of a document', async () => {
  const storage = await store();
  let openedAt = null;
  for (let save = 1; save <= 52; save++)
    openedAt = (await storage.save(writer, [{ document: { ...page, name: `Save ${save}` }, openedAt }])).saved[0].dateModified;
  const names = (await storage.history(writer, 'p3k9w')).map((revision) => revision.data.name);
  assert.equal(names.length, 50);
  assert.equal(names[0], 'Save 52');
  assert.equal(names.at(-1), 'Save 3');
});

test('discarding a change set brings a page back after more saves than the history keeps', async () => {
  const storage = await store();
  let openedAt = (await storage.save(writer, [{ document: page, openedAt: null }])).saved[0].dateModified;
  await storage.publish(writer, 'p3k9w');
  await new Promise((resolve) => setTimeout(resolve, 5));
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  for (let save = 1; save <= 52; save++)
    openedAt = (await storage.save(writer, [{ document: { ...page, name: `Save ${save}` }, openedAt }], { changeSet: 'c4w9' })).saved[0]
      .dateModified;
  assert.equal((await storage.history(writer, 'c4w9')).length, 50);
  await storage.archive(writer, 'c4w9');
  const restored = await storage.get(writer, { id: 'p3k9w' });
  assert.deepEqual([restored.name, restored.creativeWorkStatus], [page.name, undefined]);
  assert.equal((await storage.get(visitor, { url: page.url }))?.name, page.name);
});

const changeSet = (extra = {}) => ({
  '@type': 'UpdateAction',
  '@id': 'c4w9',
  name: 'New spring prices',
  agent: { '@id': 'u5n2' },
  actionStatus: 'ActiveActionStatus',
  startTime: new Date().toISOString(),
  object: [],
  ...extra,
});

const other = { '@type': 'WebPage', '@id': 'p8x2k', url: '/spring/', name: 'Spring', text: '' };

test('a change set publishes every document in it with their blocks, or none', async () => {
  const storage = await store();
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  await storage.save(
    writer,
    [
      { document: page, openedAt: null },
      { document: block, openedAt: null },
      { document: other, openedAt: null },
    ],
    { changeSet: 'c4w9' },
  );
  assert.deepEqual(
    (await storage.get(writer, { id: 'c4w9' })).object.map((member) => member['@id']),
    ['p3k9w', 'b4m9', 'p8x2k'],
  );
  assert.equal(await storage.get(visitor, { id: 'c4w9' }), null);
  assert.equal(await storage.get(visitor, { url: '/spring/' }), null);

  await storage.save(writer, [{ document: changeSet({ '@id': 'c9z1', object: [{ '@id': 'gone' }] }), openedAt: null }]);
  await assert.rejects(storage.publish(writer, 'c9z1'), /does not exist/);

  await storage.publish(writer, 'c4w9');
  assert.equal((await storage.get(visitor, { url: '/spring/' })).name, 'Spring');
  assert.equal((await storage.get(visitor, { id: 'b4m9' })).componentType, 'StandardList');
  const done = await storage.get(writer, { id: 'c4w9' });
  assert.equal(done.actionStatus, 'CompletedActionStatus');
  assert.ok(done.endTime);
});

test('a document is in one open change set at a time, and the refusal names the set that holds it', async () => {
  const storage = await store();
  await storage.save(writer, [
    { document: changeSet(), openedAt: null },
    { document: changeSet({ '@id': 'c9z1', name: 'Autumn' }), openedAt: null },
  ]);
  await storage.save(writer, [{ document: other, openedAt: null }], { changeSet: 'c4w9' });
  await assert.rejects(
    storage.save(writer, [{ document: other, openedAt: (await storage.get(writer, { id: 'p8x2k' })).dateModified }], { changeSet: 'c9z1' }),
    /New spring prices/,
  );
  await storage.publish(writer, 'c4w9');
  await assert.rejects(
    storage.save(writer, [{ document: { ...other, '@id': 'p1', url: '/p1/' }, openedAt: null }], { changeSet: 'c4w9' }),
    /not an open change set/,
  );
});

test('discarding a change set restores what was there before and archives what it created', async () => {
  const storage = await store();
  await storage.save(writer, [{ document: page, openedAt: null }]);
  await new Promise((resolve) => setTimeout(resolve, 5));
  await storage.save(writer, [{ document: changeSet(), openedAt: null }]);
  await storage.save(
    writer,
    [
      { document: { ...page, name: 'Edited in the set' }, openedAt: (await storage.get(writer, { id: 'p3k9w' })).dateModified },
      { document: other, openedAt: null },
    ],
    { changeSet: 'c4w9' },
  );
  await storage.archive(writer, 'c4w9');
  assert.equal((await storage.get(writer, { id: 'p3k9w' })).name, 'Pricing');
  assert.equal((await storage.get(writer, { id: 'p8x2k' })).creativeWorkStatus, 'Archived');
  assert.equal((await storage.get(writer, { id: 'c4w9' })).creativeWorkStatus, 'Archived');
  assert.equal((await storage.history(writer, 'p3k9w'))[0].data.name, 'Pricing');
});

test('a publish takes the media it uses that was never live with it, and no archived or already live record', async () => {
  const storage = await store();
  const record = (id, rest) => ({ '@type': 'ImageObject', '@id': id, name: id, ...rest });
  const create = async (...documents) =>
    storage.save(
      writer,
      await Promise.all(
        documents.map(async (document) => ({
          document,
          openedAt: (await storage.get(writer, { id: document['@id'] }))?.dateModified ?? null,
        })),
      ),
    );
  await create(record('live'), record('gone'));
  await storage.publish(writer, 'live');
  await storage.archive(writer, 'gone');
  await create(
    record('live', { name: 'newer draft' }),
    record('film', { '@type': 'VideoObject', thumbnail: { '@id': 'poster' } }),
    record('poster'),
    record('cover'),
    { ...page, image: { '@id': 'cover', focalPoint: [0.5, 0.5] }, shareImage: { '@id': 'gone' }, logo: { '@id': 'live' } },
    { ...block, itemListElement: [{ '@type': 'ListItem', item: { '@id': 'film' } }] },
  );

  await storage.publish(writer, 'p3k9w');
  const names = await Promise.all(
    ['cover', 'film', 'poster', 'gone', 'live'].map(async (id) => (await storage.get(visitor, { id }))?.name),
  );
  assert.deepEqual(names, ['cover', 'film', 'poster', undefined, 'live']);
});

test('a publish takes a file its text or a block names by address with it, and no other file', async () => {
  const storage = await store();
  const file = (id, type = 'ImageObject') => ({ '@type': type, '@id': id, contentUrl: `/media/2026/12/a-${id}.webp` });
  const crop = { ...file('m1'), contentUrl: `${file('crop').contentUrl}#format=3:2&crop=0,0,50,50` };
  await storage.save(
    writer,
    [
      { ...file('text'), encoding: [{ '@type': 'ImageObject', contentUrl: '/media/2026/12/a-text-480.webp', width: 480, height: 320 }] },
      ...['crop', 'other', '480'].map((id) => file(id)),
      file('film', 'VideoObject'),
      { ...file('text'), '@id': 'copy' },
      crop,
      { ...page, text: `![Dinner](${file('text').contentUrl})\n\n::block{#${block['@id']}}` },
      {
        ...block,
        itemListElement: [{ '@type': 'ListItem', item: { '@type': 'Thing', image: { '@id': 'm1' }, video: file('film').contentUrl } }],
      },
    ].map((document) => ({ document, openedAt: null })),
  );
  await storage.publish(writer, page['@id']);
  const live = await Promise.all(
    ['text', 'crop', 'film', 'other', 'copy', '480'].map(async (id) => !!(await storage.get(visitor, { id }))),
  );
  assert.deepEqual(live, [true, true, true, false, false, false]);
});
