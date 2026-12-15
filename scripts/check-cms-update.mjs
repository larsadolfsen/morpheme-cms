import { spawnSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { config } from '../site/siteConfig.mjs';
import { workerModules } from './worker-modules.mjs';

const [
  { RUNNING, checkForUpdate, cmsStatus, dailyCheck, handleCms, previewAddress, rememberHost, startUpdate, watchUpdate },
  { GitHubError },
  { releaseFor },
] = await workerModules('cms-update.js', 'files.js', 'store.js');

const problems = [];
const expect = (ok, what) => ok || problems.push(what);

const T0 = Date.parse('2026-11-04T10:00:00Z');
const MINUTE = 60 * 1000;
const PACKAGE = '@morphemecms/cms';
const danish = String(config.locale).startsWith('da');
const commitUpdate = (v) => (danish ? `Opdater Morpheme til ${v}` : `Update Morpheme to ${v}`);
const commitUndo = (v) => (danish ? `Fortryd opdateringen af Morpheme til ${v}` : `Undo the update of Morpheme to ${v}`);

function kvStore() {
  const map = new Map();
  const kv = {
    reads: 0,
    writes: 0,
    map,
    get: async (key, type) => {
      kv.reads++;
      const value = map.get(key);
      return value === undefined ? null : type === 'json' ? JSON.parse(value) : value;
    },
    put: async (key, value) => {
      kv.writes++;
      map.set(key, String(value));
    },
    delete: async (key) => {
      kv.writes++;
      map.delete(key);
    },
    list: async ({ prefix = '' } = {}) => ({ keys: [...map.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }),
  };
  return kv;
}
const stored = (kv, key) => (kv.map.has(key) ? JSON.parse(kv.map.get(key)) : null);

function tarball(files) {
  const blocks = [];
  for (const [path, text] of Object.entries(files)) {
    const data = new TextEncoder().encode(text);
    const header = new Uint8Array(512);
    header.set(new TextEncoder().encode(path), 0);
    header.set(new TextEncoder().encode(data.length.toString(8).padStart(11, '0')), 124);
    blocks.push(header, data, new Uint8Array(Math.ceil(data.length / 512) * 512 - data.length));
  }
  blocks.push(new Uint8Array(1024));
  return gzipSync(Buffer.concat(blocks));
}

const CHANGELOG = '# Changelog\n\n## 0.1.1\n\n- Fixed a thing.\n\n## 0.1.0\n\n- The first version.\n';
const manifestOf = (version, extra = {}) => ({
  name: PACKAGE,
  version,
  license: 'MIT',
  dist: { tarball: `https://registry.npmjs.org/@morphemecms/cms/-/cms-${version}.tgz`, integrity: `sha512-${version}` },
  ...extra,
});

function world({
  range = '0.1.0',
  latest = '0.1.1',
  manifestExtra = {},
  lock = true,
  content = {},
  contracts = 6,
  items = [],
  releases = {},
} = {}) {
  const files = {
    'wrangler.jsonc': '{\n  "build": {\n    "command": "npm run check && npm run build",\n  },\n}\n',
    'package.json': JSON.stringify({ name: 'site', dependencies: { [PACKAGE]: range } }, null, 2) + '\n',
    'package-lock.json':
      JSON.stringify(
        {
          name: 'site',
          lockfileVersion: 3,
          packages: {
            '': { name: 'site', dependencies: { [PACKAGE]: range } },
            [`node_modules/${PACKAGE}`]: { version: range, resolved: manifestOf(range).dist.tarball, integrity: `sha512-${range}` },
          },
        },
        null,
        2,
      ) + '\n',
  };
  Object.assign(files, content);
  if (!lock) delete files['package-lock.json'];
  const w = {
    kv: kvStore(),
    files,
    commits: [],
    branches: {},
    deleted: [],
    forwarded: [],
    moves: 0,
    head: () => `head${w.commits.filter((c) => !c.onBranch).length + w.moves}`,
    built: {},
    noPreview: false,
    notices: [],
    urls: [],
    checks: {},
    forbidden: false,
    commitFails: null,
    may: true,
    latest,
    readCount: 0,
    items,
    releases,
  };
  w.env = { GITHUB_PUBLISH_TOKEN: 'token', PUSH: w.kv, PREVIEW_URL: 'https://{branch}-site.example' };
  w.deps = {
    readFiles: async (env, paths) => {
      w.readCount++;
      return { head: w.head(), texts: paths.map((p) => files[p]) };
    },
    readFolder: async (env, folder) => ({
      head: w.head(),
      files: Object.entries(files)
        .filter(([path]) => path.startsWith(`${folder}/`))
        .map(([path, text]) => ({ path, text })),
    }),
    readStoreItems: async () => w.items,
    storeRelease: async (env, id, version) => w.releases[`${id}@${version}`] ?? null,
    previewAddress: (env, branch) => (w.noPreview ? null : previewAddress(env, branch)),
    createBranch: async (env, name, head) => {
      if (w.branchFailure) throw w.branchFailure;
      w.branches[name] = { head, files: { ...files } };
    },
    deleteBranch: async (env, name) => {
      if (!(name in w.branches)) return;
      delete w.branches[name];
      w.deleted.push(name);
    },
    fastForward: async (env, commit) => {
      const branch = Object.values(w.branches).find((b) => b.commit === commit);
      if (!branch || w.protected || branch.head !== w.head()) throw new Error('not a fast forward');
      Object.assign(files, branch.files);
      w.forwarded.push(commit);
    },
    commitFiles: async (env, head, headline, changes, ctx, token, onBranch) => {
      if (w.failure && w.commits.length >= (w.commitFails ?? 0)) throw w.failure;
      if (!onBranch && w.protected) throw new GitHubError('protected branch', 200);
      const target = onBranch ? w.branches[onBranch].files : files;
      for (const { path, text } of changes) target[path] = text;
      w.commits.push({ headline, changes, head, onBranch });
      const id = `c${w.commits.length}`;
      if (onBranch) w.branches[onBranch].commit = id;
      return id;
    },
    fetch: async (url) => {
      url = String(url);
      w.urls.push(url);
      const check = /api\.github\.com\/repos\/[^/]+\/[^/]+\/commits\/(\w+)\/check-runs$/.exec(url);
      if (check) {
        if (w.forbidden) return new Response('{}', { status: 403 });
        const conclusion = w.checks[check[1]];
        const runs = [{ app: { slug: 'some-other-app' }, conclusion: 'failure', started_at: '2026-11-04T10:00:00Z' }];
        if (conclusion) runs.push({ app: { slug: 'cloudflare-workers-and-pages' }, conclusion, started_at: '2026-11-04T10:01:00Z' });
        return Response.json({ check_runs: runs });
      }
      const preview = /^https:\/\/(.+)-site\.example\/editor\/version\.json$/.exec(url);
      if (preview)
        return w.built[preview[1]]
          ? Response.json({ commit: w.built[preview[1]], builtAt: '2026-11-04T10:02:00Z' })
          : new Response('{}', { status: 404 });
      if (url === 'https://registry.npmjs.org/-/package/@morphemecms%2fcms/dist-tags') return Response.json({ latest: w.latest });
      const manifest = /^https:\/\/registry\.npmjs\.org\/@morphemecms%2fcms\/(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/.exec(url);
      if (manifest) return Response.json(manifestOf(manifest[1], manifest[1] === w.latest ? manifestExtra : {}));
      if (url.endsWith('.tgz'))
        return new Response(
          tarball({
            'package/CHANGELOG.md': CHANGELOG,
            'package/lib/contracts.mjs': `export const APP_API = ${contracts};\nexport const APP_APIS = Object.freeze([${contracts}]);\nexport const THEME_API = ${contracts};\n`,
          }),
        );
      return new Response('{}', { status: 404 });
    },
    notify: async (env, notice, texts) => void w.notices.push({ notice, texts }),
    mayEdit: async () => w.may,
  };
  return w;
}

async function settle(w, now = T0 + MINUTE) {
  const update = stored(w.kv, 'cms:update');
  w.built[update.branch.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()] = update.commit;
  await watchUpdate(w.env, w.deps, now);
}

async function updated(w, now = T0) {
  await checkForUpdate(w.env, w.deps, now);
  if (stored(w.kv, 'cms:update')?.state === 'trying') await settle(w, now + MINUTE);
}

async function started(w, now = T0) {
  const update = await startUpdate(w.env, '0.1.1', w.deps, now);
  await settle(w, now + MINUTE);
  return update;
}

const request = (path, init) => new Request(`https://site.example${path}`, init);
const post = (version) =>
  request('/api/cms/update', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version }) });

{
  const w = world();
  const base = { 'package.json': w.files['package.json'], 'package-lock.json': w.files['package-lock.json'] };
  await checkForUpdate(w.env, w.deps, T0);
  expect(w.commits.length === 1, `opdateringen lavede ${w.commits.length} commits, ikke 1`);
  expect(w.commits[0]?.onBranch === 'cms-update-0-1-1', 'the update was not committed to the branch cms-update-0-1-1');
  expect(
    JSON.parse(w.files['package.json']).dependencies[PACKAGE] === '0.1.0' && w.forwarded.length === 0,
    "the update reached the site's branch before its branch had built",
  );
  expect(stored(w.kv, 'cms:update')?.state === 'trying', `cms:update was ${JSON.stringify(stored(w.kv, 'cms:update'))}, not trying`);
  await watchUpdate(w.env, w.deps, T0 + MINUTE);
  expect(
    stored(w.kv, 'cms:update')?.state === 'trying' && w.forwarded.length === 0,
    "a branch with no answer was moved onto the site's branch",
  );
  await settle(w, T0 + 2 * MINUTE);
  expect(w.forwarded.join() === 'c1' && w.deleted.join() === 'cms-update-0-1-1', 'a green branch was not fast-forwarded and deleted');
  expect(w.commits[0]?.headline === commitUpdate('0.1.1'), `commitbeskeden var "${w.commits[0]?.headline}"`);
  expect(JSON.parse(w.files['package.json']).dependencies[PACKAGE] === '0.1.1', 'package.json sagde ikke 0.1.1');
  const entry = JSON.parse(w.files['package-lock.json']).packages[`node_modules/${PACKAGE}`];
  expect(
    entry.version === '0.1.1' && entry.resolved === manifestOf('0.1.1').dist.tarball && entry.integrity === 'sha512-0.1.1',
    'the lock did not get the resolved and integrity of 0.1.1',
  );
  expect(
    w.files['wrangler.jsonc'].includes('"command": "npx morpheme ci-build"') &&
      w.commits[0].changes.some((c) => c.path === 'wrangler.jsonc'),
    'the update did not move the build command to morpheme ci-build',
  );
  expect(w.files['package.json'].endsWith('}\n') && w.files['package-lock.json'].endsWith('}\n'), 'the files did not end with a newline');
  const update = stored(w.kv, 'cms:update');
  expect(
    update?.state === 'waiting' && update.from === '0.1.0' && update.to === '0.1.1' && update.commit === 'c1',
    `cms:update var ${JSON.stringify(update)}`,
  );
  expect(stored(w.kv, 'cms:notes:0.1.1')?.text === '- Fixed a thing.', 'versionens noter blev ikke gemt');
  expect(stored(w.kv, 'cms:notes:0.1.0') === null, 'noter for en version, sitet allerede har, blev gemt');
  expect(stored(w.kv, 'cms:checked')?.latest === '0.1.1', 'cms:checked fik ikke latest');

  const before = w.urls.length;
  await checkForUpdate(w.env, w.deps, T0 + 60 * MINUTE);
  expect(w.commits.length === 1 && w.urls.length === before, 'timetjekket gjorde noget, mens en opdatering ventede');

  w.checks.c1 = 'failure';
  await watchUpdate(w.env, w.deps, T0 + 2 * MINUTE);
  expect(w.commits.length === 2 && w.commits[1].headline === commitUndo('0.1.1'), 'en fejlet opdatering blev ikke fortrudt med en commit');
  expect(!w.commits[1].changes.some((c) => c.path === 'wrangler.jsonc'), 'the undo wrote wrangler.jsonc again');
  expect(JSON.parse(w.files['package.json']).dependencies[PACKAGE] === RUNNING, 'the undo did not write the running version back');
  expect(
    JSON.parse(w.files['package-lock.json']).packages[`node_modules/${PACKAGE}`].integrity === `sha512-${RUNNING}`,
    'the undo did not write the running version back into the lock',
  );
  const retry = stored(w.kv, 'cms:retry:0.1.1');
  expect(
    retry?.version === '0.1.1' && retry.reason === 'build-failed' && typeof retry.buildUrl === 'string' && !w.kv.map.has('cms:skip:0.1.1'),
    `the failed version was kept as ${JSON.stringify(retry)}`,
  );
  const undoing = stored(w.kv, 'cms:update');
  expect(undoing?.state === 'undoing' && undoing.undoCommit === 'c2', `cms:update var ${JSON.stringify(undoing)}`);
  expect(w.notices.length === 0, 'a notice was sent before the undo was built');
  await watchUpdate(w.env, w.deps, T0 + 3 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'undoing', 'the undo counted as finished without a result');
  w.checks.c2 = 'success';
  await watchUpdate(w.env, w.deps, T0 + 4 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'undone', 'fortrydelsen blev ikke til undone');
  expect(w.notices.length === 1 && w.notices[0].notice.error === true, 'undone did not give one notice with error');
  const notice = w.notices[0]?.notice;
  expect(notice?.type === 'updates' && notice.id === 'cms' && notice.text.includes('0.1.1'), 'beskeden havde ikke typen updates');
  expect(
    Object.keys(w.notices[0]?.texts ?? {})
      .sort()
      .join() === 'da-DK,en-US' && w.notices[0].texts['da-DK'][notice.text]?.includes('fortrudt'),
    'beskeden havde ikke den danske tekst',
  );
  Object.assign(w.files, base);
  await checkForUpdate(w.env, w.deps, T0 + 70 * MINUTE);
  const waited = stored(w.kv, 'cms:checked')?.problem;
  expect(
    w.commits.length === 2 && waited?.kind === 'failed' && waited.retryAt === T0 + 2 * MINUTE + 24 * 60 * MINUTE,
    'a version that failed was tried again within 24 hours',
  );
  await checkForUpdate(w.env, w.deps, T0 + 2 * MINUTE + 24 * 60 * MINUTE);
  expect(
    w.commits.length === 3 && w.commits[2].onBranch === 'cms-update-0-1-1' && stored(w.kv, 'cms:update')?.state === 'trying',
    'a version that failed was not tried again after 24 hours',
  );
}

{
  const zone = 'Europe/Copenhagen';
  const w = world();
  await dailyCheck(w.env, w.deps, Date.parse('2026-11-14T12:07:00Z'), zone);
  expect(w.commits.length === 1, 'a site never checked was not checked at once');
  await w.kv.put('cms:update', JSON.stringify({ ...stored(w.kv, 'cms:update'), state: 'done' }));
  w.files['package.json'] = JSON.stringify({ dependencies: { [PACKAGE]: '0.1.0' } });
  const urls = w.urls.length;
  const reads = w.kv.reads;
  await dailyCheck(w.env, w.deps, Date.parse('2026-11-14T13:07:00Z'), zone);
  await dailyCheck(w.env, w.deps, Date.parse('2026-11-15T01:07:00Z'), zone);
  expect(w.urls.length === urls && w.commits.length === 1, 'the hourly cron checked npm again the same day or before 03:00');
  expect(w.kv.reads - reads === 4, `the hourly cron read KV ${w.kv.reads - reads} times, not twice an hour`);
  await dailyCheck(w.env, w.deps, Date.parse('2026-11-15T02:07:00Z'), zone);
  expect(w.urls.length > urls, 'the hourly cron did not check npm at 03:00 the next day');
}

{
  const w = world();
  w.files['package.json'] = JSON.stringify({ dependencies: { [PACKAGE]: RUNNING } });
  await w.kv.put(
    'cms:update',
    JSON.stringify({ commit: 'c1', from: '0.0.0', to: RUNNING, at: new Date(T0).toISOString(), state: 'waiting' }),
  );
  await watchUpdate(w.env, w.deps, T0 + 5 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'done', 'an update that was running did not become done');
  expect(w.notices.length === 1 && !w.notices[0].notice.error, 'done did not give one notice without error');
  await watchUpdate(w.env, w.deps, T0 + 6 * MINUTE);
  expect(w.notices.length === 1, 'done blev meldt to gange');
}

for (const range of ['*', '^0.1.0', 'next']) {
  const w = world({ range });
  await updated(w);
  expect(w.commits.length === 0, `"${range}" blev opdateret`);
  expect(stored(w.kv, 'cms:checked')?.problem?.kind === 'not-managed', `"${range}" gav ikke not-managed`);
}

{
  const w = world({ latest: '1.0.0' });
  await updated(w);
  expect(
    w.commits.length === 1 && w.commits[0].onBranch === 'cms-update-1-0-0' && !stored(w.kv, 'cms:checked')?.problem,
    'a new line was held back, or not tried on a branch',
  );
  expect(stored(w.kv, 'cms:checked')?.latest === '1.0.0', 'latest blev ikke gemt ved en hovedversion');
  const s = world();
  await s.kv.put(
    'cms:retry:0.1.1',
    JSON.stringify({ version: '0.1.1', at: new Date(T0 - 60 * MINUTE).toISOString(), reason: 'build-failed' }),
  );
  await updated(s);
  expect(
    s.commits.length === 0 && stored(s.kv, 'cms:checked')?.problem?.kind === 'failed',
    'a version that failed an hour ago was tried again, or reported wrongly',
  );
  const old = world();
  await old.kv.put(
    'cms:retry:0.1.1',
    JSON.stringify({ version: '0.1.1', at: new Date(T0 - 25 * 60 * MINUTE).toISOString(), reason: 'build-failed' }),
  );
  await updated(old);
  expect(old.commits.length === 1, 'a version that failed 25 hours ago was not tried again');
  const n = world({ latest: '0.1.0' });
  await updated(n);
  expect(n.commits.length === 0 && !stored(n.kv, 'cms:checked')?.problem, 'der var et problem, selv om sitet er opdateret');
}

for (const error of [new GitHubError('Forbidden', 403), new GitHubError('Resource not accessible by personal access token', 200)]) {
  const w = world();
  w.failure = error;
  await updated(w);
  expect(stored(w.kv, 'cms:update') === null, `cms:update blev gemt, selv om gemningen fejlede (${error.status})`);
  expect(
    stored(w.kv, 'cms:checked')?.problem?.kind === 'cannot-write',
    `a key without write access did not give cannot-write (${error.status})`,
  );
}

for (const [what, patch] of [
  ['without a key', { GITHUB_PUBLISH_TOKEN: undefined }],
  ['uden KV', { PUSH: undefined }],
]) {
  const w = world();
  const env = { ...w.env, ...patch };
  await checkForUpdate(env, w.deps, T0);
  await watchUpdate(env, w.deps, T0);
  expect(
    w.urls.length === 0 && w.readCount === 0 && w.kv.writes === (what === 'without a key' ? 1 : 0) && w.commits.length === 0,
    `tjekket gjorde noget ${what}`,
  );
}

{
  const w = world();
  await updated(w);
  w.forbidden = true;
  await watchUpdate(w.env, w.deps, T0 + MINUTE);
  expect(stored(w.kv, 'cms:checked')?.noChecks === true, 'noChecks blev ikke sat, da check runs gav 403');
  await watchUpdate(w.env, w.deps, T0 + 19 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'waiting' && w.commits.length === 1, 'opdateringen blev fortrudt efter 19 minutter');
  await watchUpdate(w.env, w.deps, T0 + 22 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'undoing' && w.commits.length === 2, 'opdateringen blev ikke fortrudt efter 21 minutter');
  await watchUpdate(w.env, w.deps, T0 + 31 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'undoing', 'the undo counted as finished after 9 minutes');
  await watchUpdate(w.env, w.deps, T0 + 43 * MINUTE);
  const timedOut = stored(w.kv, 'cms:update');
  expect(
    timedOut?.state === 'stuck' && typeof timedOut.buildUrl === 'string' && w.notices.length === 1,
    `an undo that timed out was ${JSON.stringify(timedOut)}, not stuck with the build link`,
  );
  expect(stored(w.kv, 'cms:checked')?.noChecks === true, 'noChecks got lost');
}

{
  const w = world();
  await updated(w);
  w.checks.c1 = 'failure';
  w.failure = new GitHubError('Conflict', 409);
  w.commitFails = 1;
  await watchUpdate(w.env, w.deps, T0 + 2 * MINUTE);
  expect(stored(w.kv, 'cms:update')?.state === 'stuck', 'en fortrydelse, der ikke kunne gemmes, gav ikke stuck');
  expect(w.notices.length === 1 && w.notices[0].notice.error === true, 'stuck did not give one notice with error');
  const urls = w.urls.length;
  await watchUpdate(w.env, w.deps, T0 + 3 * MINUTE);
  expect(w.notices.length === 1 && w.urls.length === urls && w.commits.length === 1, 'minuttet efter stuck gjorde noget');
  const u = world();
  await updated(u);
  u.checks.c1 = 'failure';
  await watchUpdate(u.env, u.deps, T0 + 2 * MINUTE);
  u.checks.c2 = 'failure';
  await watchUpdate(u.env, u.deps, T0 + 3 * MINUTE);
  expect(
    stored(u.kv, 'cms:update')?.state === 'stuck' && u.notices.length === 1 && u.notices[0].notice.error,
    'en fortrydelse, der ikke byggede, gav ikke stuck',
  );
}

{
  const w = world();
  await watchUpdate(w.env, w.deps, T0);
  expect(
    w.kv.reads === 1 && w.urls.length === 0 && w.kv.writes === 0,
    `the minute without an update read ${w.kv.reads} times and made ${w.urls.length} calls`,
  );
}

{
  const w = world({ latest: '1.0.0' });
  w.may = false;
  expect((await handleCms(request('/api/cms'), w.env, undefined, w.deps))?.status === 403, 'en, der ikke kan gemme, fik status');
  expect((await handleCms(post('1.0.0'), w.env, undefined, w.deps))?.status === 403, 'en, der ikke kan gemme, kunne opdatere');
  expect((await handleCms(request('/api/other'), w.env, undefined, w.deps)) === null, 'en anden adresse blev ikke givet videre');
  w.may = true;
  await updated(w);
  const status = await (await handleCms(request('/api/cms'), w.env, undefined, w.deps)).json();
  expect(
    status.running === RUNNING &&
      status.token === true &&
      status.kv === true &&
      status.checked?.latest === '1.0.0' &&
      status.update?.state === 'waiting' &&
      Array.isArray(status.failed) &&
      Array.isArray(status.skipped) &&
      Array.isArray(status.notes),
    `statussen havde ikke formen: ${JSON.stringify(status)}`,
  );
  expect((await handleCms(post('0.9.9'), w.env, undefined, w.deps)).status === 400, 'en version, der ikke er latest, blev taget imod');

  const k = world();
  await updated(k);
  expect((await handleCms(post('0.1.1'), k.env, undefined, k.deps)).status === 409, 'en opdatering, mens en anden venter, gav ikke 409');

  const s = world();
  await s.kv.put('cms:retry:0.1.1', JSON.stringify({ version: '0.1.1', at: new Date(T0).toISOString(), reason: 'build-failed' }));
  await updated(s);
  expect(
    s.commits.length === 0 &&
      (await (await handleCms(request('/api/cms'), s.env, undefined, s.deps)).json()).failed[0]?.version === '0.1.1',
    'a failed version was not in the status',
  );
  const again = await handleCms(post('0.1.1'), s.env, undefined, s.deps);
  expect(again.status === 200 && (await again.json()).update?.state === 'trying', 'Try again did not give a trying update');
  expect(s.commits.length === 1 && s.commits[0].onBranch === 'cms-update-0-1-1', 'Try again did not commit to the branch');

  const n = world({ manifestExtra: { dependencies: { left: '1.0.0' } } });
  await updated(n);
  expect(n.commits.length === 0 && stored(n.kv, 'cms:checked')?.problem?.kind === 'needs-npm', 'needs-npm blev ikke meldt af timetjekket');
  const npm = await handleCms(post('0.1.1'), n.env, undefined, n.deps);
  expect(npm.status === 422 && (await npm.json()).error === 'needs-npm', 'a package that needs npm did not give 422');

  const c = world();
  await checkForUpdate({ ...c.env, GITHUB_PUBLISH_TOKEN: undefined }, c.deps, T0);
  c.kv.map.set('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: '0.1.1' }));
  c.failure = new GitHubError('Forbidden', 403);
  expect((await handleCms(post('0.1.1'), c.env, undefined, c.deps)).status === 502, 'a key that cannot save did not give 502');
  expect(
    (await handleCms(post('0.1.1'), { ...c.env, GITHUB_PUBLISH_TOKEN: undefined }, undefined, c.deps)).status === 503,
    'without a key did not give 503',
  );
  const direct = await startUpdate(world().env, '0.1.1', world().deps, T0).catch((e) => e);
  expect(direct?.to === '0.1.1' && direct.state === 'trying', 'startUpdate gav ikke opdateringen');
}

{
  const lines = 'prefer-offline=true\naudit=false\nfund=false\n';
  const none = world();
  await started(none);
  expect(none.files['.npmrc'] === lines, `.npmrc was not created: ${JSON.stringify(none.files['.npmrc'])}`);
  expect(
    none.commits[0].changes
      .map((c) => c.path)
      .sort()
      .join() === '.npmrc,package-lock.json,package.json,wrangler.jsonc',
    'the commit did not hold package.json, the lock, wrangler.jsonc and .npmrc',
  );
  none.files['.npmrc'] = undefined;
  none.files['wrangler.jsonc'] = '{\n  "build": {\n    "command": "npm run check && npm run build",\n  },\n}\n';
  none.checks.c1 = 'failure';
  await watchUpdate(none.env, none.deps, T0 + 2 * MINUTE);
  expect(
    none.commits.length === 2 &&
      none.commits[1].changes
        .map((c) => c.path)
        .sort()
        .join() === 'package-lock.json,package.json',
    'the undo wrote more than package.json and the lock',
  );
  const own = world();
  own.files['.npmrc'] = 'registry=https://example.com/\naudit=true\n';
  await started(own);
  expect(
    own.files['.npmrc'] === 'registry=https://example.com/\naudit=true\nprefer-offline=true\nfund=false\n',
    `the .npmrc did not keep its own lines: ${JSON.stringify(own.files['.npmrc'])}`,
  );
  const done = world();
  done.files['.npmrc'] = lines;
  await started(done);
  expect(
    done.commits[0].changes.every((c) => c.path !== '.npmrc') && done.files['.npmrc'] === lines,
    'an .npmrc with the lines was written again',
  );
}

{
  const running = RUNNING.split('-')[0];
  const [major, minor, patch] = running.split('.').map(Number);
  const next1 = `${major}.${minor}.${patch + 1}`;
  const next2 = `${major}.${minor}.${patch + 2}`;
  const w = world();
  for (const v of ['0.0.0', running, next1, next2, '9.9.9'])
    await w.kv.put(`cms:notes:${v}`, JSON.stringify({ version: v, text: `Notes ${v}` }));
  await w.kv.put('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: next2 }));
  const { notes } = await cmsStatus(w.env, running);
  expect(
    notes.map((n) => n.version).join() === `${next2},${next1}`,
    `noterne var ${notes.map((n) => n.version).join()}, ikke ${next2},${next1}`,
  );
}

{
  const w = world();
  for (const v of ['0.1.0', '0.2.0']) await w.kv.put(`cms:notes:${v}`, JSON.stringify({ version: v, text: `Notes ${v}` }));
  await w.kv.put('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: '0.2.0' }));
  const status = await cmsStatus(w.env, '0.2.0-next-1').catch((e) => e);
  expect(status?.running === '0.2.0-next-1', `en forudgivelse gav ${status?.message ?? status?.running}, ikke status`);
  expect(Array.isArray(status?.notes) && status.notes.length === 0, 'en forudgivelse gav noter');
}

const CROSSING = (() => {
  const [major, minor, patch] = RUNNING.split('-')[0].split('.').map(Number);
  return major === 0 && minor < 19 ? '0.19.0' : `${major}.${minor}.${patch + 1}`;
})();

{
  const page = (cls) => `---\ntitle: "body-small"\n---\n\n<p class="${cls[0]}">body-small</p>\n\n<span class="${cls[1]}">x</span>\n`;
  const before = {
    'src/content/pages/a.md': page(['label-medium', 'color-accent']),
    'src/content/blog/b.md': page(['body-large', 'color-muted']),
    'src/content/pages/c.md': page(['mo-type-label-medium', 'mo-has-accent-color']),
  };
  const w = world({ range: '0.18.1', latest: CROSSING, content: before });
  await updated(w);
  expect(w.commits.length === 1, `the update made ${w.commits.length} commits, not 1`);
  const paths = w.commits[0]?.changes.map((c) => c.path) ?? [];
  expect(
    paths.includes('package.json') && paths.includes('src/content/pages/a.md') && paths.includes('src/content/blog/b.md'),
    `the commit had ${paths.join()}`,
  );
  expect(!paths.includes('src/content/pages/c.md'), 'a page with the new names was rewritten');
  expect(
    w.files['src/content/pages/a.md'] === page(['mo-type-label-medium', 'mo-has-accent-color']),
    'the class names of the page were not rewritten, or a word of text changed',
  );
  expect(
    w.files['src/content/blog/b.md'] === page(['mo-type-body-large', 'mo-has-muted-color']),
    'the class names of the post were not rewritten',
  );
  expect(stored(w.kv, 'cms:update')?.migrated?.length === 2, `cms:update was ${JSON.stringify(stored(w.kv, 'cms:update'))}`);
  w.checks.c1 = 'failure';
  await watchUpdate(w.env, w.deps, T0 + 2 * MINUTE);
  expect(w.commits.length === 2, 'the failed update was not undone with one commit');
  expect(JSON.parse(w.files['package.json']).dependencies[PACKAGE] === RUNNING, 'the undo did not write the version back');
  expect(
    w.files['src/content/pages/a.md'] === before['src/content/pages/a.md'] &&
      w.files['src/content/blog/b.md'] === before['src/content/blog/b.md'],
    'the undo did not write the class names back with the version',
  );
  expect(w.files['src/content/pages/c.md'] === before['src/content/pages/c.md'], 'the undo touched a page the update had not');
  const patch = world({ range: '0.18.2', latest: CROSSING, content: before });
  await updated(patch);
  expect(
    patch.commits[0]?.changes.some((c) => c.path === 'src/content/pages/a.md') &&
      patch.files['src/content/pages/a.md'] === page(['mo-type-label-medium', 'mo-has-accent-color']) &&
      stored(patch.kv, 'cms:update')?.migrated?.length === 2,
    'an update from 0.18.2 to 0.19.0 did not rewrite content',
  );
  const noRewrite = async (range, latest) => {
    const x = world({ range, latest, content: before });
    await updated(x);
    expect(x.commits.length === 1, `the update ${range} to ${latest} made ${x.commits.length} commits`);
    expect(
      x.commits[0]?.changes.every((c) => !c.path.startsWith('src/content/')) && !('migrated' in (stored(x.kv, 'cms:update') ?? {})),
      `an update from ${range} to ${latest} rewrote content`,
    );
  };
  await noRewrite('0.18.0', '0.18.1');
  await noRewrite('0.18.1', '0.18.2');
  await noRewrite('0.18.2', '0.18.3');
  await noRewrite('0.19.0', '0.19.1');
}

{
  const NAMES = [
    ['body-small', 'mo-type-body-small'],
    ['body-medium', 'mo-type-body-medium'],
    ['body-large', 'mo-type-body-large'],
    ['label-medium', 'mo-type-label-medium'],
    ['color-accent', 'mo-has-accent-color'],
    ['color-muted', 'mo-has-muted-color'],
  ];
  const markdown = (pick) => NAMES.map(([old, now]) => `<p class="${pick(old, now)}">${old}</p>`).join('\n\n') + '\n';
  const json = (value) => JSON.stringify(value, null, 2) + '\n';
  const props = (pick) =>
    `<div data-block="text" data-props="${JSON.stringify({ text: markdown(pick) })
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')}"></div>\n`;
  const site = (pick) => ({
    'src/content/team/anna.md': `---\ntitle: Anna\nbio: "<span class=\\"${pick('color-accent', 'mo-has-accent-color')}\\">Hi</span>"\n---\n\n${markdown(pick)}`,
    'src/data/notes.json': json({ title: 'body-small', note: markdown(pick), n: 3 }),
    'src/data/footer.json': json({ columns: [{ heading: 'label-medium', text: markdown(pick) }] }),
    'src/content/pages/p.md': `---\ntitle: P\n---\n\n${props(pick)}`,
    'src/data/other.json': json({ a: 'body-small', b: ['x'] }),
  });
  const before = site((old) => old);
  const after = site((old, now) => now);
  const changed = Object.keys(before).filter((p) => before[p] !== after[p]);
  const w = world({ range: '0.18.1', latest: CROSSING, content: before });
  await updated(w);
  const paths = w.commits[0]?.changes.map((c) => c.path) ?? [];
  const notContent = (p) => !/^src\/(content|data)\//.test(p);
  expect(w.commits.length === 1 && paths.includes('package.json'), 'the update did not commit the version once');
  for (const p of changed) expect(w.files[p] === after[p], `${p} was not rewritten as the editor writes it`);
  expect(
    !paths.includes('src/data/other.json') && w.files['src/data/other.json'] === before['src/data/other.json'],
    'a data file without class names changed',
  );
  expect(
    changed.every((p) => paths.includes(p)) && paths.filter((p) => !notContent(p)).length === changed.length,
    `the commit had ${paths.join()}, not the version and ${changed.join()}`,
  );
  expect(
    JSON.stringify(stored(w.kv, 'cms:update')?.migrated?.slice().sort()) === JSON.stringify(changed.slice().sort()),
    'cms:update did not list the rewritten files',
  );
  w.checks.c1 = 'failure';
  await watchUpdate(w.env, w.deps, T0 + 2 * MINUTE);
  expect(w.commits.length === 2, 'the failed update was not undone with one commit');
  expect(
    Object.keys(before).every((p) => w.files[p] === before[p]),
    'the undo did not write exactly the rewritten files back',
  );
  expect(
    w.commits[1]?.changes
      .map((c) => c.path)
      .filter((p) => p !== 'package.json' && p !== 'package-lock.json')
      .sort()
      .join() === changed.slice().sort().join(),
    'the undo touched other files than the update rewrote',
  );
  const again = world({ range: '0.18.1', latest: CROSSING, content: after });
  await updated(again);
  expect(
    again.commits[0]?.changes.every((c) => notContent(c.path)) && !('migrated' in (stored(again.kv, 'cms:update') ?? {})),
    'a second run rewrote content again',
  );
}

{
  const record = (version) => JSON.stringify({ version, ref: version, files: [{ path: 'theme.json', oid: 'abc' }] }, null, 2);
  const venus = { kind: 'theme', id: 'venus', record: record('1.3.0'), manifest: JSON.stringify({ name: 'Venus', version: '1.3.0' }) };
  const mailchimp = { kind: 'app', id: 'mailchimp', record: record('2.0.0'), manifest: JSON.stringify({ api: 5, version: '2.0.0' }) };
  const own = { kind: 'app', id: 'sara', record: null, manifest: JSON.stringify({ api: 5 }) };
  const problemOf = (w) => stored(w.kv, 'cms:checked')?.problem;
  const run = async (opts) => {
    const w = world(opts);
    await updated(w);
    return w;
  };

  const old = await run({ items: [venus, own], releases: { 'venus@1.3.0': { api: 5 } } });
  expect(old.commits.length === 0 && stored(old.kv, 'cms:update') === null, 'a version a store theme is not written to was taken');
  expect(
    problemOf(old)?.kind === 'contract' && problemOf(old).detail === 'theme venus',
    `the hold was recorded as ${JSON.stringify(problemOf(old))}`,
  );
  expect(stored(old.kv, 'cms:checked')?.latest === '0.1.1', 'the held check did not keep latest');

  const app = await run({ items: [mailchimp], releases: { 'mailchimp@2.0.0': { api: 8 } } });
  expect(app.commits.length === 0 && problemOf(app)?.detail === 'app mailchimp', 'a store app written to another contract was taken');

  const behind = await run({ items: [venus, mailchimp, own], releases: { 'venus@1.3.0': { api: 6 }, 'mailchimp@2.0.0': { api: 6 } } });
  expect(
    behind.commits.length === 1 && !problemOf(behind),
    'an installed release written to the contract (one behind the newest) was held',
  );

  const missing = await run({ items: [venus], releases: { 'venus@1.3.0': { missing: true } } });
  expect(
    missing.commits.length === 0 && /not in the store/.test(problemOf(missing)?.detail),
    `a release the store does not know was recorded as ${JSON.stringify(problemOf(missing))}`,
  );

  const silent = await run({ items: [venus], releases: {} });
  expect(
    silent.commits.length === 0 && problemOf(silent)?.kind === 'contract' && /could not confirm/.test(problemOf(silent).detail),
    `a silent store was recorded as ${JSON.stringify(problemOf(silent))}`,
  );

  const ownOnly = world({ items: [own] });
  let asked = false;
  ownOnly.deps.storeRelease = async () => void (asked = true);
  await updated(ownOnly);
  expect(ownOnly.commits.length === 1 && !asked, 'a site with only its own app was held, or asked the store');

  const unreadable = world({ items: [venus] });
  const fetch = unreadable.deps.fetch;
  unreadable.deps.fetch = async (url, init) =>
    String(url).endsWith('.tgz') ? new Response(tarball({ 'package/CHANGELOG.md': CHANGELOG })) : fetch(url, init);
  await updated(unreadable);
  expect(unreadable.commits.length === 0 && problemOf(unreadable)?.kind === 'unreachable', 'unreadable contracts were taken on a guess');

  const failing = world({ items: [venus] });
  failing.deps.readStoreItems = async () => {
    throw new Error('github');
  };
  await updated(failing);
  expect(failing.commits.length === 0 && problemOf(failing)?.kind === 'unreachable', 'an unreadable site was taken');

  const calls = [];
  const storeAnswering = (status, body) => async (url, init) => {
    calls.push({ url: String(url), auth: init?.headers?.authorization });
    if (status === 'throw') throw new Error('offline');
    return new Response(JSON.stringify(body ?? {}), { status });
  };
  const keyed = { MORPHEME_STORE_KEY: 'key', MORPHEME_STORE_URL: 'https://store.example' };
  const got = await releaseFor(keyed, 'theme_abc', '1.3.0', storeAnswering(200, { id: 'theme_abc', version: '1.3.0', api: 6 }));
  expect(got?.api === 6, `a 200 gave ${JSON.stringify(got)}`);
  expect(
    calls[0]?.url === 'https://store.example/store/releases/theme_abc/1.3.0' && calls[0].auth === 'Bearer key',
    `the call was ${JSON.stringify(calls[0])}`,
  );
  expect((await releaseFor(keyed, 'x', '1.0.0', storeAnswering(404)))?.missing === true, 'a 404 did not give missing');
  expect((await releaseFor(keyed, 'x', '1.0.0', storeAnswering(500))) === null, 'a 500 did not give no answer');
  expect((await releaseFor(keyed, 'x', '1.0.0', storeAnswering('throw'))) === null, 'an offline store did not give no answer');
  expect((await releaseFor(keyed, 'x', '1.0.0', storeAnswering(200, { api: 'six' }))) === null, 'a 200 without an api number was taken');
  const before = calls.length;
  expect(
    (await releaseFor({}, 'x', '1.0.0', storeAnswering(200, { api: 6 }))) === null && calls.length === before,
    'a site without a store key asked the store',
  );
}

{
  const w = world();
  w.env = { PUSH: w.kv };
  await updated(w);
  expect(w.commits.length === 0 && w.urls.length === 0, 'a site without a token went to npm or GitHub');
  expect(
    stored(w.kv, 'cms:checked')?.problem?.kind === 'no-token',
    `no token was recorded as ${JSON.stringify(stored(w.kv, 'cms:checked'))}`,
  );
  const due = world();
  due.env = { PUSH: due.kv };
  await dailyCheck(due.env, due.deps, T0);
  expect(stored(due.kv, 'cms:checked')?.problem?.kind === 'no-token', 'the daily check did not record a missing token');
  const none = world();
  expect((await dailyCheck({}, none.deps, T0)) === undefined && none.urls.length === 0, 'a site without KV did something');
}

{
  const themes = String(config.themes ?? 'src/themes').replace(/\/$/, '');
  const apps = String(config.apps?.folder ?? 'src/apps').replace(/\/$/, '');
  const STORE_CSS = '.mo-button__text { color: red; }\n';
  const own = (pick) => ({
    [`${themes}/mine/theme.json`]: '{ "api": 8 }\n',
    [`${themes}/mine/styles.css`]: pick(
      '.mo-button__text { gap: var(--mo-density-user); }\n',
      ':where(.mo-button).mo-is-text { gap: var(--mo-sys-density-user); }\n',
    ),
    [`${apps}/mine/app.json`]: pick(
      JSON.stringify({ api: 8, icon: 'format_list_numbered' }, null, 2) + '\n',
      JSON.stringify({ api: 8, icon: 'format_list_numbered' }, null, 2) + '\n',
    ),
    [`${apps}/mine/Rows.tsx`]: pick(
      'import { ListItem } from \'@theme/ui/List\';\nexport const a = (\n  <>\n    <ListItem leadingIcon="check" columns headline="a" />\n    <ListItem leadingAvatar="A" leadingVideo={{ src: s }} headline="b" />\n  </>\n);\n',
      'import { ListItem } from \'@theme/ui/List\';\nexport const a = (\n  <>\n    <ListItem leadingIcon="check" headline="a" />\n    <ListItem leadingAvatar="A" leadingVideo={{ src: s }} headline="b" />\n  </>\n);\n',
    ),
    [`${apps}/app_0123456789abcdef/store.json`]: '{ "version": "1.0.0" }\n',
    [`${apps}/app_0123456789abcdef/styles.css`]: STORE_CSS,
    'src/content/pages/cards.md': pick(
      '---\ntitle: Cards\nicon: map-pin\n---\n\nText with icon: map-pin in it.\n',
      '---\ntitle: Cards\nicon: location_on\n---\n\nText with icon: map-pin in it.\n',
    ),
    'src/data/footer.json': pick(
      JSON.stringify(
        {
          links: [
            { icon: 'github-logo', label: 'GitHub' },
            { icon: 'mail', label: 'Mail' },
          ],
        },
        null,
        2,
      ) + '\n',
      JSON.stringify(
        {
          links: [
            { icon: 'github-logo', label: 'GitHub' },
            { icon: 'mail', label: 'Mail' },
          ],
        },
        null,
        2,
      ) + '\n',
    ),
  });
  const before = own((old) => old);
  const after = own((old, now) => now);
  const w = world({ range: '0.19.5', latest: CROSSING, content: before });
  await updated(w);
  expect(w.commits.length === 1, `the update made ${w.commits.length} commits, not 1`);
  const paths = w.commits[0]?.changes.map((c) => c.path) ?? [];
  for (const p of Object.keys(before)) {
    if (p.includes('app_0123456789abcdef') || before[p] === after[p]) {
      expect(w.files[p] === before[p] && !paths.includes(p), `${p} was changed`);
    } else expect(w.files[p] === after[p] && paths.includes(p), `${p} was not rewritten: ${JSON.stringify(w.files[p])}`);
  }
  expect(/"code"/.test(w.files['.morpheme-migrations.json'] ?? ''), 'the marker file was not written in the same commit');
  expect(paths.includes('.morpheme-migrations.json') && paths.includes('package.json'), `the commit had ${paths.join()}`);
  expect(
    stored(w.kv, 'cms:update')?.code?.includes(`${themes}/mine/styles.css`),
    `cms:update was ${JSON.stringify(stored(w.kv, 'cms:update'))}`,
  );
  const twice = world({
    range: '0.19.5',
    latest: CROSSING,
    content: { ...after, '.morpheme-migrations.json': w.files['.morpheme-migrations.json'] },
  });
  await updated(twice);
  expect(
    twice.commits.length === 1 &&
      twice.commits[0].changes.every((c) => !c.path.startsWith('src/') && c.path !== '.morpheme-migrations.json'),
    'an update with the marker rewrote the own files again',
  );
  w.checks.c1 = 'failure';
  await watchUpdate(w.env, w.deps, T0 + 2 * MINUTE);
  expect(w.commits.length === 2, 'the failed update was not undone with one commit');
  for (const p of Object.keys(before)) expect(w.files[p] === before[p], `the undo did not write ${p} back`);
  expect(w.files['.morpheme-migrations.json'] == null, 'the undo left the marker file');
  expect(!w.kv.map.has('cms:names-backup'), 'the undo left its backup');
  const none = world({ range: '0.19.6', latest: '0.19.7', content: before });
  await updated(none);
  expect(
    none.commits[0]?.changes.every((c) => !c.path.startsWith('src/')) && !('code' in (stored(none.kv, 'cms:update') ?? {})),
    'an update from 0.19.6 rewrote',
  );
  const unsafe = {
    ...before,
    [`${apps}/mine/View.tsx`]:
      "import { Button } from '@theme/ui/Button';\nexport const a = (b) => <Button size={b ? 'medium' : 'large'} />;\n",
  };
  const stop = world({ range: '0.19.5', latest: CROSSING, content: unsafe });
  await stop.kv.put('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: CROSSING }));
  const res = await handleCms(post(CROSSING), stop.env, undefined, stop.deps);
  const body = await res.json();
  expect(
    res.status === 422 && body.error === 'unsafe-code' && body.detail.some((l) => l.includes('View.tsx:2')),
    `the unsafe update answered ${res.status} ${JSON.stringify(body)}`,
  );
  expect(stop.commits.length === 0, 'an unsafe update committed');
  const item = world({
    range: '0.19.5',
    latest: CROSSING,
    content: {
      ...before,
      [`${apps}/mine/Rows.tsx`]:
        'import { ListItem } from \'@theme/ui/List\';\nexport const a = (c) => <ListItem leadingVideo={c} columns={c.wide} headline="a" />;\n',
    },
  });
  await item.kv.put('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: CROSSING }));
  const itemRes = await handleCms(post(CROSSING), item.env, undefined, item.deps);
  const itemBody = await itemRes.json();
  expect(
    itemRes.status === 422 && itemBody.detail.some((l) => l.includes('Rows.tsx:2') && l.includes('columns')),
    `a computed columns answered ${itemRes.status} ${JSON.stringify(itemBody)}`,
  );
  expect(item.commits.length === 0, 'an unsafe item update committed');
  const auto = world({ range: '0.19.5', latest: CROSSING, content: unsafe });
  await updated(auto);
  expect(
    auto.commits.length === 0 && stored(auto.kv, 'cms:checked')?.problem?.kind === 'unsafe-code',
    'the daily check did not record the unsafe code',
  );
  for (const [name, text] of [
    ['View.tsx', `export const a = <div ${'class' + 'Name'}="flex gap-4 md:px-2" />;\n`],
    ['util.ts', "export const a = 'flex items-center gap-4';\n"],
    ['merge.ts', "import { twMerge } from 'tailwind-merge';\n"],
    ['style.css', '.x { color: theme(--color-red); }\n'],
  ]) {
    const tw = world({ range: '0.19.5', latest: CROSSING, content: { ...before, [`${apps}/mine/${name}`]: text } });
    await tw.kv.put('cms:checked', JSON.stringify({ at: new Date(T0).toISOString(), latest: CROSSING }));
    const r = await handleCms(post(CROSSING), tw.env, undefined, tw.deps);
    const b = await r.json();
    expect(
      r.status === 422 && b.error === 'unsafe-code' && b.detail.some((l) => l.includes(`${name}:1`)),
      `the Worker let ${name} pass (${r.status} ${JSON.stringify(b)})`,
    );
    expect(tw.commits.length === 0, `an update with ${name} committed`);
  }
}

{
  const red = world();
  await checkForUpdate(red.env, red.deps, T0);
  red.checks.c1 = 'failure';
  await watchUpdate(red.env, red.deps, T0 + MINUTE);
  const failedUpdate = stored(red.kv, 'cms:update');
  expect(
    failedUpdate?.state === 'failed' && failedUpdate.reason === 'build-failed' && failedUpdate.retryAt === T0 + MINUTE + 24 * 60 * MINUTE,
    `a red branch gave ${JSON.stringify(failedUpdate)}`,
  );
  expect(
    red.deleted.join() === 'cms-update-0-1-1' && red.forwarded.length === 0,
    "a red branch was not deleted, or reached the site's branch",
  );
  expect(
    red.commits.length === 1 && JSON.parse(red.files['package.json']).dependencies[PACKAGE] === '0.1.0' && red.notices.length === 0,
    "a red branch changed the site's branch, or gave a notice",
  );
  expect(stored(red.kv, 'cms:retry:0.1.1')?.reason === 'build-failed', 'a red branch kept no record of the version');

  const mute = world();
  await checkForUpdate(mute.env, mute.deps, T0);
  await watchUpdate(mute.env, mute.deps, T0 + 19 * MINUTE);
  expect(stored(mute.kv, 'cms:update')?.state === 'trying', 'a branch was given up on after 19 minutes');
  await watchUpdate(mute.env, mute.deps, T0 + 21 * MINUTE);
  expect(
    stored(mute.kv, 'cms:update')?.state === 'failed' && mute.deleted.length === 1 && mute.forwarded.length === 0,
    'a branch with no answer after 21 minutes was not given up on',
  );

  const moved = world();
  await checkForUpdate(moved.env, moved.deps, T0);
  moved.moves++;
  await settle(moved, T0 + MINUTE);
  expect(
    stored(moved.kv, 'cms:update')?.state === 'trying' &&
      stored(moved.kv, 'cms:update')?.restarted === true &&
      stored(moved.kv, 'cms:update')?.base === 'head1' &&
      moved.forwarded.length === 0 &&
      moved.commits.every((c) => c.onBranch),
    `a site that moved was not tried again from its new head: ${JSON.stringify(stored(moved.kv, 'cms:update'))}`,
  );
  await settle(moved, T0 + 2 * MINUTE);
  expect(
    moved.forwarded.length === 1 &&
      moved.commits.length === 2 &&
      moved.commits.every((c) => c.onBranch) &&
      JSON.parse(moved.files['package.json']).dependencies[PACKAGE] === '0.1.1' &&
      stored(moved.kv, 'cms:update')?.state === 'waiting',
    "the second preview was not moved onto the site's branch",
  );
  const movedTwice = world();
  await checkForUpdate(movedTwice.env, movedTwice.deps, T0);
  movedTwice.moves++;
  await settle(movedTwice, T0 + MINUTE);
  movedTwice.moves++;
  await settle(movedTwice, T0 + 2 * MINUTE);
  expect(
    !stored(movedTwice.kv, 'cms:update') && movedTwice.forwarded.length === 0 && Object.keys(movedTwice.branches).length === 0,
    'a site that moved twice was not left for the next check',
  );

  const locked = world();
  await checkForUpdate(locked.env, locked.deps, T0);
  locked.protected = true;
  await settle(locked, T0 + MINUTE);
  expect(
    stored(locked.kv, 'cms:update')?.state === 'failed' &&
      stored(locked.kv, 'cms:update')?.reason === 'cannot-merge' &&
      locked.commits.every((c) => c.onBranch) &&
      locked.head() === 'head0' &&
      Object.keys(locked.branches).length === 1 &&
      JSON.parse(locked.files['package.json']).dependencies[PACKAGE] === '0.1.0',
    `a refused move gave ${JSON.stringify(stored(locked.kv, 'cms:update'))}`,
  );

  const blind = world();
  blind.noPreview = true;
  await checkForUpdate(blind.env, blind.deps, T0);
  expect(
    blind.commits.length === 0 && stored(blind.kv, 'cms:checked')?.problem?.kind === 'no-preview' && !stored(blind.kv, 'cms:update'),
    'an update without a preview address was tried',
  );
  expect(
    (await previewAddress({ PREVIEW_URL: 'https://{branch}.example' }, 'cms-update-0-19-8')) === 'https://cms-update-0-19-8.example',
    'the preview address of PREVIEW_URL was wrong',
  );
  expect((await previewAddress({}, 'cms-update-0-19-8')) === null, 'an address was made without a host or PREVIEW_URL');
  const hostKv = kvStore();
  const hostEnv = { PUSH: hostKv };
  await rememberHost({ url: 'https://site.example/editor/' }, hostEnv);
  await rememberHost({ url: 'https://mysite.team.workers.dev/editor/' }, hostEnv);
  expect(hostKv.map.get('cms:host') === 'mysite.team.workers.dev', 'the Worker did not keep its own workers.dev host, or kept another');
  const writes = hostKv.writes;
  await rememberHost({ url: 'https://mysite.team.workers.dev/api/cms' }, hostEnv);
  expect(hostKv.writes === writes, 'the same host was written again');
  expect(
    (await previewAddress(hostEnv, 'cms-update-0-19-8')) === 'https://cms-update-0-19-8-mysite.team.workers.dev',
    'the preview address was not made from the host',
  );
  expect(
    (await previewAddress({ ...hostEnv, PREVIEW_URL: 'https://{branch}.example' }, 'cms-update-0-19-8')) ===
      'https://cms-update-0-19-8.example',
    'PREVIEW_URL did not win over the host',
  );

  const bad = world();
  await updated(bad);
  expect(stored(bad.kv, 'cms:own')?.version === '0.1.1', 'a version the Worker committed was not kept as its own');
  await watchUpdate(bad.env, bad.deps, T0 + 5 * MINUTE);
  await bad.kv.put('cms:update', JSON.stringify({ ...stored(bad.kv, 'cms:update'), state: 'done' }));
  bad.checks[bad.head()] = 'failure';
  await dailyCheck(bad.env, bad.deps, T0 + 6 * MINUTE, 'Europe/Copenhagen');
  expect(
    JSON.parse(bad.files['package.json']).dependencies[PACKAGE] === RUNNING && stored(bad.kv, 'cms:update')?.repaired === true,
    'the repair did not write the running version back',
  );

  const person = world();
  await updated(person);
  await person.kv.put('cms:update', JSON.stringify({ ...stored(person.kv, 'cms:update'), state: 'done' }));
  person.files['package.json'] = JSON.stringify({ dependencies: { [PACKAGE]: '0.5.0' } });
  person.checks[person.head()] = 'failure';
  const commits = person.commits.length;
  await dailyCheck(person.env, person.deps, T0 + 6 * MINUTE, 'Europe/Copenhagen');
  expect(person.commits.length === commits, 'a version a person set was undone');
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}

if (!process.env.MORPHEME_CHECK_RUNNING) {
  const prerelease = `${RUNNING.split('-')[0]}-next-20000101000000`;
  const again = spawnSync(process.execPath, [process.argv[1]], {
    stdio: 'inherit',
    env: { ...process.env, MORPHEME_CHECK_RUNNING: prerelease },
  });
  if (again.status !== 0) {
    console.error(`- the check fails when the Worker runs ${prerelease}`);
    process.exit(1);
  }
}
console.log('Workerens opdatering af CMS’et er i orden.');
