import { describe, it, after, before } from 'node:test';
import { strict as assert } from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { OLDER_APP } from './appManifest.mjs';
import {
  appBuilds,
  appIdProblems,
  appIds,
  leftOutApps,
  oldPageColorsModule,
  appWorkersFile,
  appWorkersProblems,
  writeAppWorkers,
} from './apps.mjs';

describe('lib/apps.mjs', () => {
  let root;

  before(() => {
    root = mkdtempSync(join(tmpdir(), 'apps-'));
    mkdirSync(join(root, 'src/apps/booking'), { recursive: true });
    writeFileSync(join(root, 'src/apps/booking/worker.js'), 'export default {};\n');
    mkdirSync(join(root, 'worker'), { recursive: true });
  });

  after(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('appWorkersProblems accepts worker/apps.js with CRLF line endings', () => {
    const file = join(root, 'worker/apps.js');
    writeFileSync(file, appWorkersFile(root).replace(/\n/g, '\r\n'));
    assert.deepEqual(appWorkersProblems(root), []);
  });

  it('appWorkersProblems refuses a site with app server code that leaves secrets in process.env', () => {
    writeAppWorkers(root);
    const config = join(root, 'wrangler.jsonc');
    writeFileSync(config, '{ "compatibility_flags": ["nodejs_compat"] }\n');
    assert.match(
      appWorkersProblems(root).join(),
      /^wrangler\.jsonc: add nodejs_compat_do_not_populate_process_env and disallow_eval_during_startup /,
    );
    writeFileSync(config, '{ "compatibility_flags": ["nodejs_compat_do_not_populate_process_env", "disallow_eval_during_startup"] }\n');
    assert.deepEqual(appWorkersProblems(root), []);
    rmSync(config);
  });

  it('writeAppWorkers leaves worker/apps.js with CRLF line endings as it is', () => {
    const file = join(root, 'worker/apps.js');
    const crlfText = appWorkersFile(root).replace(/\n/g, '\r\n');
    writeFileSync(file, crlfText);
    assert.equal(writeAppWorkers(root), false);
    assert.equal(readFileSync(file, 'utf8'), crlfText);
  });

  it('appWorkersFile gives the Worker the mcp of each connector', () => {
    const mcp = { server: 'https://mcp.example.com/mcp', auth: 'token', tools: ['lists'] };
    mkdirSync(join(root, 'src/apps/news'), { recursive: true });
    writeFileSync(join(root, 'src/apps/news/app.json'), JSON.stringify({ mcp }));
    const text = appWorkersFile(root);
    assert.ok(text.includes(`export const appMcp = ${JSON.stringify({ news: mcp })};`));
    rmSync(join(root, 'src/apps/news'), { recursive: true });
  });

  it('appWorkersFile gives the Worker the hosts of an app without problems, and none of a broken one', () => {
    const app = { name: 'News', publisher: 'P', license: 'MIT', icon: 'mail', description: 'News.', version: '1.0.0', morpheme: '^1.0.0' };
    const made = { news: { ...app, hosts: ['api.example.com'] }, broken: { ...app, hosts: ['api.example.com', 'https://b.example/x'] } };
    for (const [id, manifest] of Object.entries(made)) {
      mkdirSync(join(root, 'src/apps', id), { recursive: true });
      writeFileSync(join(root, 'src/apps', id, 'app.json'), JSON.stringify(manifest));
    }
    assert.ok(appWorkersFile(root).includes('export const appHosts = {"news":["api.example.com"]};'));
    for (const id of Object.keys(made)) rmSync(join(root, 'src/apps', id), { recursive: true });
  });

  it('appWorkersFile gives the Worker the permissions, the scheduled tasks and the permanent ID of an app', () => {
    const app = { name: 'News', publisher: 'P', license: 'MIT', icon: 'mail', description: 'News.', version: '1.0.0', morpheme: '^1.0.0' };
    const permissions = [{ contract: 'storage', type: 'Event', operations: ['list'] }];
    const tasks = [{ name: 'sync', repeatFrequency: 'PT1H' }];
    mkdirSync(join(root, 'src/apps/news'), { recursive: true });
    writeFileSync(join(root, 'src/apps/news/app.json'), JSON.stringify({ ...app, identifier: 'app_7c1e4a9b2d5f8036', permissions, tasks }));
    writeFileSync(join(root, 'src/apps/news/worker.js'), 'export default {};');
    assert.ok(appWorkersFile(root).includes('export const appIdentifiers = {"news":"app_7c1e4a9b2d5f8036"};'));
    assert.ok(appWorkersFile(root).includes(`export const appPermissions = {"news":${JSON.stringify(permissions)}};`));
    assert.ok(appWorkersFile(root).includes(`export const appSchedules = {"news":${JSON.stringify(tasks)}};`));
    rmSync(join(root, 'src/apps/news'), { recursive: true });
  });

  it('appWorkersFile gives the Worker the names of the secret settings, never a value', () => {
    const app = { name: 'News', publisher: 'P', license: 'MIT', icon: 'mail', description: 'News.', version: '1.0.0', morpheme: '^1.0.0' };
    const fields = [
      { name: 'apiKey', label: 'Key', type: 'string', secret: true },
      { name: 'list', label: 'List', type: 'string' },
    ];
    mkdirSync(join(root, 'src/apps/news'), { recursive: true });
    writeFileSync(join(root, 'src/apps/news/app.json'), JSON.stringify({ ...app, settings: { fields, values: {} } }));
    assert.ok(appWorkersFile(root).includes('export const appSecrets = {"news":["apiKey"]};'));
    rmSync(join(root, 'src/apps/news'), { recursive: true });
  });

  it('appWorkersProblems finds worker/apps.js out of date', () => {
    const file = join(root, 'worker/apps.js');
    writeFileSync(file, '// old\n');
    assert.equal(appWorkersProblems(root).length, 1);
  });

  it('writeAppWorkers rewrites worker/apps.js out of date', () => {
    const file = join(root, 'worker/apps.js');
    writeFileSync(file, '// old\r\n');
    assert.equal(writeAppWorkers(root), true);
    assert.equal(readFileSync(file, 'utf8'), appWorkersFile(root));
  });

  it('appIds lists permanent ids and own names, and stops on a folder that is not a store id', () => {
    mkdirSync(join(root, 'src/apps/app_a030dfba69793996'), { recursive: true });
    assert.deepEqual(appIds(root), ['app_a030dfba69793996', 'booking']);
    mkdirSync(join(root, 'src/apps/app_xyz'), { recursive: true });
    assert.throws(() => appIds(root), /src\/apps\/app_xyz/);
    rmSync(join(root, 'src/apps/app_xyz'), { recursive: true });
    rmSync(join(root, 'src/apps/app_a030dfba69793996'), { recursive: true });
  });

  it('appBuilds runs build.mjs of an old app and the after-build step of a contract 4 app, and writes the problems once', async () => {
    const site = mkdtempSync(join(tmpdir(), 'builds-'));
    const dist = mkdtempSync(join(tmpdir(), 'builds-dist-'));
    try {
      const app = (id, files) => {
        mkdirSync(join(site, 'src/apps', id), { recursive: true });
        for (const [name, text] of Object.entries(files)) writeFileSync(join(site, 'src/apps', id, name), text);
      };
      mkdirSync(join(site, 'src/data'), { recursive: true });
      writeFileSync(join(site, 'src/data/apps.json'), JSON.stringify({ installed: ['old', 'fine', 'broken'] }));
      app('old', {
        'build.mjs':
          "import { writeFileSync } from 'node:fs'; import { join } from 'node:path'; export default ({ out }) => writeFileSync(join(out, 'old.txt'), 'x');",
      });
      const manifest = JSON.stringify({
        name: 'A',
        publisher: 'M',
        license: 'MIT',
        icon: 'Gear',
        description: 'h',
        version: '1.0.0',
        morpheme: '^1.0.0',
        afterBuild: true,
      });
      app('fine', { 'app.json': manifest, 'after-build.ts': "export default () => ({ files: { 'a.json': 1 } });" });
      app('broken', { 'app.json': manifest, 'after-build.ts': "export default () => { throw new Error('no'); };" });
      await appBuilds(site).hooks['astro:build:done']({ dir: pathToFileURL(`${dist}/`), logger: { fork: () => ({}) } });
      assert.equal(readFileSync(join(dist, '_apps/old/old.txt'), 'utf8'), 'x');
      assert.equal(readFileSync(join(dist, '_apps/fine/a.json'), 'utf8'), '1');
      const problems = JSON.parse(readFileSync(join(dist, '_apps/_problems.json'), 'utf8'));
      assert.deepEqual(
        problems.map((p) => [p.app, p.place, p.error]),
        [['broken', 'after-build', 'throw']],
      );
    } finally {
      rmSync(site, { recursive: true, force: true });
      rmSync(dist, { recursive: true, force: true });
    }
  });

  it('leftOutApps refuses every way server code reaches keys, the outside or other files', () => {
    const site = mkdtempSync(join(tmpdir(), 'server-code-'));
    const write = (file, text) => {
      mkdirSync(join(site, file, '..'), { recursive: true });
      writeFileSync(join(site, file), text);
    };
    const refused = (lines) => {
      write('src/apps/bad/worker.js', `${lines}\nexport default {};\n`);
      return (leftOutApps(site).bad ?? []).length > 0;
    };
    try {
      for (const line of [
        "import { env } from 'cloudflare:workers';",
        "import fs from 'node:fs';",
        "import x from 'some-sdk';",
        "import x from '@morphemecms/cms/worker/github.js';",
        "export * from '../good/helpers.js';",
        "import x from './missing';",
        "const x = await import('cloudflare:sockets');",
        "const name = 'x'; const x = await import(name);",
        "const x = require('fs');",
        "const x = fetch('https://x.example');",
        "new WebSocket('wss://x.example');",
        'const x = process.env;',
        "const x = globalThis['fe' + 'tch'];",
        'const x = self;',
        "const x = import.meta.glob('../../../**');",
        "const x = eval('1');",
        "const x = (() => {}).constructor('return process')();",
        'const x = function () { return this; };',
        'JSON.parse = () => 1;',
        'Object.defineProperty(crypto.subtle, "decrypt", {});',
        'const x = Headers.prototype;',
        '{ const fetch = 1; } fetch;',
        'function f(a = process) { var process; return a; }',
        'switch (process.env.KEY) { default: const process = 1; }',
        '(JSON).parse = () => 1;',
        'Object.assign((JSON), { parse: 1 });',
        "const x = (() => {})[('constructor')];",
        "const { '__proto__': p } = []; p.map = 1;",
        "const { 'constructor': f } = () => {};",
        "JSON.__defineGetter__('parse', () => 1);",
        'Headers = class {};',
        '[JSON] = [1];',
        'for (URL of []);',
        "Object.getOwnPropertyDescriptor(Headers, 'prototype');",
      ])
        assert.ok(refused(line), line);

      write('src/apps/good/helpers.js', 'export const twice = (n) => n * 2;\n');
      write(
        'src/apps/good/worker.js',
        `import { gateway } from '@morphemecms/cms/gateway';
import self from '@app/self';
import { twice } from './helpers.js';
class Count { n = 0; up() { this.n += 1; return this; } }
export default {
  async fetch(request, context) {
    switch (request.method) { default: const method = 1; }
    let last;
    for (last of [1]) [last] = [last + 1];
    const { searchParams } = new URL(request.url);
    const answer = await gateway.api.fetch({ host: 'x.example', path: '/', query: { q: searchParams.get('q') } });
    await gateway.storage.list({ type: 'Event', filter: { rules: [] }, sort: { field: 'startDate' }, limit: 3 });
    await gateway.storage.get({ id: 'e1' });
    await gateway.storage.save([{ document: { '@type': 'Event', '@id': 'e1' }, openedAt: null }]);
    const fetch = () => ({ ...answer, [self.id]: twice(new Count().up().n) });
    await context.waitUntil(Promise.resolve(Object.assign({}, fetch())));
    return Response.json([1].map(Number).filter(Boolean));
  },
};
`,
      );
      assert.equal(leftOutApps(site).good, undefined);
    } finally {
      rmSync(site, { recursive: true, force: true });
    }
  });

  it('a build leaves a bad or older app out of worker/apps.js, also for a bad file it imports', () => {
    const site = mkdtempSync(join(tmpdir(), 'left-out-'));
    const app = (id, files) => {
      mkdirSync(join(site, 'src/apps', id), { recursive: true });
      for (const [name, text] of Object.entries(files)) writeFileSync(join(site, 'src/apps', id, name), text);
    };
    try {
      app('helper', {
        'worker.js': "import './keys.ts';\nexport default {};\n",
        'keys.ts': 'declare const process: any;\n\nexport const key = process.env.KEY;\n',
      });
      app('older', { 'app.json': '{ "api": 8 }', 'worker.js': 'export default {};\n' });
      app('fine', { 'app.json': '{}', 'worker.js': 'export default {};\n', 'texts.ts': 'export const texts = {};\n' });
      const leftOut = leftOutApps(site);
      assert.deepEqual(leftOut, {
        helper: [{ file: 'keys.ts', line: 3, message: 'Server code can\u2019t use process.' }],
        older: [{ file: 'app.json', message: OLDER_APP }],
      });
      mkdirSync(join(site, 'worker'));
      writeAppWorkers(site, Object.keys(leftOut));
      const written = readFileSync(join(site, 'worker/apps.js'), 'utf8');
      assert.match(written, /apps\/fine\/worker\.js/);
      assert.doesNotMatch(written, /apps\/(helper|older)\//);
    } finally {
      rmSync(site, { recursive: true, force: true });
    }
  });

  it('oldPageColorsModule has a loader for a hook without an app.json, and none for a contract 4 app', () => {
    const site = mkdtempSync(join(tmpdir(), 'old-colors-'));
    try {
      for (const [id, files] of Object.entries({
        old: ['hooks/page-colors.ts'],
        new4: ['hooks/page-colors.ts', 'app.json'],
        none: ['index.ts'],
        "odd'name": ['hooks/page-colors.ts'],
      })) {
        for (const file of files) {
          mkdirSync(join(site, 'src/apps', id, file, '..'), { recursive: true });
          writeFileSync(join(site, 'src/apps', id, file), '');
        }
      }
      assert.equal(oldPageColorsModule(site), 'export default { "old": () => import("/src/apps/old/hooks/page-colors.ts") };');
      assert.equal(oldPageColorsModule(join(site, 'nowhere')), 'export default {  };');
    } finally {
      rmSync(site, { recursive: true, force: true });
    }
  });

  it('appIdProblems refuses an app without an ID and two apps with the same one, and prints a new ID to use', () => {
    const site = mkdtempSync(join(tmpdir(), 'app-ids-'));
    const app = (folder, manifest) => {
      mkdirSync(join(site, 'src/apps', folder), { recursive: true });
      writeFileSync(join(site, 'src/apps', folder, 'app.json'), JSON.stringify(manifest));
    };
    const id = 'app_7c1e4a9b2d5f8036';
    try {
      app('app_a030dfba69793996', {});
      app('events', { identifier: id });
      assert.deepEqual(appIdProblems(site), { missing: {}, shared: [] });

      app('menu', {});
      app('old', { identifier: 'app_1' });
      mkdirSync(join(site, 'src/data/apps'), { recursive: true });
      writeFileSync(join(site, 'src/data/apps/menu.json'), '{}');
      const { missing, shared } = appIdProblems(site);
      const { menu, old, ...more } = missing;
      assert.match(
        menu,
        /^src\/apps\/menu\/app\.json: .*"identifier": "(app_[0-9a-f]{16})", and rename src\/data\/apps\/menu\.json to \1\.json$/,
      );
      assert.match(old, /^src\/apps\/old\/app\.json: .*"identifier": "app_[0-9a-f]{16}"$/);
      assert.deepEqual([more, shared], [{}, []]);

      app('menu', { identifier: id });
      app('old', { identifier: 'app_a030dfba69793996' });
      const { missing: none, shared: same } = appIdProblems(site);
      assert.deepEqual([none, same.length], [{}, 2]);
      assert.match(same[0], /src\/apps\/menu.*src\/apps\/events\. Give the newer .*"identifier": "app_[0-9a-f]{16}"/);
      assert.match(same[1], /src\/apps\/old.*src\/apps\/app_a030dfba69793996\. Give this app .*"identifier": "app_[0-9a-f]{16}"/);
    } finally {
      rmSync(site, { recursive: true, force: true });
    }
  });
});
