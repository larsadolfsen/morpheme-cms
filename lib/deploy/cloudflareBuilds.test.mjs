import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatewayDeploy } from '../gateway/deploy.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from '../storage/connection.mjs';
import { openStorage } from '../storage/storage.mjs';
import { LAST_CHANGE } from './cloudflareBuilds.mjs';

const WRITER = { kind: 'account', id: 'a' };
const HOOK = 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/a1b2';
const MINUTE = 60_000;

const site = async ({ hook = HOOK } = {}) => {
  const connection = sqliteConnection(':memory:');
  const storage = openStorage(connection);
  await storage.setup();
  const asked = [];
  const host = { status: 200, during: undefined };
  let time = Date.parse('2027-01-01T10:00:00Z');
  const ask = async (url, { method }) => {
    asked.push(`${method} ${url}`);
    await host.during?.();
    if (host.status instanceof Error) throw host.status;
    return new Response(null, { status: host.status });
  };
  const deployed = (shown) =>
    gatewayDeploy({ provider: 'cloudflare', pages: 'html' }, { connection, storage, hook, shown, ask, now: () => time });
  return {
    asked,
    host,
    storage,
    deployed,
    later: (minutes) => void (time += minutes * MINUTE),
    copied: async () => (await connection.run(LAST_CHANGE))[0]?.id,
  };
};

test('a publish starts one build and is kept until the site shows it', async () => {
  const { asked, deployed, later, copied } = await site();
  const before = deployed();
  assert.deepEqual(await before.update(['about']), { ok: true, value: 'building' });
  assert.deepEqual(asked, [`POST ${HOOK}`]);
  const after = deployed(await copied());
  for (let minute = 0; minute < 40; minute++) {
    later(1);
    await after.retry();
  }
  assert.equal(asked.length, 1);
  assert.equal(await copied(), undefined);
});

test('a build that fails is started again, after a wait that grows to a day', async () => {
  const { asked, deployed, later } = await site();
  await deployed().update(['about']);
  const tries = [];
  for (let minute = 1; minute <= 4 * 24 * 60; minute++) {
    later(1);
    const before = asked.length;
    await deployed('an-older-build').retry();
    if (asked.length > before) tries.push(minute);
  }
  assert.deepEqual(tries.slice(0, 4), [30, 90, 210, 450]);
  assert.equal(tries.at(-1) - tries.at(-2), 24 * 60);
});

test('a build that cannot start is tried again each minute, and the publish stands', async () => {
  const { asked, host, storage, deployed, later } = await site();
  const deploy = deployed();
  const gateway = gatewayStorage(storage, {
    onLiveChange: async (ids) => {
      const answer = await deploy.update(ids);
      if (!answer.ok) throw new Error(answer.error.message);
    },
  });
  await gateway.save(WRITER, [
    { document: { '@type': 'WebPage', '@id': 'p1', url: '/a/', name: 'A', text: 'A', creativeWorkStatus: 'Draft' }, openedAt: null },
  ]);
  for (const status of [429, new Error(`fetch failed: ${HOOK}`)]) {
    host.status = status;
    const published = await gateway.publish(WRITER, 'p1');
    assert.ok(published.ok);
    assert.match(published.warnings[0], /build could not be started/);
    assert.ok(!published.warnings[0].includes('a1b2'), 'the address is a secret');
  }
  assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/a/' })).value.name, 'A');
  host.status = 200;
  later(1);
  await deploy.retry();
  assert.equal(asked.length, 3);
  later(1);
  await deploy.retry();
  assert.equal(asked.length, 3);
});

test('a publish while the build of another is started gets a build of its own', async () => {
  const { asked, host, deployed, later, copied } = await site();
  const deploy = deployed();
  let first;
  host.during = async () => {
    host.during = undefined;
    first = await copied();
    host.status = 503;
    later(0.01);
    await deploy.update(['second']);
    host.status = 200;
  };
  await deploy.update(['first']);
  assert.notEqual(await copied(), first);
  later(1);
  await deployed(first).retry();
  assert.equal(asked.length, 3);
});

test('a missing secret, or one that is not a deploy hook, is never called and says what to do', async () => {
  for (const hook of ['', 'https://api.cloudflare.com/client/v4/accounts', `https://evil.example/?${HOOK}`]) {
    const { asked, deployed } = await site({ hook });
    const answer = await deployed().update(['about']);
    assert.match(answer.error.message, /DEPLOY_HOOK_URL/);
    assert.deepEqual(asked, []);
  }
});
