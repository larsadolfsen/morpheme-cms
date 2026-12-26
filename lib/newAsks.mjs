import { KINDS } from './cspSources.mjs';

/** @typedef {Partial<Record<'permissions' | 'hosts' | 'csp' | 'mcp' | 'reads', any>>} Asks */

const listOf = (value) => [value ?? []].flat();
const added = (before, after) => listOf(after).filter((item) => !listOf(before).includes(item));

function partsOf(entry) {
  if (!entry || typeof entry !== 'object') return { is: JSON.stringify(entry), operations: [], events: [] };
  const { operations, events, ...rest } = entry;
  return { is: JSON.stringify(Object.entries(rest).sort()), operations: listOf(operations), events: listOf(events) };
}

function newPermissions(before, after) {
  const had = listOf(before).map(partsOf);
  return listOf(after).flatMap((entry) => {
    const { is, operations, events } = partsOf(entry);
    const same = had.filter((one) => one.is === is);
    if (!same.length) return [entry];
    const more = added(
      same.flatMap((one) => one.operations),
      operations,
    );
    const told = added(
      same.flatMap((one) => one.events),
      events,
    );
    if (!more.length && !told.length) return [];
    const { events: _, ...rest } = entry;
    return [{ ...rest, operations: more.length ? more : operations, ...(told.length ? { events: told } : {}) }];
  });
}

/**
 * What an app.json asks for that the one in use doesn't, with the same keys as app.json; null when it asks for nothing new.
 * @param {Asks} before the app.json in use
 * @param {Asks} after the app.json of the update
 * @returns {Asks | null}
 */
export function newAsks(before, after) {
  const permissions = newPermissions(before.permissions, after.permissions);
  const hosts = added(before.hosts, after.hosts);
  const csp = Object.fromEntries(
    KINDS.map((kind) => [kind, added(before.csp?.[kind], after.csp?.[kind])]).filter(([, sources]) => sources.length),
  );
  const moved = after.mcp?.server !== before.mcp?.server;
  const tools = moved ? listOf(after.mcp?.tools) : added(before.mcp?.tools, after.mcp?.tools);
  const reads = added(before.reads, after.reads);
  const asks = {
    ...(permissions.length ? { permissions } : {}),
    ...(hosts.length ? { hosts } : {}),
    ...(Object.keys(csp).length ? { csp } : {}),
    ...(after.mcp && (moved || tools.length) ? { mcp: { ...after.mcp, tools } } : {}),
    ...(reads.length ? { reads } : {}),
  };
  return Object.keys(asks).length ? asks : null;
}
