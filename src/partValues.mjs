/**
 * @param {Record<string, any>} data the file's data
 * @param {{ at?: string, names: string[], defaults?: Record<string, unknown>, upgradeValues?: (values: Record<string, unknown>) => Record<string, unknown> }} part
 * @returns {Record<string, unknown>}
 */
export function partValues(data, { at, names, defaults, upgradeValues }) {
  const stored = (at ? data[at] : data) ?? {};
  const own = upgradeValues ? upgradeValues(stored) : stored;
  return Object.fromEntries(names.map((name) => [name, own[name] ?? defaults?.[name] ?? '']));
}
