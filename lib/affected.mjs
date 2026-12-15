export const EVERYTHING = Object.freeze({ all: true, areas: Object.freeze([]), unknown: Object.freeze([]) });

/**
 * The rule that decides a path, or null when none does (a path that has `..`, or one no rule matches).
 * @param {string} path
 * @param {Array<[RegExp, string[] | 'all' | 'none']>} rules
 */
export function ruleFor(path, rules) {
  const p = String(path ?? '')
    .trim()
    .replace(/^\.\//, '');
  if (!p || /(^|\/)\.\.(\/|$)/.test(p)) return null;
  return rules.find(([re]) => re.test(p)) ?? null;
}

/**
 * What a set of changed paths affects.
 * @param {string[]} paths
 * @param {Array<[RegExp, string[] | 'all' | 'none']>} rules
 * @returns {{ all: boolean, areas: string[], unknown: string[] }} `all`: every area; `areas`: the named areas (sorted, empty when
 *   `all`); `unknown`: the paths no rule knew (they are why `all` is true when it is)
 */
export function select(paths, rules) {
  try {
    if (!Array.isArray(paths) || !Array.isArray(rules)) return EVERYTHING;
    const changed = paths.map((p) => String(p ?? '').trim()).filter(Boolean);
    if (changed.length === 0) return EVERYTHING;
    const areas = new Set();
    const unknown = [];
    let all = false;
    for (const path of changed) {
      const rule = ruleFor(path, rules);
      if (!rule) {
        unknown.push(path);
        all = true;
      } else if (rule[1] === 'all') all = true;
      else if (rule[1] === 'none') continue;
      else if (Array.isArray(rule[1]) && rule[1].every((a) => typeof a === 'string' && a)) for (const a of rule[1]) areas.add(a);
      else return EVERYTHING;
    }
    return { all, areas: all ? [] : [...areas].sort(), unknown };
  } catch {
    return EVERYTHING;
  }
}
