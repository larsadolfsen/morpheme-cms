import { config } from '@site/config';
import { blobId, FILE_MODE, sortTree, TREE_MODE, treeId } from '../lib/git.mjs';

const { owner, name, branch } = config.repo;
const KEY = `${owner}/${name}`;
const API = 'https://api.github.com';
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const BATCH = 100;
const MOST_BATCHES = 25;
const TREE = '... on Tree { entries { name oid mode type object { ... on Blob { isBinary } } } }';

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const roots = new Map();

export function filesOf(env, token, ctx) {
  if (env.SITE_FILES) return env.SITE_FILES;
  const bucket = env.FILES;
  const count = { github: 0, read: 0, written: 0 };
  const pending = [];
  const trees = new Map();
  const read = new Map();
  const started = new Set();
  let limit = { requests: Infinity };

  async function ask(url, init = {}) {
    if (count.github >= limit.requests) throw limit.error;
    count.github++;
    return fetch(url, {
      ...init,
      headers: { authorization: `Bearer ${token}`, 'user-agent': `${name}-worker`, ...init.headers },
    });
  }

  const question = (body) => ask(`${API}/graphql`, { method: 'POST', headers: { 'content-type': 'application/json' }, body });

  async function graphql(query, variables = {}) {
    const res = await question(JSON.stringify({ query, variables }));
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.errors?.length) throw new GitHubError(body.errors?.[0]?.message ?? body.message ?? '', res.status);
    return body.data;
  }

  async function stored(kind, oid) {
    if (!bucket) return null;
    try {
      count.read++;
      const object = await bucket.get(`${KEY}/${kind}/${oid}`);
      return object ? new Uint8Array(await object.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }

  function keep(kind, oid, value, check = false) {
    if (!bucket) return;
    const key = `${KEY}/${kind}/${oid}`;
    if (started.has(key)) return;
    started.add(key);
    later(
      (async () => {
        if (check) {
          count.read++;
          if (await bucket.head(key)) return;
        }
        count.written++;
        await bucket.put(key, value);
      })().catch(() => {}),
    );
  }

  function later(promise) {
    pending.push(promise);
    ctx?.waitUntil(promise);
  }

  async function head() {
    const data = await graphql(
      `
        query ($owner: String!, $name: String!, $ref: String!) {
          repository(owner: $owner, name: $name) {
            ref(qualifiedName: $ref) {
              target {
                oid
                ... on Commit {
                  tree {
                    oid
                  }
                }
              }
            }
          }
        }
      `,
      { owner, name, ref: `refs/heads/${branch}` },
    );
    const { oid, tree } = data.repository.ref.target;
    roots.set(oid, tree.oid);
    return { commit: oid, tree: tree.oid };
  }

  async function rootOf(commit) {
    if (!roots.has(commit)) {
      const data = await graphql(
        `
          query ($owner: String!, $name: String!, $oid: GitObjectID!) {
            repository(owner: $owner, name: $name) {
              object(oid: $oid) {
                ... on Commit {
                  tree {
                    oid
                  }
                }
              }
            }
          }
        `,
        { owner, name, oid: commit },
      );
      roots.set(commit, data.repository.object.tree.oid);
    }
    return roots.get(commit);
  }

  async function treesOf(oids) {
    const wanted = [...new Set(oids)].filter((oid) => !trees.has(oid));
    const found = await Promise.all(wanted.map((oid) => stored('tree', oid)));
    const missing = [];
    wanted.forEach((oid, i) => {
      try {
        if (found[i]) return trees.set(oid, JSON.parse(new TextDecoder().decode(found[i])).entries);
      } catch {}
      missing.push(oid);
    });
    for (let at = 0; at < missing.length; at += BATCH) {
      const some = missing.slice(at, at + BATCH);
      const data = await graphql(
        `query ($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
          ${some.map((oid, i) => `t${i}: object(oid: ${JSON.stringify(oid)}) { ${TREE} }`).join('\n')}
        } }`,
        { owner, name },
      );
      await Promise.all(some.map((oid, i) => keepTree(oid, data.repository[`t${i}`]?.entries)));
    }
    return new Map(oids.map((oid) => [oid, trees.get(oid) ?? null]));
  }

  async function keepTree(oid, got) {
    const entries = got
      ? sortTree(
          got.map((e) => ({
            name: e.name,
            oid: e.oid,
            mode: e.mode,
            type: e.type,
            ...(e.type === 'blob' ? { binary: e.object?.isBinary === true } : {}),
          })),
        )
      : null;
    trees.set(oid, entries);
    if (entries && (await treeId(entries)) === oid) keep('tree', oid, JSON.stringify({ entries }));
  }

  async function foldersOf(commits, paths) {
    const found = await Promise.all(commits.map((commit) => stored('folders', commit)));
    const folders = new Map(commits.flatMap((commit, i) => (found[i] ? [[commit, JSON.parse(textOf(found[i]))]] : [])));
    const missing = commits.filter((commit) => !folders.has(commit));
    if (missing.length) {
      const places = missing.flatMap((commit) => paths.map((path) => ({ commit, path })));
      const { repository } = await graphql(
        `query ($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
          ${places.map(({ commit, path }, i) => `t${i}: object(expression: ${JSON.stringify(`${commit}:${path}`)}) { oid ${TREE} }`).join('\n')}
        } }`,
        { owner, name },
      );
      await Promise.all(Object.values(repository).map((tree) => tree && keepTree(tree.oid, tree.entries)));
      missing.forEach((commit, at) => {
        const oids = Object.fromEntries(paths.map((path, i) => [path, repository[`t${at * paths.length + i}`]?.oid ?? null]));
        folders.set(commit, oids);
        keep('folders', commit, JSON.stringify(oids));
      });
    }
    return commits.map((commit) => paths.map((path) => ({ path, oid: folders.get(commit)[path] })));
  }

  const { foldersAt, entriesAt, filesIn, filesUnder } = walkTrees(treesOf);

  async function wholeText(oid) {
    if (!read.has(oid)) {
      const whole = await bytes(oid);
      read.set(oid, whole && new TextDecoder().decode(whole));
    }
    return read.get(oid);
  }

  async function readTogether(name) {
    const found = await stored('texts', name);
    try {
      for (const [oid, text] of found ? JSON.parse(textOf(found)) : []) read.set(oid, text);
    } catch {}
  }

  function keepTogether(name, oids) {
    if (!bucket) return;
    const own = async (oid) => typeof read.get(oid) === 'string' && (await blobId(encoder.encode(read.get(oid)))) === oid;
    later(
      Promise.all(oids.map(async (oid) => ((await own(oid)) ? [[oid, read.get(oid)]] : [])))
        .then((found) => keep('texts', name, JSON.stringify(found.flat())))
        .catch(() => {}),
    );
  }

  async function texts(oids, { leaveLong = false, together } = {}) {
    const isNew = (oid) => !read.has(oid);
    const wanted = [...new Set(oids)].filter(isNew);
    if (together && wanted.length > BATCH) await readTogether(together);
    const single = wanted.filter(isNew);
    const isMany = together && single.length > BATCH;
    const found = isMany ? [] : await Promise.all(single.map((oid) => stored('blob', oid)));
    const missing = [];
    single.forEach((oid, i) => {
      const text = found[i] && textOf(found[i]);
      if (text === null || text === undefined) missing.push(oid);
      else read.set(oid, text);
    });
    const size = Math.max(BATCH, Math.ceil(missing.length / MOST_BATCHES));
    const batches = Array.from({ length: Math.ceil(missing.length / size) }, (_, i) => missing.slice(i * size, (i + 1) * size));
    const readBatch = async (some) => {
      const data = await graphql(
        `query ($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
          ${some.map((oid, i) => `b${i}: object(oid: ${JSON.stringify(oid)}) { ... on Blob { text isBinary isTruncated } }`).join('\n')}
        } }`,
        { owner, name },
      );
      await Promise.all(
        some.map(async (oid, i) => {
          const blob = data.repository[`b${i}`];
          if (!blob) return;
          if (blob.isBinary || blob.text == null) return read.set(oid, null);
          if (blob.isTruncated) return leaveLong ? undefined : wholeText(oid);
          read.set(oid, blob.text);
          if (isMany) return;
          const encoded = encoder.encode(blob.text);
          if ((await blobId(encoded)) === oid) keep('blob', oid, encoded);
        }),
      );
    };
    const now = batches.slice(0, limit.requests - count.github);
    try {
      await Promise.all(now.map(readBatch));
    } finally {
      if (isMany) keepTogether(together, wanted);
    }
    if (now.length < batches.length) throw limit.error;
    return new Map(oids.map((oid) => [oid, read.get(oid)]));
  }

  async function bytes(oid, repo = config.repo) {
    const own = repo.owner === owner && repo.name === name;
    const found = own ? await stored('blob', oid) : null;
    if (found) return found;
    const res = await ask(`${API}/repos/${repo.owner}/${repo.name}/git/blobs/${oid}`, {
      headers: { accept: 'application/vnd.github.raw+json' },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new GitHubError('', res.status);
    const got = new Uint8Array(await res.arrayBuffer());
    if (own && (await blobId(got)) === oid) keep('blob', oid, got);
    return got;
  }

  async function save(at, message, changes, onBranch = branch) {
    const kept = changes.filter((c) => c.contents !== null);
    const data = await graphql(
      `mutation ($input: CreateCommitOnBranchInput!) {
        createCommitOnBranch(input: $input) { commit { oid tree { oid }
          ${kept.map((c, i) => `f${i}: file(path: ${JSON.stringify(c.path)}) { oid object { ... on Blob { isBinary } } }`).join('\n')}
        } }
      }`,
      {
        input: {
          branch: { repositoryNameWithOwner: KEY, branchName: onBranch },
          expectedHeadOid: at.commit,
          message: { headline: message },
          fileChanges: {
            additions: kept.map((c) => ({ path: c.path, contents: c.contents })),
            deletions: changes.filter((c) => c.contents === null).map((c) => ({ path: c.path })),
          },
        },
      },
    );
    const done = data.createCommitOnBranch.commit;
    roots.set(done.oid, done.tree.oid);
    const saved = new Map(kept.map((c, i) => [c.path, { oid: done[`f${i}`].oid, binary: done[`f${i}`].object?.isBinary === true }]));
    if (bucket || trees.has(at.tree)) {
      const kept = keepSaved(at.tree, done.tree.oid, changes, saved).catch(() => {});
      if (trees.has(at.tree)) await kept;
      else later(kept);
    }
    return { commit: done.oid, blobs: Object.fromEntries([...saved].map(([path, f]) => [path, f.oid])) };
  }

  async function keepSaved(before, after, changes, saved) {
    const dirs = [...new Set(changes.flatMap((c) => ancestorsOf(c.path)))];
    const oids = await foldersAt(dirs.map((path) => ({ root: before, path })));
    const got = await treesOf(oids.filter(Boolean));
    if (oids.some((oid) => oid && !got.get(oid))) return;
    const folders = new Map(dirs.map((d, i) => [d, new Map((oids[i] ? got.get(oids[i]) : []).map((e) => [e.name, e]))]));
    for (const c of changes) {
      const entries = folders.get(parentOf(c.path));
      const was = entries.get(baseOf(c.path));
      if (c.contents === null) entries.delete(baseOf(c.path));
      else {
        const { oid, binary } = saved.get(c.path);
        entries.set(baseOf(c.path), { name: baseOf(c.path), oid, mode: was?.type === 'blob' ? was.mode : FILE_MODE, type: 'blob', binary });
      }
    }
    const made = [];
    for (const dir of dirs.sort((a, b) => depthOf(b) - depthOf(a))) {
      const entries = sortTree([...folders.get(dir).values()]);
      const oid = entries.length ? await treeId(entries) : null;
      if (oid) made.push({ oid, entries });
      if (!dir) {
        if (oid !== after) return;
        continue;
      }
      const above = folders.get(parentOf(dir));
      if (oid) above.set(baseOf(dir), { name: baseOf(dir), oid, mode: TREE_MODE, type: 'tree' });
      else above.delete(baseOf(dir));
    }
    for (const { oid, entries } of made) {
      trees.set(oid, entries);
      keep('tree', oid, JSON.stringify({ entries }), true);
    }
    for (const c of changes) {
      if (c.contents === null) continue;
      const contents = fromBase64(c.contents);
      const { oid, binary } = saved.get(c.path);
      if ((await blobId(contents)) !== oid) continue;
      const text = binary ? null : textOf(contents);
      if (text !== undefined) read.set(oid, text);
      keep('blob', oid, contents, true);
    }
  }

  function finish(what) {
    const all = Promise.allSettled(pending).then(() => {
      if (count.github || count.read || count.written)
        console.log(
          `Files (${what}): ${count.github} to GitHub, ${count.read} read and ${count.written} written to R2${bucket ? '' : ' (no R2)'}`,
        );
    });
    ctx?.waitUntil(all);
    return ctx ? Promise.resolve() : all;
  }

  return {
    asked: () => count.github,
    /** Throws the error instead of making more than this many requests to GitHub. @param {number} requests @param {Error} [error] */
    stopAt: (requests, error) => {
      limit = { requests, error };
    },
    ask,
    question,
    graphql,
    head,
    rootOf,
    treesOf,
    foldersAt,
    foldersOf,
    entriesAt,
    filesIn,
    filesUnder,
    texts,
    wholeText,
    bytes,
    save,
    finish,
  };
}

/**
 * What is where in Git's trees, given the entries of each tree by its id.
 * @param {(oids: string[]) => Promise<Map<string, { name: string, oid: string, type: string, binary?: boolean }[] | null>>} treesOf
 */
export function walkTrees(treesOf) {
  async function foldersAt(places) {
    let at = places.map(({ root, path }) => ({ oid: root, rest: path ? path.split('/') : [] }));
    for (;;) {
      const on = at.filter((a) => a.oid && a.rest.length);
      if (!on.length) return at.map((a) => a.oid);
      const got = await treesOf(on.map((a) => a.oid));
      at = at.map((a) => {
        if (!a.oid || !a.rest.length) return a;
        const entry = got.get(a.oid)?.find((e) => e.name === a.rest[0]);
        return { oid: entry?.type === 'tree' ? entry.oid : null, rest: a.rest.slice(1) };
      });
    }
  }

  async function entriesAt(root, paths) {
    const dirs = await foldersAt(paths.map((p) => ({ root, path: parentOf(p) })));
    const got = await treesOf(dirs.filter(Boolean));
    return paths.map((p, i) => (dirs[i] && got.get(dirs[i])?.find((e) => e.name === baseOf(p))) || null);
  }

  async function filesIn(root, folders, depth) {
    const starts = await foldersAt(folders.map((path) => ({ root, path })));
    return filesUnder(
      starts.map((oid, i) => ({ oid, path: folders[i] })),
      depth,
    );
  }

  async function filesUnder(folders, depth) {
    const lists = folders.map(() => []);
    let level = folders.flatMap(({ oid, path }, i) => (oid ? [{ oid, path, list: lists[i] }] : []));
    for (let d = 1; d <= depth && level.length; d++) {
      const got = await treesOf(level.map((l) => l.oid));
      const next = [];
      for (const l of level)
        for (const e of got.get(l.oid) ?? []) {
          const path = l.path ? `${l.path}/${e.name}` : e.name;
          if (e.type === 'tree') next.push({ oid: e.oid, path, list: l.list });
          else if (e.type === 'blob') l.list.push({ path, oid: e.oid, binary: e.binary === true });
        }
      level = next;
    }
    return lists;
  }

  return { foldersAt, entriesAt, filesIn, filesUnder };
}

function textOf(bytes) {
  try {
    const text = decoder.decode(bytes);
    return text.startsWith('﻿') ? undefined : text;
  } catch {
    return undefined;
  }
}

const parentOf = (path) => path.split('/').slice(0, -1).join('/');
const baseOf = (path) => path.split('/').at(-1);
const depthOf = (path) => (path ? path.split('/').length : 0);
const ancestorsOf = (path) => path.split('/').map((_, i, parts) => parts.slice(0, i).join('/'));

export function toBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export function fromBase64(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
