export function casingProblems(paths) {
  const names = new Map();
  for (const path of paths) {
    const parts = path.split('/');
    parts.forEach((part, i) => {
      const folder = parts.slice(0, i).join('/');
      const name = i === parts.length - 1 ? part.replace(/(.)\.[^.]+$/, '$1') : part;
      const key = `${folder}/${name.toLowerCase()}`;
      if (!names.has(key)) names.set(key, { folder, spellings: new Map() });
      const spellings = names.get(key).spellings;
      if (!spellings.has(name)) spellings.set(name, i === parts.length - 1 ? part : `${part}/`);
    });
  }
  return [...names.values()]
    .filter(({ spellings }) => spellings.size > 1)
    .map(
      ({ folder, spellings }) =>
        `${folder || '.'}/: ${[...spellings.values()].join(' and ')} have the same name when upper and lower case are treated as equal (Windows and macOS do). Let the component keep its name, and give the file next to it its role in the name, e.g. redirectData.ts (see CLAUDE.md).`,
    );
}
