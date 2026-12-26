import { roleOf } from '../../../../lib/storeCategories.mjs';
import { isText } from '../../../../lib/storeEntries.mjs';

export const SECTIONS = /** @type {const} */ (['themes', 'connectors', 'plugins']);

/** @typedef {typeof SECTIONS[number]} Section */

/** Whether `id` names a section (the last part of #settings/appstore/<section>).
 * @param {string} id
 * @returns {id is Section}
 */
export const isSection = (id) => SECTIONS.includes(/** @type {Section} */ (id));

export const FIRST_SECTION = 'plugins';

const KEY = 'morpheme-store-section';

/**
 * The apps of one role (roleOf).
 * @template {{ kind?: unknown, needs?: unknown, mcp?: unknown }} T
 * @param {T[]} list
 * @param {'connector' | 'plugin'} role
 * @returns {T[]}
 */
export function filterByRole(list, role) {
  return list.filter((a) => roleOf(a) === role);
}

/**
 * The section the owner used last in this browser, else Plugins. Never throws (storage may be missing or blocked).
 * @param {Pick<Storage, 'getItem'> | undefined} [storage]
 * @returns {Section}
 */
export function readSection(storage) {
  try {
    const saved = (storage ?? globalThis.localStorage)?.getItem(KEY);
    if (SECTIONS.includes(/** @type {Section} */ (saved))) return /** @type {Section} */ (saved);
  } catch {}
  return FIRST_SECTION;
}

/**
 * Keeps the section for next time. Never throws.
 * @param {Pick<Storage, 'setItem'> | undefined} storage
 * @param {Section} section
 */
export function saveSection(storage, section) {
  try {
    (storage ?? globalThis.localStorage)?.setItem(KEY, section);
  } catch {}
}

/**
 * The `service` a connector's entry names, or ''.
 * @param {{ service?: unknown }} app
 */
export function namedService(app) {
  return typeof app.service === 'string' ? app.service.trim() : '';
}

/**
 * The service a connector connects to: the `service` of its entry, else the hosts it loads from, sends to or calls.
 * Empty when it has none to name.
 * @param {{ service?: unknown, needs?: { loads?: string[], sends?: string[], hosts?: string[] } }} app
 * @returns {string}
 */
export function serviceOf(app) {
  const named = namedService(app);
  if (named) return named;
  const hosts = [...new Set([...(app.needs?.loads ?? []), ...(app.needs?.sends ?? []), ...(app.needs?.hosts ?? [])])];
  return hosts.slice(0, 2).join(', ');
}

/**
 * The hosts an app.json says its server code may call: its `hosts` and its MCP server.
 * @param {{ hosts?: unknown, mcp?: unknown } | null | undefined} manifest
 * @returns {string[]}
 */
export function declaredHosts(manifest) {
  const hosts = Array.isArray(manifest?.hosts) ? manifest.hosts : [];
  const server = mcpOf(manifest?.mcp)?.host;
  return (server ? [...hosts, server] : hosts).filter(isText);
}

/**
 * The outside places an app's information names: `service`, the name in a connector's own row ('' for no row), and `hosts`,
 * a row for each host it may call that no other row names. `unnamed` stands in only when no row names a host.
 * @param {string[] | undefined} declared
 * @param {{ service: string, name: string, mcp?: { host: string } } | null | undefined} connects
 * @param {string} unnamed
 */
export function connectionsOf(declared, connects, unnamed) {
  const hosts = [...new Set(declared)].filter((h) => h !== connects?.mcp?.host && h !== connects?.name);
  if (hosts.length || connects?.mcp) return { hosts, service: connects?.name };
  return { hosts, service: connects?.service || unnamed };
}

/**
 * A connector's MCP server from its catalog entry: its host and the tools it uses, or undefined when the entry has none
 * (or its address is not a URL). Shown before install, as the hosts and what it reads are.
 * @param {unknown} mcp
 * @returns {{ host: string, tools: string[] } | undefined}
 */
export function mcpOf(mcp) {
  const server = /** @type {{ server?: unknown } | null | undefined} */ (mcp)?.server;
  if (typeof server !== 'string') return undefined;
  let host;
  try {
    host = new URL(server).host;
  } catch {
    return undefined;
  }
  const tools = /** @type {{ tools?: unknown }} */ (mcp).tools;
  return { host, tools: Array.isArray(tools) ? tools.filter((x) => typeof x === 'string') : [] };
}
