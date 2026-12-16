const found = import.meta.glob<{ block?: unknown }>('/src/data/side.json', { eager: true, import: 'default' });

export const sideSetting: { block: string | null } | null = (() => {
  const file = found['/src/data/side.json'];
  if (!file) return null;
  return { block: typeof file.block === 'string' && file.block ? file.block : null };
})();
