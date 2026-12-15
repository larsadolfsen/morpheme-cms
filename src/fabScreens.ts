export const START_FAB = ['pages', 'blog'];

export function listFab(
  collection: { id: string; create?: string },
  kinds: { value: string; label: string }[],
): { label: string; href: string }[] {
  if (!collection.create) return [];
  if (kinds.length > 1) return kinds.map((k) => ({ label: k.label, href: `#new/${collection.id}/${k.value}` }));
  return [{ label: collection.create, href: `#new/${collection.id}` }];
}
