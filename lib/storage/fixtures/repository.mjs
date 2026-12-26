/** A repository in memory, as `githubProvider` takes it (`PageFiles`). @param {Record<string, string>} initial the files by path */
export const repository = (initial) => {
  const store = new Map(Object.entries(initial));
  const removed = new Map();
  const commits = [];
  return {
    store,
    commits,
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
      return id;
    },
    history: async () => [{ id: 'c1', savedAt: '2026-12-01T10:00:00Z', savedBy: 'Sam' }],
    versionText: async () => null,
    removed: async () => [...removed.keys()],
    removedTexts: async (paths) => new Map(paths.map((path) => [path, removed.get(path)])),
  };
};
