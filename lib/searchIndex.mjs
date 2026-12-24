const VISITOR = { kind: 'visitor' };
const TYPES = ['WebPage', 'BlogPosting'];

/**
 * The files' search entries, then each published page and post in the database that a search may find. An address the files
 * already list keeps the file's entry, because the file is what is drawn there.
 *
 * @param {{ name: string, description?: string, url: string }[]} found
 * @param {Pick<ReturnType<typeof import('./gateway/storage.mjs').gatewayStorage>, 'list'>} gateway
 * @param {(url: string) => boolean} hidden addresses a search never finds
 */
export async function withDatabaseEntries(found, gateway, hidden) {
  const listed = new Set(found.map(({ url }) => url));
  const reads = await Promise.all(TYPES.map((type) => gateway.list(VISITOR, { type })));
  const documents = reads.flatMap((read) => {
    if (!read.ok) throw new Error(read.error.message);
    return read.value;
  });
  return [
    ...found,
    ...documents
      .filter(({ url, noindex, unlisted }) => url && !noindex && !unlisted && !listed.has(url) && !hidden(url))
      .map(({ name, description = '', url }) => ({ name, description, url })),
  ];
}
