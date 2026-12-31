import assert from 'node:assert/strict';
import { test } from 'node:test';
import { differsOnlyInIds, HistoryLimit, repairCopies } from './copiedPages.mjs';
import { repository } from './fixtures/repository.mjs';

const file = (name) => `src/content/pages/${name}.md`;
const draft = (name) => `src/drafts/pages/${name}.md`;
const block = (id, name = id) =>
  `:::block{#${id}}\n${JSON.stringify({ '@type': 'ItemList', itemListElement: [{ '@type': 'ListItem', '@id': `${id}e`, item: { name } }] }, null, 2)}\n:::`;
const page = (id, ...blocks) => `---\nid: ${id}\ntitle: "Plans"\ndatePublished: 2026-01-01\n---\n\n${['Hi', ...blocks].join('\n\n')}\n`;
const PLANS = page('pge1', block('blk1'), block('blk2'));

/** A repository after `steps`, each the files one commit changes by name. */
const after = async (...steps) => {
  const [first, ...rest] = steps.map((step) => Object.entries(step).map(([path, text]) => ({ path, text })));
  const files = repository(Object.fromEntries(first.map(({ path, text }) => [path, text])));
  for (const changes of rest) await files.commit('Edit', changes);
  return files;
};
const repaired = async (files, answer) => {
  const { repaired: paths, unclear } = await repairCopies(files, answer);
  return { paths: paths.sort(), unclear };
};
const idsIn = (text) => [...text.matchAll(/^id: (\w+)|block\{#(\w+)|"@id": "(\w+)"/gm)].map((match) => match[1] ?? match[2] ?? match[3]);
const withoutIds = (text) => text.replace(/(id: |block\{#|"@id": ")\w+/g, '$1');

test('a copied page file gets new IDs for the page, its blocks and their entries, and nothing else changes', async () => {
  const files = await after({ [file('plans')]: PLANS }, { [file('a')]: PLANS, [draft('a')]: PLANS.replace('Hi', 'Hello') });
  assert.deepEqual(await repaired(files), { paths: [file('a'), draft('a')], unclear: [] });
  assert.equal(files.store.get(file('plans')), PLANS);
  const [live, waiting] = [file('a'), draft('a')].map((path) => files.store.get(path));
  assert.equal(new Set([...idsIn(PLANS), ...idsIn(live)]).size, 10);
  assert.deepEqual(idsIn(waiting), idsIn(live));
  assert.equal(withoutIds(live), withoutIds(PLANS));
  assert.deepEqual(await repaired(files), { paths: [], unclear: [] });
});

const keeps = (name, original, steps) =>
  test(`the original keeps its ID: ${name}`, async () => {
    const files = await after(...steps);
    const before = files.store.get(original);
    const { paths, unclear } = await repaired(files);
    assert.deepEqual(unclear, []);
    assert.equal(paths.length, 1);
    assert.equal(files.store.get(original), before);
    assert.deepEqual(await repaired(files), { paths: [], unclear: [] });
  });

keeps('it was renamed after it was copied', file('z-offers'), [
  { [file('plans')]: PLANS },
  { [file('a')]: PLANS },
  { [file('plans')]: null, [file('z-offers')]: PLANS },
]);
keeps('it was renamed twice before it was copied', file('z-offers'), [
  { [file('plans')]: PLANS },
  { [file('plans')]: null, [file('b')]: PLANS },
  { [file('b')]: null, [file('z-offers')]: PLANS.replace('Hi', 'Hello') },
  { [file('a')]: PLANS },
]);
keeps('it was archived when the copy came, and then restored', file('z'), [
  { [file('z')]: PLANS },
  { [file('z')]: null },
  { [file('a')]: PLANS },
  { [file('z')]: PLANS },
]);
keeps('it was restored in the commit that added the copy', file('z'), [
  { [file('z')]: PLANS },
  { [file('z')]: null },
  { [file('z')]: PLANS, [file('a')]: PLANS },
]);
keeps('it was only a draft until after the copy', file('z'), [
  { [draft('z')]: PLANS },
  { [file('a')]: PLANS },
  { [draft('z')]: null, [file('z')]: PLANS },
]);
keeps('its block was copied into an older page', file('z'), [
  { [file('a')]: page('pge2') },
  { [file('z')]: PLANS },
  { [file('a')]: page('pge2', block('blk1')) },
]);
keeps('its block was taken out, copied, and put back', file('z'), [
  { [file('a')]: page('pge2'), [file('z')]: PLANS },
  { [file('z')]: page('pge1', block('blk2')) },
  { [file('a')]: page('pge2', block('blk1')) },
  { [file('z')]: PLANS },
]);

const WAITING = PLANS.replace('Hi', 'Hello');
keeps('it was renamed and its unpublished changes stayed under the old name', file('our-plans'), [
  { [file('plans')]: PLANS },
  { [draft('plans')]: WAITING },
  { [file('plans')]: null, [file('our-plans')]: PLANS },
]);
keeps('it became a post and its unpublished changes stayed with the pages', 'src/content/blog/plans.md', [
  { [file('plans')]: PLANS, [draft('plans')]: WAITING },
  { [file('plans')]: null, 'src/content/blog/plans.md': PLANS },
]);
keeps('it was renamed below another page and its unpublished changes stayed', file('about/crew'), [
  { [file('about')]: page('pge2'), [file('about/team')]: PLANS, [draft('about/team')]: WAITING },
  { [file('about/team')]: null, [file('about/crew')]: PLANS },
]);
keeps('it was renamed and a version with a name of its own stayed', file('z'), [
  { [file('plans')]: PLANS, [draft('plans/summer')]: WAITING },
  { [file('plans')]: null, [file('z')]: PLANS },
]);
keeps('it was renamed and then copied back to its old name', file('z'), [
  { [file('plans')]: PLANS },
  { [file('plans')]: null, [file('z')]: PLANS },
  { [file('plans')]: PLANS },
]);

keeps('it was archived when the copy came, and then restored as a draft', draft('z'), [
  { [file('z')]: PLANS },
  { [file('z')]: null },
  { [file('a')]: PLANS },
  { [draft('z')]: PLANS },
]);
const TAKEN_OUT = page('pge1', block('blk2'));
const PASTED = [
  { [file('a')]: page('pge2'), [file('z')]: PLANS },
  { [file('z')]: TAKEN_OUT },
  { [file('a')]: page('pge2', block('blk1')) },
];
keeps('its block was taken out, copied, and put back in a draft', draft('z'), [...PASTED, { [draft('z')]: PLANS }]);
keeps('its block was put back in a draft and then published', file('z'), [
  ...PASTED,
  { [draft('z')]: PLANS },
  { [draft('z')]: null, [file('z')]: PLANS },
]);
keeps('it was renamed after its block was taken out, and the block was copied and put back', file('z'), [
  { [file('a')]: page('pge2'), [file('plans')]: PLANS },
  { [file('plans')]: TAKEN_OUT },
  { [file('plans')]: null, [file('z')]: TAKEN_OUT },
  { [file('a')]: page('pge2', block('blk1')) },
  { [file('z')]: PLANS },
]);

test('the first of the pages left has the ID when the original is gone', async () => {
  const files = await after({ [file('plans')]: PLANS }, { [file('z')]: PLANS }, { [file('a')]: PLANS }, { [file('plans')]: page('pge9') });
  assert.deepEqual((await repaired(files)).paths, [file('a')]);
});

const asks = (name, pages, steps) =>
  test(`nobody loses an ID before someone answers: ${name}`, async () => {
    const files = await after(...steps);
    const stored = new Map(files.store);
    assert.deepEqual(await repaired(files), { paths: [], unclear: [pages] });
    assert.deepEqual(files.store, stored);
    const [, original] = pages;
    const { paths, unclear } = await repaired(files, { original, choices: pages });
    assert.deepEqual(unclear, []);
    assert.ok(paths.length && !paths.includes(original));
    assert.equal(files.store.get(original), stored.get(original));
    assert.deepEqual(await repaired(files), { paths: [], unclear: [] });
  });

asks('both files came in one commit', [file('a'), file('b')], [{ [file('a')]: PLANS, [file('b')]: PLANS }]);
asks(
  'the page was renamed and copied in one commit',
  [file('a'), file('b')],
  [{ [file('plans')]: PLANS }, { [file('plans')]: null, [file('a')]: PLANS, [file('b')]: PLANS }],
);

asks(
  'the page was gone after it was copied, and came back',
  [file('plans'), file('z')],
  [{ [file('plans')]: PLANS }, { [file('z')]: PLANS }, { [file('plans')]: null }, { [file('plans')]: PLANS }],
);
asks(
  'the page was renamed and copied in one commit while its unpublished changes stayed',
  [file('a'), file('b'), file('plans')],
  [
    { [file('plans')]: PLANS, [draft('plans')]: WAITING },
    { [file('plans')]: null, [file('a')]: PLANS, [file('b')]: PLANS },
  ],
);

const LEFT_BEHIND = { [file('plans')]: PLANS, [draft('plans')]: WAITING };
asks(
  'the page was archived and its unpublished changes stayed, and then its text came under a new name',
  [file('plans'), file('z')],
  [LEFT_BEHIND, { [file('plans')]: null }, { [file('z')]: PLANS }],
);
asks(
  'the page was copied and then archived, and its unpublished changes stayed',
  [file('plans'), file('z')],
  [LEFT_BEHIND, { [file('z')]: PLANS }, { [file('plans')]: null }],
);

const RENAMED = [{ [file('plans')]: PLANS }, { [file('plans')]: null, [file('z')]: PLANS }];
asks(
  'the page was renamed while its unpublished changes stayed, archived, and restored',
  [file('plans'), file('z')],
  [LEFT_BEHIND, RENAMED[1], { [file('z')]: null }, { [file('z')]: PLANS }],
);
asks(
  'the page was renamed, only its unpublished changes have the block, and its old text came back under the old name',
  [file('plans'), file('z')],
  [...RENAMED, { [draft('z')]: WAITING }, { [file('z')]: page('pge2') }, { [file('plans')]: PLANS }],
);
asks(
  'the page was renamed and unpublished, and its old text came back under the old name',
  [file('plans'), file('z')],
  [...RENAMED, { [file('z')]: null, [draft('z')]: PLANS }, { [file('plans')]: PLANS }],
);

asks(
  'one of its copies is left, and another page came when the original and the other copy went',
  [file('d'), file('offers')],
  [
    { [file('plans')]: PLANS },
    { [file('b')]: PLANS, [file('d')]: PLANS },
    { [file('plans')]: null, [file('b')]: null, [file('offers')]: PLANS },
  ],
);

test('a copied page costs no more to look up when its blocks came one at a time', async () => {
  const reads = async (blocks) => {
    const texts = Array.from({ length: blocks + 1 }, (_, count) =>
      page('pge1', ...Array.from({ length: count }, (_, i) => block(`blk${i}`))),
    );
    const files = await after(...texts.map((text) => ({ [file('z')]: text })), { [file('a')]: texts.at(-1) });
    let count = 0;
    const { pagesAt, changesOf } = files;
    files.pagesAt = (commits) => (count++, pagesAt(commits));
    files.changesOf = (...at) => (count++, changesOf(...at));
    assert.deepEqual((await repaired(files)).paths, [file('a')]);
    return count;
  };
  assert.equal(await reads(12), await reads(1));
});

const readingAtMost = (most, files, isStopped = (reads) => reads > most) => {
  let reads = 0;
  const spend = () => {
    if (isStopped((reads += 1))) throw new HistoryLimit();
  };
  return {
    ...files,
    changesOf: (...args) =>
      files.changesOf(...args).map(async function* (changes) {
        for (;;) {
          spend();
          const { value, done } = await changes.next();
          if (done) return;
          yield value;
        }
      }),
    async pagesAt(commits) {
      spend();
      return files.pagesAt(commits);
    },
  };
};

test('a repair that may not read any further leaves the rest to the next one, and changes no original', async () => {
  const files = await after(
    { [file('plans')]: PLANS, [file('offers')]: page('pge2', block('blk3')) },
    { [file('a')]: PLANS },
    { [file('b')]: page('pge2', block('blk3')) },
  );
  const originals = [file('plans'), file('offers')].map((path) => files.store.get(path));
  let rounds = 0;
  for (let done; done?.repaired.length !== 0 && rounds < 9; rounds += 1) {
    done = await repairCopies(readingAtMost(12, files));
  }
  assert.ok(rounds > 1 && rounds < 5);
  assert.equal(new Set([...files.store.values()].flatMap(idsIn)).size, 2 * (5 + 3));
  assert.deepEqual(
    [file('plans'), file('offers')].map((path) => files.store.get(path)),
    originals,
  );
});

test('wherever a repair has to stop reading, the original keeps its IDs', async () => {
  for (let stop = 1; stop < 20; stop += 1) {
    const files = await after({ [file('plans')]: PLANS }, { [file('a')]: PLANS }, { [file('plans')]: null }, { [file('plans')]: PLANS });
    await repairCopies(readingAtMost(stop, files, (reads) => reads === stop));
    assert.equal(files.store.get(file('plans')), PLANS, `stopped at read ${stop}`);
  }
});

test('each repair gives some of many copies their own IDs, however little it may read', async () => {
  const names = Array.from({ length: 12 }, (_, i) => file(`town-${i}`));
  const files = await after({ [file('plans')]: PLANS }, ...names.map((name) => ({ [name]: PLANS })));
  for (let done; done?.repaired.length !== 0;) {
    done = await repairCopies(readingAtMost(40, files));
    assert.deepEqual(done.unclear, []);
  }
  assert.equal(files.store.get(file('plans')), PLANS);
  assert.equal(new Set([...files.store.values()].flatMap(idsIn)).size, 13 * 5);
});

test('a history too long for one repair leaves the question to a person', async () => {
  const files = await after(
    { [file('plans')]: PLANS },
    ...Array.from({ length: 20 }, (_, i) => ({ [file('a')]: page('pge2').replace('Hi', `Hi ${i}`) })),
    { [file('a')]: page('pge2', block('blk1')) },
  );
  const answered = (answer) => repairCopies(readingAtMost(10, files), answer);
  const known = await answered();
  assert.deepEqual([known.repaired, known.unclear], [[], [[file('a'), file('plans')]]]);
  const { changesOf } = files;
  files.changesOf = () => assert.fail('the same question read the history again');
  files.store.set(file('plans'), PLANS.replace('Hi', 'Hello'));
  assert.deepEqual((await answered({ known })).unclear, known.unclear);
  Object.assign(files, { changesOf });
  files.store.set(file('plans'), PLANS);
  assert.deepEqual((await answered({ known, original: file('plans'), choices: known.unclear[0] })).repaired, [file('a')]);
  assert.equal(files.store.get(file('plans')), PLANS);
});

test('an answer counts only for the pages the person was asked about', async () => {
  const [a, b, c] = ['a', 'b', 'c'].map(file);
  const files = await after({ [a]: page('pge1', block('blk1')), [b]: page('pge1'), [c]: page('pge3', block('blk1')) });
  const unclear = [
    [a, b],
    [a, c],
  ];
  assert.deepEqual(await repaired(files, { original: c, choices: [a, b] }), { paths: [], unclear });
  assert.deepEqual(await repaired(files, { original: a, choices: [a, b] }), { paths: [b], unclear: [[a, c]] });
});

test('a block copied in its own page keeps its ID in the first place, and the later one gets the same new ID in each version', async () => {
  const twice = page('pge1', block('blk1', 'First'), 'Text', block('blk1', 'Second'));
  const files = await after({ [file('plans')]: twice, [draft('plans')]: twice.replace('Text', 'More') });
  assert.equal((await repaired(files)).paths.length, 2);
  const [live, waiting] = [file('plans'), draft('plans')].map((path) => files.store.get(path));
  assert.equal(new Set(idsIn(live)).size, 5);
  assert.deepEqual(idsIn(waiting), idsIn(live));
  assert.deepEqual(idsIn(live).slice(0, 3), ['pge1', 'blk1', 'blk1e']);
  assert.equal(withoutIds(live), withoutIds(twice));
});

test('a copy keeps its references to other pages, and points to its own blocks', async () => {
  const menu = (id, to, own) =>
    `:::block{#${id}}\n{ "itemListElement": [{ "@id": "e1", "item": { "@id": "${to}" } }], "source": { "@id": "${own}" } }\n:::`;
  const source = page('pge1', menu('blk1', 'pge7', 'blk2'), block('blk2'));
  const files = await after({ [file('plans')]: source }, { [file('a')]: source });
  await repaired(files);
  const [, own, , to, other, second] = idsIn(files.store.get(file('a')));
  assert.equal(to, 'pge7');
  assert.equal(other, second);
  assert.ok(own !== 'blk1' && second !== 'blk2');
});

test('a block in a copy that points to its own page points to the copy', async () => {
  const source = page('pge1', ':::block{#blk1}\n{ "about": { "@id": "pge1" } }\n:::');
  const files = await after({ [file('plans')]: source }, { [file('a')]: source });
  await repaired(files);
  const now = files.store.get(file('a'));
  const [own, , about] = idsIn(now);
  assert.ok(own !== 'pge1' && about === own);
  assert.ok(differsOnlyInIds(source, now));
});

test('a commit history that cannot be read leaves the question to a person', async () => {
  const files = await after({ [file('plans')]: PLANS }, { [file('a')]: PLANS });
  const { changesOf } = files;
  files.changesOf = (paths) => paths.map(async function* () {});
  assert.deepEqual(await repaired(files), { paths: [], unclear: [[file('a'), file('plans')]] });
  Object.assign(files, { changesOf, pagesAt: async (commits) => commits.map(() => new Map()) });
  assert.deepEqual(await repaired(files), { paths: [], unclear: [[file('a'), file('plans')]] });
});

test('the order of the commits finds the original, not their dates', async () => {
  const files = await after({ [file('z')]: PLANS }, { [file('z')]: null }, { [file('a')]: PLANS }, { [file('z')]: PLANS });
  const { changesOf } = files;
  files.changesOf = (paths, from) =>
    changesOf(paths, from).map(async function* (changes) {
      for await (const change of changes) yield { ...change, savedAt: new Date(-Date.parse(change.savedAt)).toISOString() };
    });
  assert.deepEqual(await repaired(files), { paths: [file('a')], unclear: [] });
});

test('a file differs only in its IDs after it got its own, and not after someone wrote in it', async () => {
  const source = page('pge1', block('blk1'), block('blk1', 'Again'));
  const files = await after({ [file('plans')]: source }, { [file('a')]: source });
  await repaired(files);
  for (const name of ['plans', 'a']) {
    const now = files.store.get(file(name));
    assert.notEqual(now, source);
    assert.ok(differsOnlyInIds(source, now));
    for (const [from, to] of [
      ['Hi', 'Hello'],
      ['Again', 'Once'],
      ['datePublished', 'dateModified'],
    ])
      assert.ok(!differsOnlyInIds(source, now.replace(from, to)));
  }
});
