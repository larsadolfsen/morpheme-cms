import { argv, stdin, exit } from 'node:process';
import { areasArg } from './screens/support/areas.mjs';

export const RELEASE_BRANCH = 'changeset-release/main';

const DOCS_ONLY = [/^\.claude\/skills\/.+/, /^docs\/.+/, /^\.changeset\/[^/]+\.md$/, /^(README|CLAUDE|AGENTS|SECURITY)\.md$/];

/**
 * Whether every changed path is docs-only. When in doubt, false: an empty list, a path that is not on the list, or the Release PR.
 * @param {string[]} paths
 * @param {string} [headRef]
 */
export function isDocsOnly(paths, headRef = '') {
  if (headRef === RELEASE_BRANCH) return false;
  const changed = paths.map((p) => p.trim()).filter(Boolean);
  if (changed.length === 0) return false;
  return changed.every((p) => !p.includes('..') && DOCS_ONLY.some((re) => re.test(p)));
}

const NO_STARTER_DEMO = [
  ...DOCS_ONLY,
  /^\.claude\/.+/,
  /^\.agents\/.+/,
  /^\.changeset\/.+/,
  /^\.github\/workflows\/(publish|cache-fill|daily-full|delete-stale-branches)\.yml$/,
  /^\.github\/stale-branches(-unmerged)?\.txt$/,
  /\.test\.(mjs|js|ts|tsx)$/,
  /^scripts\/(check-language|check-phosphor|check-web|check-editor-colors|check-colors|check-colors\.allow|check-css-values|check-css-values\.allow|check-density)\.mjs$/,
  /^scripts\/(phosphor|web)-allowlist\.json$/,
];

const RUN_ALL = [/^\.github\/workflows\/check\.yml$/, /^scripts\/ci-changes(\.test)?\.mjs$/];

/**
 * Whether `starter` and `demo` must run. When in doubt, true: an empty list, the Release PR, a path that is not on the
 * NO_STARTER_DEMO list, or a path that has `..`. A docs-only pull request is false.
 * @param {string[]} paths
 * @param {string} [headRef]
 */
export function needsStarterDemo(paths, headRef = '') {
  if (headRef === RELEASE_BRANCH) return true;
  const changed = paths.map((p) => p.trim()).filter(Boolean);
  if (changed.length === 0) return true;
  if (changed.some((p) => RUN_ALL.some((re) => re.test(p)))) return true;
  return !changed.every((p) => !p.includes('..') && NO_STARTER_DEMO.some((re) => re.test(p)));
}

const VERSION_LINE = /^0\.\d+$/;
const FEATURE_BRANCH = /^feature\/\S+$/;
export const LIGHT_SKIPPED = ['screens-extra', 'demo', 'starter', 'starter-smoke'];
export const SKIPPED_AT = {
  feature: LIGHT_SKIPPED,
  line: ['screens-extra', 'starter'],
  full: ['starter-smoke'],
};

const levelOf = (light) => (light === true ? 'feature' : light in SKIPPED_AT ? light : 'full');

/**
 * The check level of a pull request, from its base branch (plan 2026-11-18-build-and-check-speed.md):
 * `feature/**` -> `feature`, `0.*` version lines -> `line`, `main` -> `full`; the one exception: a pull request from a `feature/*` head
 * into a version line (the feature into its line, once) is `full`. When in doubt, `full`: an empty or unknown base,
 * the Release PR, or anything else, so everything runs.
 * @param {string} [base] the pull request's base branch
 * @param {string} [headRef]
 * @returns {'feature' | 'line' | 'full'}
 */
export function checkLevel(base = '', headRef = '') {
  if (headRef === RELEASE_BRANCH) return 'full';
  const b = String(base ?? '').trim();
  if (FEATURE_BRANCH.test(b) && b === base) return 'feature';
  if (VERSION_LINE.test(b) && b === base) return FEATURE_BRANCH.test(String(headRef ?? '')) ? 'full' : 'line';
  return 'full';
}

/**
 * Whether the pull request gets the light check (the `feature` and `line` levels). When in doubt, false: everything runs.
 * @param {string} [base] the pull request's base branch
 * @param {string} [headRef]
 */
export function isLight(base = '', headRef = '') {
  return checkLevel(base, headRef) !== 'full';
}

/**
 * The screens units a pull request runs, as `--areas` takes it: `all` (every unit: the full level, the Release PR, an empty diff, a path
 * no rule knows, or any error here) or the areas to run besides the core set (`none`: only the core set). The full level is always `all`.
 * @param {string[]} paths
 * @param {string} [base] the pull request's base branch
 * @param {string} [headRef]
 */
export function screensAreas(paths, base = '', headRef = '') {
  try {
    if (!isLight(base, headRef) || headRef === RELEASE_BRANCH) return 'all';
    return areasArg(paths.map((p) => p.trim()).filter(Boolean));
  } catch {
    return 'all';
  }
}

const FORMAT_SETTINGS = [
  /(^|\/)\.prettier(rc|ignore)/,
  /(^|\/)prettier\.config\./,
  /(^|\/)\.editorconfig$/,
  /^package(-lock)?\.json$/,
  /^\.github\/workflows\/check\.yml$/,
];

/**
 * What Prettier checks in the job `static`: `changed` (only the files the pull request changed against its base) at the light levels
 * (`feature`, `line`), `all` at the full level, for the Release PR, for a change to Prettier's settings or packages, for an empty diff
 * and on any error. When in doubt, `all`.
 * @param {string[]} paths
 * @param {string} [base] the pull request's base branch
 * @param {string} [headRef]
 * @returns {'all' | 'changed'}
 */
export function formatScope(paths, base = '', headRef = '') {
  try {
    if (!isLight(base, headRef) || headRef === RELEASE_BRANCH) return 'all';
    const changed = paths.map((p) => p.trim()).filter(Boolean);
    if (changed.length === 0 || changed.some((p) => p.includes('..'))) return 'all';
    return changed.some((p) => FORMAT_SETTINGS.some((re) => re.test(p))) ? 'all' : 'changed';
  } catch {
    return 'all';
  }
}

export const HEAVY = ['screens', 'screens-extra', 'm3-render', 'demo', 'starter', 'starter-smoke'];
export const FILTERED = ['demo', 'starter', 'starter-smoke'];

/**
 * The problems that make the job `check` red: empty means green. A job that ran must be green. A heavy job is skipped on a
 * docs-only pull request, and `demo` and `starter` also when starterDemo is false (the filter above); any other skip, and a
 * cancelled job, is red.
 * @param {Record<string, {result?: string}>} needs
 * @param {boolean} docsOnly
 * @param {boolean} [starterDemo] whether `starter` and `demo` had to run
 * @param {'feature'|'line'|'full'|boolean} [level] the check level (SKIPPED_AT says what it skips); `true` is the feature level, `false` or
 *   anything unknown the full one
 * @returns {string[]}
 */
export function verdict(needs, docsOnly, starterDemo = true, level = 'full') {
  const skipped = SKIPPED_AT[levelOf(level)];
  const problems = [];
  const result = (name) => needs?.[name]?.result;
  for (const name of ['changes', 'static']) {
    if (result(name) !== 'success') problems.push(`${name}: ${result(name) ?? 'missing'}, must be success`);
  }
  for (const name of HEAVY) {
    const r = result(name);
    const skip = docsOnly || skipped.includes(name) || (FILTERED.includes(name) && !starterDemo);
    const expected = skip ? 'skipped' : 'success';
    if (r !== expected) problems.push(`${name}: ${r ?? 'missing'}, must be ${expected}`);
  }
  const gate = result('release-gate');
  if (gate !== undefined && gate !== 'success' && gate !== 'skipped')
    problems.push(`release-gate: ${gate}, must be success (or skipped outside the Release PR)`);
  return problems;
}

/**
 * Whether a newer push replaced this run's head. True only when both shas are known and differ; an empty or missing sha (a
 * failed lookup) is never "superseded", so when in doubt the run stays red.
 * @param {string} [runHead] github.event.pull_request.head.sha of this run
 * @param {string} [currentHead] the pull request's head sha now, as the API gives it
 */
export function isSuperseded(runHead = '', currentHead = '') {
  return Boolean(runHead && currentHead && runHead !== currentHead);
}

/**
 * What the job `check` reports. `cancelled` only when the run is really superseded by a newer push (isSuperseded) and some job is
 * cancelled and none failed (the jobs after a cancelled one are skipped, which is no problem of its own). Any other cancel (a
 * manual cancel, a lost runner, a timeout) on the current head, a failed job, or a failed head lookup is a `failure`.
 * @param {string} [runHead]
 * @param {string} [currentHead]
 * @returns {{state: 'success'|'cancelled'|'failure', problems: string[]}}
 */
export function outcome(needs, docsOnly, starterDemo = true, level = 'full', runHead = '', currentHead = '') {
  const problems = verdict(needs, docsOnly, starterDemo, level);
  if (!problems.length) return { state: 'success', problems };
  const results = Object.values(needs ?? {}).map((n) => n?.result);
  const cancelled = results.includes('cancelled') && !results.includes('failure') && isSuperseded(runHead, currentHead);
  return { state: cancelled ? 'cancelled' : 'failure', problems };
}

async function readStdin() {
  let text = '';
  for await (const chunk of stdin) text += chunk;
  return text;
}

if (import.meta.url === `file://${argv[1]}`) {
  const [mode, arg = ''] = argv.slice(2);
  const input = await readStdin();
  if (mode === 'docs-only') {
    console.log(`docs_only=${isDocsOnly(input.split('\n'), arg)}`);
  } else if (mode === 'classify') {
    const paths = input.split('\n');
    const docsOnly = isDocsOnly(paths, arg);
    console.log(`docs_only=${docsOnly}`);
    console.log(`starter_demo=${!docsOnly && needsStarterDemo(paths, arg)}`);
    console.log(`level=${checkLevel(argv[4] ?? '', arg)}`);
    console.log(`light=${isLight(argv[4] ?? '', arg)}`);
    console.log(`areas=${screensAreas(paths, argv[4] ?? '', arg)}`);
    console.log(`format=${formatScope(paths, argv[4] ?? '', arg)}`);
  } else if (mode === 'verdict') {
    const { state, problems } = outcome(
      JSON.parse(input),
      arg === 'true',
      argv[4] !== 'false',
      argv[5] === 'true' ? 'feature' : (argv[5] ?? 'full'),
      argv[6] ?? '',
      argv[7] ?? '',
    );
    if (state === 'cancelled') {
      console.log('cancelled=true');
      console.log(
        'Cancelled: a newer push superseded this run (its head is no longer the head of the pull request). Look at the newest head.',
      );
      exit(0);
    }
    for (const p of problems) console.log(`FAIL ${p}`);
    if (problems.length) exit(1);
    console.log(
      arg === 'true'
        ? 'Green: docs-only pull request, heavy jobs skipped on purpose.'
        : argv[5] === 'true' || argv[5] === 'feature' || argv[5] === 'line'
          ? 'Green: light check for a pull request into a version line or a feature branch (what its level skips runs when it is merged into main), every other job passed.'
          : argv[4] === 'false'
            ? 'Green: starter and demo skipped on purpose (no changed file can affect them), every other job passed.'
            : 'Green: every job passed.',
    );
  } else {
    console.error('usage: ci-changes.mjs docs-only|classify <head ref> [<base>] | verdict <docs_only> [<starter_demo> [<light>]]');
    exit(2);
  }
}
