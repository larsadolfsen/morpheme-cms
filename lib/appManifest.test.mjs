import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cookieListPlan, cookiesInFiles } from './appCookies.mjs';
import { withSaved } from './buildInstall.mjs';
import { READ_SCOPES, cookiesFor, manifestProblems, readManifest } from './appManifest.mjs';

const base = {
  name: 'Colors',
  publisher: 'Morpheme',
  license: 'MIT',
  icon: 'Palette',
  description: 'Colors.',
  version: '1.0.0',
  morpheme: '^1.0.0',
};
const cookie = { name: '_ga', provider: 'Google', purpose: 'Counts visits.', duration: '2 years', category: 'statistics' };

test('a valid minimal manifest has no problems', () => {
  assert.deepEqual(manifestProblems(base, ['app.json']), []);
});

test('a missing key gives one problem naming it', () => {
  const { name, ...rest } = base;
  const problems = manifestProblems(rest, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /name/);
});

test('an unknown key gives one problem naming it', () => {
  const problems = manifestProblems({ ...base, foo: 1 }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /foo/);
});

test('an app written with the old names api, label and hint gives one problem naming the new ones', () => {
  const { name, description, morpheme, ...rest } = base;
  const problems = manifestProblems({ ...rest, api: 9, label: name, hint: description }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /"api".*"name", "description" and "morpheme"/);
});

test('"morpheme" is a semver range', () => {
  for (const morpheme of [
    '^1.0.0',
    '~1.2',
    '>=0.20.0 <2.0.0',
    '1.x || 2.x',
    '1.0.0 - 2.0.0',
    '*',
    '>=0.20.0-next.1',
    '>= 1.0.0 < 2.0.0',
    '^v1.0.0',
    '1.0.0+build.5',
  ])
    assert.deepEqual(manifestProblems({ ...base, morpheme }, ['app.json']), [], morpheme);
  for (const morpheme of ['', 'latest', '1.0.0.0', '^', '>1.0.0 latest', 9])
    assert.match(manifestProblems({ ...base, morpheme }, ['app.json']).join('\n'), /"morpheme" must be a semver range/, String(morpheme));
});

test('a manifest that is not an object gives one problem', () => {
  assert.equal(manifestProblems([], []).length, 1);
  assert.equal(manifestProblems(null, []).length, 1);
});

test('a version that is not semver gives one problem naming it', () => {
  const problems = manifestProblems({ ...base, version: '1.0' }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /version/);
});

test('an app is described in the store with schema.org names', () => {
  const screenshot = [{ contentUrl: '1-settings.jpg', caption: 'Choose the calendar', shows: 'settings' }];
  const described = { ...base, applicationCategory: 'booking', keywords: ['calendar'], releaseNotes: { '1.0.0': 'First.' }, screenshot };
  assert.deepEqual(manifestProblems(described, ['app.json']), []);
  for (const key of ['category', 'screenshots'])
    assert.match(manifestProblems({ ...base, [key]: 'x' }, ['app.json']).join(), new RegExp(`"${key}"`));
  for (const part of ['contentUrl', 'caption', 'shows'])
    assert.match(
      manifestProblems({ ...base, screenshot: [{ ...screenshot[0], [part]: undefined }] }, ['app.json']).join(),
      /"screenshot"/,
      part,
    );
});

test('an unknown category gives one problem that names the known ones', () => {
  const problems = manifestProblems({ ...base, applicationCategory: 'content' }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /"applicationCategory" must be one of analytics, .*social/);
});

test('a screenshot whose file is not named after its place and what it shows gives one problem', () => {
  const shot = { caption: 'The events', shows: 'block:events' };
  assert.deepEqual(manifestProblems({ ...base, screenshot: [{ ...shot, contentUrl: '1-block-events.jpg' }] }, ['app.json']), []);
  const problems = manifestProblems({ ...base, screenshot: [{ ...shot, contentUrl: 'events.jpg' }] }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /"1-block-events\.jpg", not "events\.jpg"/);
});

test('release notes under something else than a version, and values that are not settings, give a problem each', () => {
  const screenshot = [{ contentUrl: '1-settings.jpg', caption: 'Settings', shows: 'settings', values: 'x' }];
  const problems = manifestProblems({ ...base, releaseNotes: { latest: 'First.' }, screenshot }, ['app.json']);
  assert.equal(problems.length, 2);
  assert.match(problems[0], /"releaseNotes"/);
  assert.match(problems[1], /"values" of screenshot 1/);
});

test('hooks that match the files have no problems', () => {
  assert.deepEqual(manifestProblems({ ...base, hooks: ['page-colors'] }, ['app.json', 'hooks/page-colors.ts']), []);
});

test('a hook without a file gives one problem', () => {
  assert.equal(manifestProblems({ ...base, hooks: ['page-colors'] }, ['app.json']).length, 1);
});

test('a hook file without a hook gives one problem', () => {
  assert.equal(manifestProblems(base, ['app.json', 'hooks/page-colors.ts']).length, 1);
});

test('an unknown hook gives one problem', () => {
  const problems = manifestProblems({ ...base, hooks: ['foo'] }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /hooks/);
});

test('afterBuild matches the file after-build.ts', () => {
  assert.deepEqual(manifestProblems({ ...base, afterBuild: true }, ['app.json', 'after-build.ts']), []);
  assert.deepEqual(manifestProblems(base, ['app.json']), []);
  assert.equal(manifestProblems({ ...base, afterBuild: true }, ['app.json']).length, 1);
  assert.equal(manifestProblems(base, ['app.json', 'after-build.ts']).length, 1);
  assert.equal(manifestProblems({ ...base, afterBuild: false }, ['app.json', 'after-build.ts']).length, 1);
});

test('afterBuild that is not a boolean gives one problem', () => {
  const problems = manifestProblems({ ...base, afterBuild: 'yes' }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /afterBuild/);
});

test('reads accepts the known scopes and rejects others', () => {
  assert.deepEqual(manifestProblems({ ...base, reads: [...READ_SCOPES] }, ['app.json']), []);
  const problems = manifestProblems({ ...base, reads: ['secrets'] }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /reads/);
});

test('settings must hold fields and values', () => {
  const settings = { fields: [{ name: 'id', label: 'Id', type: 'string' }], values: { id: '' } };
  assert.deepEqual(manifestProblems({ ...base, settings }, ['app.json']), []);
  const problems = manifestProblems({ ...base, settings: { fields: {}, values: {} } }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /settings/);
  assert.equal(manifestProblems({ ...base, settings: { fields: [], values: {}, extra: 1 } }, ['app.json']).length, 1);
});

test('a cookie when that names no settings field gives one problem', () => {
  const cookies = [{ ...cookie, when: { setting: 'id' } }];
  assert.equal(manifestProblems({ ...base, cookies }, ['app.json']).length, 1);
  const settings = { fields: [{ name: 'id', label: 'Id', type: 'string' }], values: {} };
  assert.deepEqual(manifestProblems({ ...base, cookies, settings }, ['app.json']), []);
});

test('two cookies with the same name give one problem', () => {
  const problems = manifestProblems({ ...base, cookies: [cookie, { ...cookie }] }, ['app.json']);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /_ga/);
});

test('a cookie may be in any cookie category, necessary included', () => {
  for (const category of ['necessary', 'preferences', 'statistics', 'marketing', 'targeting']) {
    assert.deepEqual(manifestProblems({ ...base, cookies: [{ ...cookie, category }] }, ['app.json']), []);
  }
});

test('a cookie with an unknown category or a missing text gives a problem', () => {
  assert.equal(manifestProblems({ ...base, cookies: [{ ...cookie, category: 'tracking' }] }, ['app.json']).length, 1);
  const { purpose, ...rest } = cookie;
  assert.equal(manifestProblems({ ...base, cookies: [rest] }, ['app.json']).length, 1);
});

test('csp lists https addresses per directive, and nothing else', () => {
  assert.deepEqual(manifestProblems({ ...base, csp: { script: ['https://a.example'] } }, ['app.json']), []);
  assert.equal(manifestProblems({ ...base, csp: { script: 'https://a.example' } }, ['app.json']).length, 1);
  for (const source of ["'unsafe-inline'", 'data:', 'https://a.example; script-src *'])
    assert.match(manifestProblems({ ...base, csp: { script: [source] } }, ['app.json']).join(), /is not an address/);
});

test('cookiesFor leaves out a cookie whose setting is empty', () => {
  const manifest = {
    ...base,
    cookies: [
      { ...cookie, when: { setting: 'id' } },
      { ...cookie, name: '_gid' },
    ],
  };
  for (const empty of ['', undefined, null, false, []]) {
    assert.deepEqual(
      cookiesFor(manifest, { id: empty }).map((c) => c.name),
      ['_gid'],
    );
  }
  assert.deepEqual(
    cookiesFor(manifest, {}).map((c) => c.name),
    ['_gid'],
  );
  assert.deepEqual(
    cookiesFor(manifest, { id: 'G-1' }).map((c) => c.name),
    ['_ga', '_gid'],
  );
  assert.deepEqual(cookiesFor(base, {}), []);
});

function tempApp(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'app-manifest-'));
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  }
  return dir;
}

test('readManifest returns null and no problems for a folder without app.json', () => {
  const dir = tempApp({ 'index.ts': '' });
  assert.deepEqual(readManifest(dir), { manifest: null, problems: [] });
});

test('readManifest gives one problem for invalid JSON', () => {
  const dir = tempApp({ 'app.json': '{ nope' });
  const result = readManifest(dir);
  assert.equal(result.manifest, null);
  assert.equal(result.problems.length, 1);
});

test('readManifest returns the manifest when it is valid, checking the files of the folder', () => {
  const dir = tempApp({ 'app.json': JSON.stringify({ ...base, hooks: ['page-colors'] }), 'hooks/page-colors.ts': '' });
  const result = readManifest(dir);
  assert.deepEqual(result.problems, []);
  assert.equal(result.manifest?.name, 'Colors');
});

test('readManifest returns no manifest when it has problems', () => {
  const dir = tempApp({ 'app.json': JSON.stringify(base), 'after-build.ts': '' });
  const result = readManifest(dir);
  assert.equal(result.manifest, null);
  assert.equal(result.problems.length, 1);
  assert.match(result.problems[0], /afterBuild/);
});

const mcp = { server: 'https://mcp.example.com/mcp', auth: 'oauth', tools: ['lists', 'subscribe'] };
const connector = { ...base, mcp };

test('an app declares mcp, hosts and csp without saying what it is, and a role is an unknown field', () => {
  const outside = { mcp, hosts: ['api.example.com'], csp: { connect: ['https://mcp.example.com'] } };
  assert.deepEqual(manifestProblems({ ...base, ...outside }, ['app.json']), []);
  assert.deepEqual(manifestProblems({ ...base, role: 'plugin' }, ['app.json']), ['The key "role" is not known.']);
});

const mcpProblems = (m, extra = {}) => manifestProblems({ ...connector, mcp: m, ...extra }, ['app.json']).join('\n');

test('mcp: each rule is a named problem', () => {
  assert.match(mcpProblems({ ...mcp, server: 'http://mcp.example.com/mcp' }), /"mcp" server must be an https address/);
  assert.match(mcpProblems({ ...mcp, server: 'https://mcp.example.com:8443/mcp' }), /"mcp" server must have no port/);
  assert.match(mcpProblems({ ...mcp, server: 'https://user:pw@mcp.example.com/mcp' }), /no user info/);
  assert.match(mcpProblems({ ...mcp, server: 'https://192.168.0.1/mcp' }), /not an IP address/);
  assert.match(mcpProblems({ ...mcp, server: 'https://[::1]/mcp' }), /not an IP address/);
  assert.match(mcpProblems({ ...mcp, server: 'nonsense' }), /"mcp" server must be an https address/);
  assert.match(mcpProblems({ ...mcp, tools: ['a', 'a'] }), /tool "a" more than once/);
  assert.match(mcpProblems({ ...mcp, tools: ['Bad Name'] }), /tool "Bad Name" must match/);
  assert.match(mcpProblems({ server: mcp.server, auth: 'oauth' }), /"mcp" must have a list "tools"/);
  assert.match(mcpProblems({ ...mcp, tools: [] }), /"mcp" must have a list "tools"/);
  assert.match(mcpProblems({ ...mcp, auth: 'cookie' }), /"mcp" auth must be/);
});

test('mcp: auth token needs a secret settings field named token', () => {
  const token = { ...mcp, auth: 'token' };
  assert.match(mcpProblems(token), /auth "token" needs a secret settings field named "token"/);
  const field = (secret) => ({ settings: { fields: [{ name: 'token', type: 'text', ...(secret ? { secret: true } : {}) }], values: {} } });
  assert.match(mcpProblems(token, field(false)), /needs a secret settings field/);
  assert.equal(mcpProblems(token, field(true)), '');
});

test('tasks: a name and a schedule of five minutes or longer, and a worker.js to run them', () => {
  const problems = (tasks, files = ['app.json', 'worker.js']) => manifestProblems({ ...base, tasks }, files).join('\n');
  const every = (repeatFrequency) => [{ name: 'sync', repeatFrequency }];
  for (const good of ['PT5M', 'PT1H', 'PT1H30M', 'P1D', 'P1DT12H', 'P2W']) assert.equal(problems(every(good)), '', good);
  for (const bad of ['PT4M', 'PT0H', 'P', 'PT', 'P1DT', 'PT30S', 'P1M', 'P1Y', 'hourly', 60, 'PT99999H'])
    assert.match(problems(every(bad)), /"tasks" must be/, String(bad));
  assert.match(problems([...every('PT1H'), ...every('PT5M')]), /more than one task named "sync"/);
  for (const name of [undefined, 'x'.repeat(201)]) assert.match(problems([{ name, repeatFrequency: 'PT1H' }]), /"tasks" must be/);
  assert.match(problems(every('PT1H'), ['app.json']), /worker\.js is missing/);
});

test('permissions accept only what the gateway gives: storage get, list and save, a type per entry, and media upload', () => {
  const entry = { contract: 'storage', type: 'Event', operations: ['get', 'list', 'save'] };
  assert.deepEqual(manifestProblems({ ...base, permissions: [entry, { contract: 'media', operations: ['upload'] }] }, ['app.json']), []);
  for (const refused of [
    { ...entry, operations: ['get', 'publish'] },
    { ...entry, operations: [] },
    { ...entry, events: ['publish'] },
    { ...entry, type: '' },
    { contract: 'media', operations: ['upload', 'delete'] },
    { contract: 'media', type: 'ImageObject', operations: ['upload'] },
    { contract: 'media' },
  ])
    assert.match(manifestProblems({ ...base, permissions: [refused] }, ['app.json']).join('\n'), /"permissions" must be/);
});

test('the files of an app from the Appstore give the cookies its app.json lists', () => {
  const cookie = {
    name: '_ga',
    provider: 'Example Analytics',
    purpose: 'Tells one visitor from another',
    duration: '2 years',
    category: 'statistics',
  };
  const file = (path, value) => ({ path, content: new TextEncoder().encode(JSON.stringify(value)) });
  assert.deepEqual(cookiesInFiles([file('app.json', { cookies: [cookie] })]), [cookie]);
  assert.deepEqual(cookiesInFiles([file('app.json', { name: 'Example' })]), []);
});

test('an app adds its cookies, keeps them, and gives a shared one to the other app that lists it', () => {
  const [ga, own] = [
    { name: '_ga', provider: 'Example Analytics' },
    { name: 'own', provider: 'Example' },
  ];
  const list = [{ entry: { ...ga, app: 'first' } }, { entry: { ...own, app: 'first' } }, { entry: { name: 'mine' } }];
  assert.deepEqual(cookieListPlan('first', [ga], [], []), { removed: [], moved: [], updated: [], added: [ga] });
  assert.deepEqual(cookieListPlan('first', [ga, own], list, []), { removed: [], moved: [], updated: [], added: [] });
  assert.deepEqual(cookieListPlan('first', [], list, [{ id: 'second', cookies: [ga] }]), {
    removed: [list[1]],
    moved: [{ item: list[0], app: 'second' }],
    updated: [],
    added: [],
  });
});

test('an app update changes the facts of its own cookies in the list, and of no others', () => {
  const ga = { name: '_ga', provider: 'Example Analytics', purpose: 'Counts visits', duration: '2 years', category: 'statistics' };
  const own = { entry: { ...ga, app: 'first' } };
  const others = [{ entry: { ...ga, app: 'second' } }, { entry: ga }];
  for (const change of [{ purpose: 'Counts visitors' }, { duration: '1 year' }, { category: 'marketing' }]) {
    const cookie = { ...ga, ...change };
    assert.deepEqual(cookieListPlan('first', [cookie], [own], []).updated, [{ item: own, cookie }]);
    assert.deepEqual(cookieListPlan('first', [cookie], others, []).updated, []);
  }
  assert.deepEqual(cookieListPlan('first', [ga], [own], []).updated, []);
});

test('a cookie that goes to another app gets what that app says when it is updated in the same run', () => {
  const ga = { name: '_ga', provider: 'Example Analytics', purpose: 'Counts visits', duration: '2 years', category: 'statistics' };
  const file = { path: 'ga.json', oid: 'before', entry: { ...ga, app: 'first' } };
  const [{ item, app }] = cookieListPlan('first', [], [file], [{ id: 'second', cookies: [ga] }]).moved;
  const after = withSaved([file], [{ ...item, oid: 'after', entry: { ...item.entry, app } }], []);
  const cookie = { ...ga, purpose: 'Counts visitors' };
  assert.deepEqual(cookieListPlan('second', [cookie], after, []).updated, [{ item: after[0], cookie }]);
  assert.equal(after[0].oid, 'after');
});
