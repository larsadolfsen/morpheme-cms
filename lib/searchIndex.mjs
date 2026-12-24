import { hiddenFromSearch, isUnlisted } from './status.mjs';

const VISITOR = { kind: 'visitor' };

/**
 * @param {{ name: string, description?: string, url: string }[]} found
 * @param {Pick<ReturnType<typeof import('./gateway/storage.mjs').gatewayStorage>, 'list'>} gateway
 * @param {(url: string) => boolean} skip
 */
export async function withDatabaseEntries(found, gateway, skip) {
  const read = await gateway.list(VISITOR, { type: 'WebPage' });
  if (!read.ok) throw new Error(read.error.message);
  return [
    ...found,
    ...read.value
      .filter((page) => page.url && !hiddenFromSearch(page) && !isUnlisted(page) && !skip(page.url))
      .map(({ name, description = '', url }) => ({ name, description, url })),
  ];
}
