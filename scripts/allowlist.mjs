import { appendFileSync, readFileSync } from 'node:fs';
import { kindOf } from '../lib/accessibility.mjs';

export const viewportOf = (width) => (width < 600 ? 'phone' : 'computer');

const SEP = '\t';

export const cleanSelector = (selector) => selector.replace(/:r[0-9a-z]*:|_r_[0-9a-z]+_/g, 'r*');

/**
 * @param {{ file: URL, field: string, label: string, collectEnv: string, criterionOf?: (finding: { problem: string, selector: string }) => string | null,
 *   theme?: () => string | null }} options `file`: the list; `field`: the name of the kind in an entry; `label`: the name in the messages (`announce`); `collectEnv`: the
 *   environment variable that collects findings instead of judging them; `criterionOf`: the WCAG criterion of a finding, when it has one (none by default: a finding no
 *   criterion places is our code); `theme`: the theme in use. A finding the one rule (`kindOf`, lib/accessibility.mjs) calls a theme value is measured, never judged.
 */
export function makeAllowlist({ file, field, label, collectEnv, criterionOf = () => null, theme = () => null }) {
  const unnamedOf = (findings) => findings.filter((f) => kindOf({ criterion: criterionOf(f), rule: f.problem }, theme()) === 'code');

  /** The allowlist's entries. @returns {Array<Record<string, any>>} */
  const readAllowlist = () => JSON.parse(readFileSync(file, 'utf8'));

  const keysOf = (findings, place, viewport) =>
    new Set(findings.map((f) => [f.problem, place, cleanSelector(f.selector), viewport].join(SEP)));

  function allowedKeys(entries, wanted = () => true) {
    const keys = new Map();
    for (const entry of entries)
      for (const place of entry.places)
        if (wanted(place))
          for (const viewport of entry.viewports) keys.set([entry[field], place, entry.selector, viewport].join(SEP), entry.reason);
    return keys;
  }

  /** The findings the list does not hold (`unexpected`) and the entries that found nothing (`stale`), as lines to print. @param {Set<string>} found @param {Map<string, string>} allowed */
  function compare(found, allowed) {
    const say = (key) => {
      const [kind, place, selector, viewport] = key.split(SEP);
      return `${kind} on ${place} (${viewport}): ${selector}`;
    };
    return {
      unexpected: [...found].filter((k) => !allowed.has(k)).map(say),
      stale: [...allowed.keys()].filter((k) => !found.has(k)).map(say),
    };
  }

  const problemsOf = ({ unexpected, stale }) => [
    ...unexpected.map((line) => `${label}: new problem, not on ${file.pathname.split('/').pop()}: ${line}. Fix it; the list only shrinks.`),
    ...stale.map(
      (line) => `${label}: the allowlist holds an entry that no longer matches, remove it from ${file.pathname.split('/').pop()}: ${line}.`,
    ),
  ];

  /** Groups findings into allowlist entries (`--list`): one entry for each kind, selector and set of viewports, with its places. @param {Set<string>} keys */
  function entriesOf(keys, reasonOf = () => 'TODO') {
    const byNode = new Map();
    for (const key of keys) {
      const [kind, place, selector, viewport] = key.split(SEP);
      const id = [kind, place, selector].join(SEP);
      byNode.set(id, [...(byNode.get(id) ?? []), viewport]);
    }
    const grouped = new Map();
    for (const [id, viewports] of byNode) {
      const [kind, place, selector] = id.split(SEP);
      const names = ['phone', 'computer'].filter((v) => viewports.includes(v));
      const group = [kind, selector, names.join(',')].join(SEP);
      grouped.set(group, [...(grouped.get(group) ?? []), place]);
    }
    return [...grouped]
      .map(([group, places]) => {
        const [kind, selector, names] = group.split(SEP);
        return { [field]: kind, selector, places: places.sort(), viewports: names.split(','), reason: reasonOf(kind, selector) };
      })
      .sort((a, b) => a[field].localeCompare(b[field]) || a.selector.localeCompare(b.selector));
  }

  const collect = (path, keys) => appendFileSync(path, [...keys].map((k) => `${k}\n`).join(''));

  /** Checks one place's findings against the allowlist: gives the problems to print, or collects the keys when the collect variable is set. @returns {string[]} */
  function judge(findings, place, viewport) {
    const found = keysOf(unnamedOf(findings), place, viewport);
    if (process.env[collectEnv]) {
      collect(process.env[collectEnv], found);
      return [];
    }
    const allowed = allowedKeys(readAllowlist(), (p) => p === place);
    for (const key of [...allowed.keys()]) if (!key.endsWith(`${SEP}${viewport}`)) allowed.delete(key);
    return problemsOf(compare(found, allowed));
  }

  return { readAllowlist, keysOf, allowedKeys, compare, problemsOf, entriesOf, collect, judge };
}
