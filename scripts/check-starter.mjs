import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDevServer, checkHtmlBuild, checkStarterPages } from './check-starter-pages.mjs';
import { ownRepoEnv } from './git-env.mjs';

const pkgDir = fileURLToPath(new URL('../', import.meta.url));
const npm = process.env.npm_execpath ? [process.execPath, process.env.npm_execpath] : ['npm'];
const run = (cwd, cmd, args, env = {}) =>
  execFileSync(cmd, args, {
    cwd,
    stdio: 'inherit',
    env: { ...(cwd === pkgDir ? process.env : ownRepoEnv()), ...env, npm_config_audit: 'false', npm_config_fund: 'false' },
  });
const npmRun = (cwd, ...args) => run(cwd, npm[0], [...npm.slice(1), ...args]);

run(pkgDir, process.execPath, ['scripts/starter.mjs', '--check']);

const dir = mkdtempSync(join(tmpdir(), 'morpheme-starter-'));
npmRun(pkgDir, 'pack', '--pack-destination', dir);
const tarball = readdirSync(dir).find((f) => f.endsWith('.tgz'));
const previous = join(dir, 'previous');
mkdirSync(previous);
cpSync(join(pkgDir, 'scripts', 'fixtures', 'starter-0.14.2.package.json'), join(previous, 'package.json'));
npmRun(previous, 'install', '--package-lock-only', '--ignore-scripts', join(dir, tarball));
const site = join(dir, 'site');
cpSync(join(pkgDir, 'starter'), site, { recursive: true });
const file = join(site, 'package.json');
const manifest = JSON.parse(readFileSync(file, 'utf8'));
manifest.dependencies['@morphemecms/cms'] = `file:../${tarball}`;
writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);

const settings = join(site, 'src', 'site', 'config.ts');
writeFileSync(
  settings,
  readFileSync(settings, 'utf8').replace("owner: 'me'", "owner: 'owner'").replace("pages: 'html'", "pages: 'cached'"),
);

run(site, 'git', ['init', '-q']);
npmRun(site, 'install');

const app = join(site, 'src', 'apps', 'app_a030dfba69793996');
mkdirSync(app, { recursive: true });
writeFileSync(
  join(app, 'app.json'),
  '{"name":"Fixture","publisher":"Example","license":"MIT","icon":"event","description":"An app for this check.","version":"1.0.0","morpheme":">=0.20.0"}',
);
writeFileSync(join(app, 'LICENSE'), 'MIT License\n\nCopyright (c) Example\n');
writeFileSync(join(app, 'worker.js'), "export default { async fetch() { return new Response('ok') } }\n");
writeFileSync(join(site, 'src', 'data', 'apps.json'), `${JSON.stringify({ installed: ['app_a030dfba69793996'] })}\n`);
npmRun(site, 'exec', '--', 'morpheme', 'app-workers');

run(site, 'git', ['add', '-A']);
run(site, 'git', ['-c', 'user.name=starter', '-c', 'user.email=starter@example.com', 'commit', '-q', '-m', 'Starter']);
npmRun(site, 'run', 'check');
npmRun(site, 'run', 'build');
execFileSync(join(site, 'node_modules', '.bin', 'wrangler'), ['deploy', '--dry-run', '--config', 'dist-server/wrangler.json'], {
  cwd: site,
  stdio: 'inherit',
});
const browser = process.argv.includes('--screens') || process.argv.includes('--smoke');
await Promise.all([checkStarterPages(site, dir), checkDevServer(site, browser)]);
await checkHtmlBuild(site, dir);
run(site, 'git', ['checkout', '-q', '.']);
run(site, 'git', ['clean', '-dfq']);
const playwright = createRequire(join(pkgDir, 'package.json'))('playwright/package.json').version;
npmRun(site, 'install', '--no-save', `playwright@${playwright}`, ...(browser ? [] : ['--ignore-scripts']));
const probe = spawnSync(process.execPath, ['node_modules/@morphemecms/cms/bin/morpheme.mjs', 'check:screens', join(dir, 'no-such-dist')], {
  cwd: site,
  encoding: 'utf8',
});
if (!`${probe.stdout}${probe.stderr}`.includes('There is no built site')) {
  console.error(probe.stdout, probe.stderr);
  throw new Error('check:screens does not start from the installed package (see above).');
}
const shard = process.argv.indexOf('--shard') >= 0 ? ['--', '--shard', process.argv[process.argv.indexOf('--shard') + 1]] : [];
if (process.argv.includes('--screens')) npmRun(site, 'run', 'check:screens', ...shard);
if (process.argv.includes('--smoke') && !process.argv.includes('--screens')) {
  npmRun(site, 'run', 'check:screens', '--', '--areas', 'none');
  run(site, process.execPath, ['node_modules/@morphemecms/cms/scripts/check-save-twice.mjs']);
}
console.log(`The starter works as a site with the package from npm pack (${site}).`);
