import { mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { blobId, sortTree, TREE_MODE, treeId } from '../lib/git.mjs';
import { fromBase64, GitHubError, walkTrees } from './files.js';

const FILE_MODE = 0o100644;
const HIDDEN = /^(\.|(node_modules|dist|dist-server)$)/i;
const DELETED = '.morpheme/deleted';
const NEW_FILE = '.morpheme/saving';
const HISTORY = /(\w+): history\(first: \d+, path: ("(?:[^"\\]|\\.)*")/g;
const LAST_PAGE = { hasNextPage: false, endCursor: null };
const CHANGED = 'The files on your computer have changed. Load the editor again.';

/**
 * The files of a site in its folder on your computer, as `filesOf` reads and saves those of its repository. A file or folder has the
 * id Git gives it, and a commit is the id of the whole folder. Names that start with a dot, installed packages and the built site are
 * left out. A deleted file is kept in `.morpheme/deleted/<time>/was/`, with the names of the files the same save made in `now/`.
 *
 * @param {string} root @param {string} person who saves
 */
export function folderFiles(root, person) {
  const trees = new Map();
  const blobs = new Map();
  const seen = new Map();
  let saving = Promise.resolve();

  async function blobAt(file) {
    const { mtimeMs, ctimeMs, size } = statSync(file);
    const was = seen.get(file);
    if (was?.mtimeMs === mtimeMs && was.ctimeMs === ctimeMs && was.size === size) return was;
    const bytes = readFileSync(file);
    const blob = { oid: await blobId(bytes), binary: bytes.subarray(0, 8000).includes(0), mtimeMs, ctimeMs, size };
    seen.set(file, blob);
    blobs.set(blob.oid, { file, bytes: blob.binary ? null : bytes });
    return blob;
  }

  async function treeAt(folder) {
    const entries = [];
    for (const item of readdirSync(folder, { withFileTypes: true })) {
      const { name } = item;
      const path = join(folder, name);
      if (HIDDEN.test(name)) continue;
      if (item.isDirectory()) {
        const oid = await treeAt(path);
        if (trees.get(oid).length) entries.push({ name, oid, mode: TREE_MODE, type: 'tree' });
      } else if (item.isFile()) {
        const { oid, binary } = await blobAt(path);
        entries.push({ name, oid, mode: FILE_MODE, type: 'blob', binary });
      }
    }
    const oid = await treeId(entries);
    trees.set(oid, sortTree(entries));
    return oid;
  }

  async function head() {
    const tree = await treeAt(root);
    return { commit: tree, tree };
  }

  async function deletions() {
    mkdirSync(join(root, DELETED), { recursive: true });
    const found = [];
    for (const time of readdirSync(join(root, DELETED)).sort().reverse())
      found.push({
        time: Number(time),
        was: await treeAt(join(root, DELETED, time, 'was')),
        now: await treeAt(join(root, DELETED, time, 'now')),
      });
    return found;
  }

  const readAgain = () => Promise.all([head(), deletions()]);

  async function treesOf(oids) {
    if (!oids.every((oid) => trees.has(oid))) await readAgain();
    if (!oids.every((oid) => trees.has(oid))) throw new GitHubError(CHANGED, 404);
    return new Map(oids.map((oid) => [oid, trees.get(oid)]));
  }

  const { foldersAt, entriesAt, filesIn, filesUnder } = walkTrees(treesOf);

  async function deletedIn(path) {
    const all = await deletions();
    const folders = await foldersAt(all.flatMap(({ was, now }) => [was, now].map((tree) => ({ root: tree, path }))));
    return all
      .filter((_, i) => folders[2 * i] ?? folders[2 * i + 1])
      .map(({ time, was, now }) => ({
        oid: was,
        tree: { oid: now },
        committedDate: new Date(time).toISOString(),
        author: { name: person, user: null },
        messageHeadline: '',
        parents: { nodes: [{ oid: was, tree: { oid: was } }] },
      }));
  }

  /** Answers the questions the editor and `pageRepository` ask GitHub: who you are, when a file was saved, and what was deleted. A
   * folder has no history besides that. */
  async function graphql(query, { path } = {}) {
    await head();
    const savedAt = (file) => {
      const blob = !query.includes('object(oid: $from)') && seen.get(join(root, file));
      return blob ? [{ committedDate: new Date(blob.mtimeMs).toISOString() }] : [];
    };
    const target = Object.fromEntries(
      [...query.matchAll(HISTORY)].map(([, name, file]) => [name, { nodes: savedAt(JSON.parse(file)), pageInfo: LAST_PAGE }]),
    );
    if (path) target.history = { nodes: await deletedIn(path), pageInfo: LAST_PAGE };
    return { viewer: { login: '', name: person }, repository: { viewerPermission: 'WRITE', ref: { target }, object: target } };
  }

  async function bytes(oid) {
    if (!blobs.has(oid)) await readAgain();
    const blob = blobs.get(oid);
    if (!blob || blob.bytes) return blob?.bytes ?? null;
    const now = readFileSync(blob.file);
    return (await blobId(now)) === oid ? now : null;
  }

  async function wholeText(oid) {
    const found = await bytes(oid);
    return found && new TextDecoder().decode(found);
  }

  function write(path, contents, isNew) {
    const folder = join(root, dirname(path));
    mkdirSync(folder, { recursive: true });
    if (realpathSync(folder) !== join(realpathSync(root), dirname(path)))
      throw new GitHubError(`${path} is in a linked folder, so the editor can’t save it.`, 403);
    if (isNew) return writeFileSync(join(root, path), contents, { flag: 'wx' });
    mkdirSync(join(root, dirname(NEW_FILE)), { recursive: true });
    writeFileSync(join(root, NEW_FILE), contents);
    renameSync(join(root, NEW_FILE), join(root, path));
  }

  async function saveNow(at, changes) {
    const paths = changes.map(({ path }) => path);
    const hidden = paths.find((path) => /[\\:]/.test(path) || path.split('/').some((name) => !name || HIDDEN.test(name)));
    if (hidden) throw new GitHubError(`The editor can’t save ${hidden} on your computer.`, 403);
    const before = await entriesAt(at.tree, paths);
    const now = await entriesAt((await head()).tree, paths);
    if (now.some((entry, i) => entry?.oid !== before[i]?.oid)) throw new GitHubError(CHANGED, 409);
    const kept = changes.flatMap((change, i) =>
      change.contents === null ? [] : [{ path: change.path, contents: fromBase64(change.contents), isNew: !now[i] }],
    );
    const gone = changes.filter((change, i) => change.contents === null && now[i]);
    for (const { path, contents, isNew } of kept) write(path, contents, isNew);
    if (gone.length) {
      const record = join(root, DELETED, String(Date.now()));
      const copyOf = (side, path) => {
        const file = join(record, side, path);
        mkdirSync(dirname(file), { recursive: true });
        return file;
      };
      copyOf('now', '-');
      for (const { path, isNew } of kept) if (isNew) writeFileSync(copyOf('now', path), '');
      for (const { path } of gone) renameSync(join(root, path), copyOf('was', path));
    }
    return { commit: '', blobs: Object.fromEntries(await Promise.all(kept.map(async (file) => [file.path, await blobId(file.contents)]))) };
  }

  return {
    asked: () => 0,
    stopAt() {},
    question: async (body) => {
      const { query, variables } = JSON.parse(body);
      return Response.json({ data: await graphql(query, variables) });
    },
    graphql,
    head,
    rootOf: async (commit) => commit,
    treesOf,
    foldersAt,
    entriesAt,
    filesIn,
    filesUnder,
    texts: async (oids) => new Map(await Promise.all(oids.map(async (oid) => [oid, await wholeText(oid)]))),
    wholeText,
    bytes: (oid) => bytes(oid),
    /** @param {{ tree: string }} at @param {string} message @param {{ path: string, contents: string | null }[]} changes */
    save(at, message, changes) {
      const saved = saving.then(() => saveNow(at, changes));
      saving = saved.catch(() => {});
      return saved;
    },
    async finish() {},
  };
}
