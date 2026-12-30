import { blobId } from '../../git.mjs';
import { repairCopies } from '../copiedPages.mjs';

/** A repository in memory, as `githubProvider` takes it (`PageFiles`). @param {Record<string, string>} initial the files by path */
export const repository = (initial) => {
  const store = new Map(Object.entries(initial));
  const removed = new Map();
  const commits = [];
  const made = [];
  const keep = () => made.push({ id: `made-${made.length}`, savedAt: new Date(made.length * 60_000).toISOString(), files: new Map(store) });
  keep();
  return {
    store,
    commits,
    changesOf: (paths, from) =>
      paths.map(async function* (path) {
        for (let i = from ? made.findIndex(({ id }) => id === from) : made.length - 1; i >= 0; i--) {
          const [text, was] = [made[i].files.get(path) ?? null, made[i - 1]?.files.get(path) ?? null];
          if (text !== was) yield { id: made[i].id, savedAt: made[i].savedAt, parents: i ? [made[i - 1].id] : [], text };
        }
      }),
    async textOf(oid) {
      for (const { files } of made)
        for (const text of files.values()) if ((await blobId(new TextEncoder().encode(text))) === oid) return text;
      return null;
    },
    repairCopies(answer) {
      return repairCopies(this, answer);
    },
    pagesAt: async (commits) => commits.map((commit) => made.find(({ id }) => id === commit).files),
    list: async () => [...store.keys()],
    read: async (paths) => new Map(paths.map((path) => [path, store.get(path)])),
    async commit(message, changes) {
      commits.push({ message, paths: changes.map((change) => change.path) });
      const id = `commit-${commits.length}`;
      for (const { path, text } of changes) {
        if (text === null) {
          removed.set(path, store.get(path));
          store.delete(path);
        } else store.set(path, text);
      }
      keep();
      return id;
    },
    history: async () => [{ id: 'c1', savedAt: '2026-12-01T10:00:00Z', savedBy: 'Sam' }],
    versionText: async () => null,
    removed: async () => new Map(removed),
  };
};
