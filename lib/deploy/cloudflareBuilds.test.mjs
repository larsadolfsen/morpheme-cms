import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gatewayDeploy } from '../gateway/deploy.mjs';
import { gatewayStorage } from '../gateway/storage.mjs';
import { sqliteConnection } from '../storage/connection.mjs';
import { LAST_CHANGE, openStorage } from '../storage/storage.mjs';

const WRITER = { kind: 'account', id: 'a' };
const HOOK = 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/a1b2';
const MINUTE = 60_000;

/** A site with the draft page `p1`, whose gateway tells the host about each change. */
const site = async ({ hook = HOOK } = {}) => {
  const connection = sqliteConnection(':memory:');
  const storage = openStorage(connection);
  await storage.setup();
  await connection.run('DELETE FROM tasks');
  const asked = [];
  const host = { status: 200, during: undefined, answers: [] };
  let time = Date.now();
  const ask = async (url, { method }) => {
    asked.push(`${method} ${url}`);
    await host.during?.();
    if (host.status instanceof Error) throw host.status;
    return new Response(null, { status: host.status });
  };
  const deployed = (shown) =>
    gatewayDeploy({ provider: 'cloudflare', pages: 'html' }, { connection, storage, hook, shown, ask, now: () => time });
  const gateway = gatewayStorage(storage, {
    onLiveChange: async (ids) => {
      time = Math.max(time, Date.now());
      const answer = await deployed().update(ids);
      host.answers.push(answer);
      if (!answer.ok) throw new Error(answer.error.message);
    },
  });
  const page = { '@type': 'WebPage', '@id': 'p1', url: '/a/', name: 'A', text: 'A', creativeWorkStatus: 'Draft' };
  await gateway.save(WRITER, [{ document: page, openedAt: null }]);
  return {
    asked,
    host,
    storage,
    gateway,
    deployed,
    publish: () => gateway.publish(WRITER, 'p1'),
    save: async (name) => {
      const { value } = await gateway.get(WRITER, { id: 'p1' });
      const saved = await gateway.save(WRITER, [{ document: { ...value, name }, openedAt: value.dateModified }]);
      assert.ok(saved.ok, saved.error?.message);
    },
    later: (minutes) => void (time += minutes * MINUTE),
    copied: async () => (await connection.run(LAST_CHANGE))[0]?.id,
  };
};

test('a publish starts one build and is kept until the site shows it', async () => {
  const { asked, host, publish, deployed, later, copied } = await site();
  await publish();
  assert.deepEqual(host.answers, [{ ok: true, value: 'building' }]);
  assert.deepEqual(asked, [`POST ${HOOK}`]);
  const after = deployed(await copied());
  for (let minute = 0; minute < 40; minute++) {
    later(1);
    await after.retry();
  }
  assert.equal(asked.length, 1);
  assert.equal(await copied(), undefined);
});

test('a page taken off the site or put back starts a build, and a change no visitor sees starts none', async () => {
  const { asked, gateway, publish, save } = await site();
  await gateway.archive(WRITER, 'p1');
  await gateway.restore(WRITER, 'p1');
  await save('Draft edit');
  assert.equal(asked.length, 0);
  await publish();
  await save('Unpublished edit');
  assert.equal(asked.length, 1);
  await gateway.archive(WRITER, 'p1');
  assert.equal(asked.length, 2);
  await gateway.restore(WRITER, 'p1');
  assert.equal(asked.length, 3);
  await gateway.unpublish(WRITER, 'p1');
  assert.equal(asked.length, 4);
});

test('a promotion published again and an archived page deleted for good start a build', async () => {
  const { asked, gateway } = await site();
  const promotion = { '@type': 'WebPageElement', '@id': 'b1', componentType: 'Banner', name: 'Sale', creativeWorkStatus: 'Draft' };
  await gateway.save(WRITER, [{ document: promotion, openedAt: null }]);
  await gateway.publish(WRITER, 'b1');
  assert.equal(asked.length, 1);
  await gateway.publish(WRITER, 'b1');
  assert.equal(asked.length, 2);
  await gateway.archive(WRITER, 'p1');
  await gateway.delete(WRITER, 'p1');
  assert.equal(asked.length, 3);
});

test('nothing is building once the last change is live', async () => {
  const { publish, deployed, copied } = await site();
  await publish();
  assert.equal((await deployed('an-older-build').update([])).value, 'building');
  assert.equal((await deployed(await copied()).update([])).value, 'live');
});

test('a publish the host was never told about is built by the next run each minute', async () => {
  const { asked, storage, deployed, later } = await site();
  await storage.publish(WRITER, 'p1');
  later(1);
  await deployed().retry();
  assert.equal(asked.length, 1);
});

test('a build that fails is started again, after a wait that grows to a day', async () => {
  const { asked, publish, deployed, later } = await site();
  await publish();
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
  const { asked, host, gateway, publish, save, deployed, later } = await site();
  for (const status of [429, new Error(`fetch failed: ${HOOK}`)]) {
    host.status = status;
    await save(`Name ${asked.length}`);
    const published = await publish();
    assert.ok(published.ok);
    assert.match(published.warnings[0], /^The site isn't updated yet: Cloudflare /);
    assert.ok(!published.warnings[0].includes('a1b2'), 'the address is a secret');
  }
  assert.equal((await gateway.get({ kind: 'visitor' }, { url: '/a/' })).value.name, 'Name 1');
  host.status = 200;
  for (let minute = 0; minute < 3; minute++) {
    later(1);
    await deployed().retry();
  }
  assert.equal(asked.length, 3);
});

test('a publish while the build of another is started, even in the same millisecond, gets a build of its own', async () => {
  const { asked, host, publish, save, deployed, later, copied } = await site();
  let first;
  host.during = async () => {
    host.during = undefined;
    first = await copied();
    host.status = 503;
    await save('Second');
    await publish();
    host.status = 200;
  };
  later(1);
  await publish();
  assert.ok(await copied());
  assert.notEqual(await copied(), first);
  later(1);
  await deployed(first).retry();
  assert.equal(asked.length, 3);
});

test('a missing secret, or one that is not a deploy hook, is never called and says what to do', async () => {
  for (const hook of ['', 'https://api.cloudflare.com/client/v4/accounts', `https://evil.example/?${HOOK}`]) {
    const { asked, publish } = await site({ hook });
    assert.match((await publish()).warnings[0], /DEPLOY_HOOK_URL/);
    assert.deepEqual(asked, []);
  }
});

test('a publish under `morpheme dev` is live at once, and starts no build', async () => {
  const { asked, storage } = await site();
  const here = gatewayDeploy({ provider: 'cloudflare', pages: 'html' }, { connection: undefined, storage, local: true });
  assert.deepEqual(await here.update(['p1']), { ok: true, value: 'live' });
  assert.deepEqual(asked, []);
});
