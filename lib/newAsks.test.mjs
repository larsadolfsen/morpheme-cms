import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newAsks } from './newAsks.mjs';

const event = { contract: 'storage', type: 'Event' };
const used = {
  permissions: [{ ...event, operations: ['get'] }, { ...event, operations: ['save'] }, { contract: 'rules' }],
  hosts: ['api.example.com'],
  csp: { img: ['https://img.example.com'] },
  mcp: { server: 'https://mcp.example.com/mcp', auth: 'oauth', tools: ['read'] },
  reads: ['pages'],
};

test('an update that asks for nothing new, or for less, has no new asks', () => {
  assert.equal(newAsks(used, used), null);
  assert.equal(newAsks(used, { version: '2.0.0' }), null);
  assert.equal(newAsks({}, {}), null);
  const reordered = { permissions: [{ operations: ['save', 'get'], type: 'Event', contract: 'storage' }] };
  assert.equal(newAsks(used, reordered), null);
});

test('only what is new is listed: a type, an operation, an event, an address, a tool or something it reads', () => {
  const only = (next, asks) => assert.deepEqual(newAsks(used, { ...used, ...next }), asks);
  const permissions = (...entries) => ({ permissions: [...used.permissions, ...entries] });
  only(permissions({ contract: 'storage', type: 'Message', operations: ['get'] }), {
    permissions: [{ contract: 'storage', type: 'Message', operations: ['get'] }],
  });
  only(permissions({ ...event, operations: ['get', 'publish'] }), { permissions: [{ ...event, operations: ['publish'] }] });
  only(permissions({ ...event, operations: ['get'], events: ['publish'] }), {
    permissions: [{ ...event, operations: ['get'], events: ['publish'] }],
  });
  only(permissions({ contract: 'email', operations: ['send'] }), { permissions: [{ contract: 'email', operations: ['send'] }] });
  only({ hosts: ['api.example.com', 'new.example.com'] }, { hosts: ['new.example.com'] });
  only(
    { csp: { img: ['https://img.example.com'], script: ['https://img.example.com'] } },
    { csp: { script: ['https://img.example.com'] } },
  );
  only({ csp: { 'connect-src': ['https://new.example.com'] } }, { csp: { 'connect-src': ['https://new.example.com'] } });
  only({ mcp: { ...used.mcp, tools: ['read', 'send'] } }, { mcp: { ...used.mcp, tools: ['send'] } });
  only(
    { mcp: { ...used.mcp, server: 'https://other.example.com/mcp' } },
    { mcp: { ...used.mcp, server: 'https://other.example.com/mcp' } },
  );
  only({ reads: ['pages', 'cookies'] }, { reads: ['cookies'] });
});

test('an entry the CMS doesn’t know counts as new', () => {
  const odd = { contract: 'storage', type: 'Event', operations: ['get'], scope: { of: 'all' } };
  assert.deepEqual(newAsks(used, { permissions: [odd] }), { permissions: [odd] });
  assert.deepEqual(newAsks(used, { permissions: 'everything' }), { permissions: ['everything'] });
});

test('the first server or build code of an app is new, and more code of a kind it has isn’t', () => {
  const files = (before, after) => newAsks({ ...used, files: before }, { ...used, files: after })?.files;
  assert.deepEqual(files(['app.json'], ['app.json', 'worker.js']), ['worker.js']);
  assert.deepEqual(files([], ['build.mjs', 'after-build.ts', 'hooks/page-colors.ts', 'slots/head.astro', 'slots/end.astro']), [
    'build.mjs',
    'after-build.ts',
    'hooks/page-colors.ts',
    'slots/head.astro',
    'slots/end.astro',
  ]);
  assert.deepEqual(files(['worker.js'], ['worker.js', 'hooks/page-colors.ts']), ['hooks/page-colors.ts']);
  assert.equal(files(['worker.js', 'slots/head.astro'], ['worker.js', 'slots/end.astro']), undefined);
  assert.equal(files(['app.json'], ['app.json', 'server/worker.js', 'blocks/map/index.ts', 'texts.ts']), undefined);
  assert.equal(files(['worker.js'], ['app.json']), undefined);
});

test('all server and build code of an app is new when the update leaves out app.json, because it then runs outside the sandbox', () => {
  const hook = 'hooks/page-colors.ts';
  assert.deepEqual(newAsks({ files: ['app.json', hook, 'build.mjs'] }, { files: [hook, 'build.mjs'] }), { files: [hook, 'build.mjs'] });
  assert.equal(newAsks({ files: [hook] }, { files: [hook] }), null);
});
