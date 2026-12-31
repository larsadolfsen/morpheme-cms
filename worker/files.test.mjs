import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blobId, TREE_MODE, treeId } from '../lib/git.mjs';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const dir = mkdtempSync(join(tmpdir(), 'files-test-'));
writeFileSync(join(dir, 'config.mjs'), "export const config = { repo: { owner: 'owner', name: 'site', branch: 'main' } };");
await build({
  entryPoints: [fileURLToPath(new URL('./files.js', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: join(dir, 'files.mjs'),
  alias: { '@site/config': join(dir, 'config.mjs') },
  logLevel: 'silent',
});
const { filesOf } = await import(pathToFileURL(join(dir, 'files.mjs')).href);
const FILE_MODE = 0o100644;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function slowBucket(delay) {
  const objects = new Map();
  const puts = new Map();
  return {
    puts,
    get: async (key) => (await wait(delay), objects.has(key) ? { arrayBuffer: async () => objects.get(key).slice().buffer } : null),
    head: async (key) => (await wait(1), objects.has(key) ? {} : null),
    put: async (key, value) => {
      puts.set(key, (puts.get(key) ?? 0) + 1);
      await wait(delay);
      objects.set(key, typeof value === 'string' ? new TextEncoder().encode(value) : new Uint8Array(value));
    },
  };
}

test('a save writes each tree to R2 once, with a slow R2', async () => {
  const text = 'Hello\n';
  const blob = await blobId(new TextEncoder().encode(text));
  const entries = [{ name: 'a.txt', oid: blob, mode: FILE_MODE, type: 'blob', binary: false }];
  const root = await treeId(entries);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const { query } = JSON.parse(init.body);
    const data = query.includes('createCommitOnBranch')
      ? { createCommitOnBranch: { commit: { oid: 'c2', tree: { oid: root }, f0: { oid: blob, object: { isBinary: false } } } } }
      : { repository: { t0: { entries: entries.map((e) => ({ ...e, object: { isBinary: false } })) } } };
    return Response.json({ data });
  };
  try {
    const bucket = slowBucket(50);
    const pending = [];
    const files = filesOf({ FILES: bucket }, 'token', { waitUntil: (p) => pending.push(p) });
    await files.save({ commit: 'c1', tree: root }, 'Save', [{ path: 'a.txt', contents: Buffer.from(text).toString('base64') }]);
    await files.finish('test');
    await Promise.all(pending);
    const trees = [...bucket.puts].filter(([key]) => key.includes('/tree/'));
    assert.ok(trees.length > 0, 'the tree was not written');
    for (const [key, n] of trees) assert.equal(n, 1, `${key} was written ${n} times`);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('the pages of a very large site are read in as many requests as one save can make, and never past a limit', async () => {
  const realFetch = globalThis.fetch;
  let asked = 0;
  globalThis.fetch = async (_url, init) => {
    asked++;
    const objects = JSON.parse(init.body).query.matchAll(/(b\d+): object\(oid: "(\w+)"\)/g);
    const repository = Object.fromEntries([...objects].map(([, name, oid]) => [name, { text: `Page ${oid}`, isBinary: false }]));
    return Response.json({ data: { repository } });
  };
  try {
    const oids = Array.from({ length: 10_000 }, (_, i) => `o${i}`);
    const texts = await filesOf({}, 'token').texts(oids);
    assert.ok(oids.every((oid) => texts.get(oid) === `Page ${oid}`));
    assert.ok(asked <= 30, `${asked} requests`);

    asked = 0;
    const files = filesOf({}, 'token');
    files.stopAt(10, new Error('No more'));
    await assert.rejects(files.texts(oids), /No more/);
    assert.equal(asked, 10);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('what a save wrote is read without asking GitHub again, however deep the folder is', async () => {
  const blobOf = async (text) => ({
    oid: await blobId(new TextEncoder().encode(text)),
    mode: FILE_MODE,
    type: 'blob',
    object: { isBinary: false },
  });
  const folders = ['src', 'content', 'blog', '2024', '05'];
  const treesWith = async (text) => {
    const trees = new Map();
    let entry = { name: 'plans.md', ...(await blobOf(text)) };
    for (const name of [...folders].reverse()) {
      const entries = [entry, { name: 'other.md', ...(await blobOf(`In ${name}`)) }].sort((a, b) => (a.name < b.name ? -1 : 1));
      const oid = await treeId(entries);
      trees.set(oid, entries);
      entry = { name, oid, mode: TREE_MODE, type: 'tree' };
    }
    const root = await treeId([entry]);
    return { root, trees: trees.set(root, [entry]) };
  };
  const before = await treesWith('Old');
  const after = await treesWith('New');
  const realFetch = globalThis.fetch;
  let asked = 0;
  globalThis.fetch = async (_url, init) => {
    asked++;
    const { query } = JSON.parse(init.body);
    if (query.includes('createCommitOnBranch'))
      return Response.json({
        data: { createCommitOnBranch: { commit: { oid: 'c2', tree: { oid: after.root }, f0: await blobOf('New') } } },
      });
    const trees = [...query.matchAll(/(t\d+): object\(oid: "(\w+)"\)/g)];
    return Response.json({
      data: { repository: Object.fromEntries(trees.map(([, name, oid]) => [name, { entries: before.trees.get(oid) }])) },
    });
  };
  try {
    const files = filesOf({}, 'token');
    const path = [...folders, 'plans.md'].join('/');
    await files.entriesAt(before.root, [path]);
    asked = 0;
    await files.save({ commit: 'c1', tree: before.root }, 'Save', [{ path, contents: Buffer.from('New').toString('base64') }]);
    const [saved] = await files.entriesAt(after.root, [path]);
    assert.equal((await files.texts([saved.oid])).get(saved.oid), 'New');
    assert.equal(asked, 1);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test('the pages of a large site are read from R2 at once, not one by one', async () => {
  const realFetch = globalThis.fetch;
  const texts = await Promise.all(
    Array.from({ length: 1500 }, async (_, i) => {
      const text = `Page ${i}`;
      return [await blobId(new TextEncoder().encode(text)), text];
    }),
  );
  const byOid = new Map(texts);
  let asked = 0;
  globalThis.fetch = async (_url, init) => {
    asked++;
    const objects = JSON.parse(init.body).query.matchAll(/(b\d+): object\(oid: "(\w+)"\)/g);
    const repository = Object.fromEntries([...objects].map(([, name, oid]) => [name, { text: byOid.get(oid), isBinary: false }]));
    return Response.json({ data: { repository } });
  };
  try {
    const bucket = slowBucket(0);
    let calls = 0;
    const counted = Object.fromEntries(['get', 'head', 'put'].map((name) => [name, (...sent) => (calls++, bucket[name](...sent))]));
    const readAll = async (wanted = byOid, together = 'pages') => {
      calls = 0;
      asked = 0;
      const files = filesOf({ FILES: counted }, 'token');
      const read = await files.texts([...wanted.keys()], { together });
      await files.finish('test');
      assert.deepEqual([...read], [...wanted]);
      return { calls, asked };
    };
    const first = await readAll();
    assert.ok(first.calls < 10, `the first read made ${first.calls} calls to R2`);
    const [oid] = texts[0];
    byOid.delete(oid);
    byOid.set(await blobId(new TextEncoder().encode('A new page')), 'A new page');
    const second = await readAll();
    assert.ok(second.calls < 10, `the second read made ${second.calls} calls to R2`);
    assert.equal(second.asked, 1, 'more than the new page was read from GitHub');

    const old = new Map(
      await Promise.all(Array.from(byOid.values(), async (text) => [await blobId(new TextEncoder().encode(`Old ${text}`)), `Old ${text}`])),
    );
    const now = new Map(byOid);
    for (const [oid, text] of old) byOid.set(oid, text);
    await readAll(old, 'an old commit');
    assert.equal((await readAll(now)).asked, 0, 'the old versions took the place of the pages');
    assert.equal((await readAll(old, 'an old commit')).asked, 0, 'the pages took the place of the old versions');

    for (const key of bucket.puts.keys()) await bucket.put(key, 'damaged');
    await readAll(now);
  } finally {
    globalThis.fetch = realFetch;
  }
});
