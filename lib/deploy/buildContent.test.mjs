import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { contentForBuild } from './buildContent.mjs';

const CLOUDFLARE = { provider: 'cloudflare' };

/** A site whose wrangler writes down which database it is asked for, and answers what ANSWER holds. Asked about the live Worker, it
 * answers what LIVE holds: its bindings, or why there are none. */
const siteWith = (t, bindings) => {
  const site = mkdtempSync(join(tmpdir(), 'morpheme-build-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const wrangler = join(site, 'node_modules', 'wrangler');
  mkdirSync(wrangler, { recursive: true });
  writeFileSync(join(site, 'package.json'), '{}');
  writeFileSync(join(site, 'wrangler.json'), JSON.stringify({ d1_databases: bindings }));
  writeFileSync(join(wrangler, 'package.json'), JSON.stringify({ main: 'index.cjs', bin: { wrangler: 'bin.cjs' } }));
  writeFileSync(
    join(wrangler, 'index.cjs'),
    "exports.experimental_readRawConfig = ({ config }) => ({ rawConfig: JSON.parse(require('node:fs').readFileSync(config, 'utf8')) });",
  );
  writeFileSync(
    join(wrangler, 'bin.cjs'),
    `const [, , command, , subject] = process.argv;
    const { ANSWER, LIVE = 'This Worker does not exist on your account. [code: 10007]' } = process.env;
    const live = LIVE.startsWith('[');
    if (command === 'd1') { require('node:fs').writeFileSync('asked', subject); process.stdout.write(ANSWER); }
    else if (!live) { process.stderr.write(LIVE); process.exitCode = 1; }
    else if (command === 'deployments') process.stdout.write(JSON.stringify({ versions: [{ version_id: 'v1' }] }));
    else if (subject === 'v1') process.stdout.write(JSON.stringify({ resources: { bindings: JSON.parse(LIVE) } }));`,
  );
  return { site, asked: () => readFileSync(join(site, 'asked'), 'utf8') };
};
const answer = (text) => JSON.stringify({ error: { text } });
const FOUND = JSON.stringify([
  { results: [] },
  { results: [{ id: 'c1' }] },
  { results: [] },
  { results: [] },
  { results: [] },
  { results: [] },
]);

test('a build that is deployed reads the database of the CONTENT binding, and any other build the one on this computer', async (t) => {
  const named = siteWith(t, [{ binding: 'CONTENT', database_id: 'd1' }]);
  const live = { ...process.env, ANSWER: FOUND, WORKERS_CI: '1', WRANGLER_CI_OVERRIDE_NAME: 'other' };
  assert.deepEqual(await contentForBuild(CLOUDFLARE, named.site, { ANSWER: FOUND }), { live: false, setUp: false, change: undefined });
  assert.throws(named.asked, /ENOENT/);
  assert.deepEqual(await contentForBuild(CLOUDFLARE, named.site, live), { live: true, setUp: true, change: 'c1' });
  assert.equal(named.asked(), 'CONTENT');

  const unnamed = siteWith(t, [{ binding: 'CONTENT' }]);
  await contentForBuild(CLOUDFLARE, unnamed.site, live);
  assert.equal(unnamed.asked(), 'other-content');
  await contentForBuild(CLOUDFLARE, unnamed.site, { ANSWER: FOUND, MORPHEME_LIVE_CONTENT: '1' });
  assert.equal(unnamed.asked(), 'CONTENT');
});

test('a live database that is not made yet is empty, and one that cannot be read or found stops the build', async (t) => {
  const { site } = siteWith(t, [{ binding: 'CONTENT' }]);
  const build = (text) => contentForBuild(CLOUDFLARE, site, { MORPHEME_LIVE_CONTENT: '1', ANSWER: answer(text) });
  for (const text of [
    "Couldn't find an auto-provisioned D1 DB named 'a-content'",
    "Couldn't find a D1 DB with name or binding 'a-content'",
  ])
    assert.deepEqual(await build(text), { live: true, setUp: false, change: undefined });
  await assert.rejects(build('Authentication error [code: 10000]'), /could not be read.*Authentication error/);
  await assert.rejects(build("Couldn't find a D1 DB named 'given' (bound as 'CONTENT')"), /given/);
  await assert.rejects(contentForBuild(CLOUDFLARE, siteWith(t, []).site, { MORPHEME_LIVE_CONTENT: '1' }), /no CONTENT binding/);
});

test('a build that finds no database stops when the live site has one, and when it cannot tell', async (t) => {
  const { site } = siteWith(t, [{ binding: 'CONTENT' }]);
  const build = (LIVE) =>
    contentForBuild(CLOUDFLARE, site, {
      WORKERS_CI: '1',
      WRANGLER_CI_OVERRIDE_NAME: 'other',
      ANSWER: answer("Couldn't find a D1 DB with name or binding 'other-content'"),
      LIVE,
    });
  await assert.rejects(build('[{"type":"d1","name":"CONTENT"}]'), /database_id/);
  await assert.rejects(build('Authentication error [code: 10000]'), /Authentication error/);
  for (const none of ['[]', 'This Worker does not exist on your account. [code: 10007]', 'The Worker other has no deployments.'])
    assert.equal((await build(none)).setUp, false);
});
