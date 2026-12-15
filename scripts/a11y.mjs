import { appendFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { kindOf } from '../lib/accessibility.mjs';

export const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
export const VIEWPORTS = { phone: 375, computer: 1280 };

/** Whether the scan runs where `file` (this module's own path) is: not in a package a site installed (its path has a `node_modules` folder, and the allowlist is the
 * demo's), and only when `axeFound` (axe-core resolves). @param {string} file @param {boolean} axeFound */
export const runsHere = (file, axeFound) => axeFound && !file.split(/[\\/]/).includes('node_modules');

const axeFound = () => {
  try {
    createRequire(import.meta.url).resolve('axe-core/axe.min.js');
    return true;
  } catch {
    return false;
  }
};

export const scanRuns = () => runsHere(fileURLToPath(import.meta.url), axeFound());

const SEP = '\t';
const ALLOWLIST = new URL('a11y-allowlist.json', import.meta.url);
/** The allowlist's entries. @returns {Array<{ rule: string, selector: string, places: string[], viewports: string[], reason: string }>} */
export const readAllowlist = () => JSON.parse(readFileSync(ALLOWLIST, 'utf8'));

/** A node's selector as one string, without what changes from run to run (the ids React makes: `:r1a:`, `_r_3_`) and without a name's text. @param {Array<string | string[]>} target */
export const selectorOf = (target) =>
  target
    .map((part) => (Array.isArray(part) ? part.join(' ') : part))
    .join(' >> ')
    .replace(/:r[0-9a-z]*:|_r_[0-9a-z]+_/g, 'r*')
    .replace(/\[(?:aria-label|placeholder|title|alt|aria-valuetext)(?:[~|^$*]?="(?:[^"\\]|\\.)*")?\]/g, '')
    .replace(/(?:\[(?:[^\]"]|"(?:[^"\\]|\\.)*")*\])+/g, (run) =>
      [...run.matchAll(/\[(?:[^\]"]|"(?:[^"\\]|\\.)*")*\]/g)]
        .map((m) => m[0])
        .sort()
        .join(''),
    );

/** The violations that are our code's, by the one rule (`kindOf`, lib/accessibility.mjs). An axe rule that is a theme value (`color-contrast`, `target-size`,
 * `link-in-text-block`) is measured by `check:contrast`, never a failure here. @param {Array<{ id: string }>} violations @param {string | null} [theme] */
export function codeViolations(violations, theme = null) {
  return violations.filter((v) => kindOf({ rule: v.id }, theme) === 'code');
}

/** The keys of the violations axe found on one page. @param {Array<{ id: string, nodes: Array<{ target: any[] }> }>} violations */
export const keysOf = (violations, place, viewport) =>
  new Set(violations.flatMap((v) => v.nodes.map((n) => [v.id, place, selectorOf(n.target), viewport].join(SEP))));

/** The keys the allowlist holds, each with its reason; `places` limits them to those pages or screens (the editor checks one screen at a time).
 * @param {ReturnType<typeof readAllowlist>} entries @param {(place: string) => boolean} [wanted] */
export function allowedKeys(entries, wanted = () => true) {
  const keys = new Map();
  for (const { rule, selector, places, viewports, reason } of entries)
    for (const place of places)
      if (wanted(place)) for (const viewport of viewports) keys.set([rule, place, selector, viewport].join(SEP), reason);
  return keys;
}

/** What is wrong: the findings the list does not hold (`unexpected`) and the entries that found nothing (`stale`), as lines to print.
 * @param {Set<string>} found @param {Map<string, string>} allowed */
export function compare(found, allowed) {
  const say = (key) => {
    const [rule, place, selector, viewport] = key.split(SEP);
    return `${rule} on ${place} (${viewport}): ${selector}`;
  };
  return {
    unexpected: [...found].filter((k) => !allowed.has(k)).map(say),
    stale: [...allowed.keys()].filter((k) => !found.has(k)).map(say),
  };
}

export function problemsOf({ unexpected, stale }) {
  return [
    ...unexpected.map((line) => `a11y: new violation, not on scripts/a11y-allowlist.json: ${line}. Fix it; the list only shrinks.`),
    ...stale.map(
      (line) => `a11y: the allowlist holds an entry that no longer matches, remove it from scripts/a11y-allowlist.json: ${line}.`,
    ),
  ];
}

/** Groups findings into allowlist entries (`--list`): one entry for each rule, selector and set of viewports, with its places. @param {Set<string>} keys */
export function entriesOf(keys, reasonOf = () => 'TODO') {
  const byNode = new Map();
  for (const key of keys) {
    const [rule, place, selector, viewport] = key.split(SEP);
    const id = [rule, place, selector].join(SEP);
    byNode.set(id, [...(byNode.get(id) ?? []), viewport]);
  }
  const grouped = new Map();
  for (const [id, viewports] of byNode) {
    const [rule, place, selector] = id.split(SEP);
    const names = Object.keys(VIEWPORTS).filter((v) => viewports.includes(v));
    const group = [rule, selector, names.join(',')].join(SEP);
    grouped.set(group, [...(grouped.get(group) ?? []), place]);
  }
  return [...grouped]
    .map(([group, places]) => {
      const [rule, selector, names] = group.split(SEP);
      return { rule, selector, places: places.sort(), viewports: names.split(','), reason: reasonOf(rule, selector) };
    })
    .sort((a, b) => a.rule.localeCompare(b.rule) || a.selector.localeCompare(b.selector));
}

const axeSource = () => readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let source;

/** Runs axe on the page as it is and gives the violations. The script is evaluated through the browser's protocol, which a page's
 * Content-Security-Policy does not stop; a page opened with `bypassCSP` takes it the same way. @param {import('playwright').Page} page */
export async function scan(page) {
  if (!(await page.evaluate(() => Boolean(globalThis.axe)))) await page.evaluate((source ??= axeSource()));
  const results = await page.evaluate(
    (tags) => globalThis.axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] }),
    TAGS,
  );
  return results.violations;
}

export const collect = (file, keys) => appendFileSync(file, [...keys].map((k) => `${k}\n`).join(''));
