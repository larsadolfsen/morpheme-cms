/** @typedef {Partial<Record<'permissions' | 'hosts' | 'csp' | 'mcp' | 'reads' | 'files', any>>} Asks */

const listOf = (value) => [value ?? []].flat();
const added = (before, after) => listOf(after).filter((item) => !listOf(before).includes(item));

const CODE = /^(?:(?:worker\.js|build\.mjs|after-build\.ts)$|slots\/|hooks\/.+)/;
const codeOf = (/** @type {string} */ file) => file.match(CODE)?.[0];

function newCode(before = [], after = []) {
  const leavesSandbox = before.includes('app.json') && !after.includes('app.json');
  const had = leavesSandbox ? [] : before.map(codeOf);
  return after.filter((file) => codeOf(file) && !had.includes(codeOf(file)));
}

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
 * What an app's update asks for that the version in use doesn't, with the same keys as app.json; null when it asks for nothing new.
 * @param {Asks} before the app.json in use, with the paths in the app's folder in `files`
 * @param {Asks} after the app.json of the update, with the paths of its files in `files`
 * @returns {Asks | null}
 */
export function newAsks(before, after) {
  const permissions = newPermissions(before.permissions, after.permissions);
  const hosts = added(before.hosts, after.hosts);
  const csp = Object.fromEntries(
    Object.entries(after.csp ?? {})
      .map(([kind, sources]) => [kind, added(before.csp?.[kind], sources)])
      .filter(([, sources]) => sources.length),
  );
  const moved = after.mcp?.server !== before.mcp?.server;
  const tools = moved ? listOf(after.mcp?.tools) : added(before.mcp?.tools, after.mcp?.tools);
  const reads = added(before.reads, after.reads);
  const files = newCode(before.files, after.files);
  const asks = {
    ...(permissions.length ? { permissions } : {}),
    ...(hosts.length ? { hosts } : {}),
    ...(Object.keys(csp).length ? { csp } : {}),
    ...(after.mcp && (moved || tools.length) ? { mcp: { ...after.mcp, tools } } : {}),
    ...(reads.length ? { reads } : {}),
    ...(files.length ? { files } : {}),
  };
  return Object.keys(asks).length ? asks : null;
}
