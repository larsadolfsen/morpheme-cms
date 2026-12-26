import test from 'node:test';
import assert from 'node:assert/strict';
import { filterByRole, readSection, saveSection, mcpOf, serviceOf, connectionsOf, declaredHosts, SECTIONS } from './sectionChoice.mjs';

const catalog = [
  { id: 'a', needs: { loads: ['assets.example.com'], sends: [] } },
  { id: 'b', needs: { loads: [], sends: [] } },
  { id: 'c' },
];

test('each section lists only its role', () => {
  assert.deepEqual(
    filterByRole(catalog, 'connector').map((a) => a.id),
    ['a'],
  );
  assert.deepEqual(
    filterByRole(catalog, 'plugin').map((a) => a.id),
    ['b', 'c'],
  );
});

test('the default section is the stored one, else Plugins', () => {
  assert.equal(readSection({ getItem: () => null }), 'plugins');
  assert.equal(readSection({ getItem: () => 'themes' }), 'themes');
  assert.equal(readSection({ getItem: () => 'junk' }), 'plugins');
  assert.deepEqual(SECTIONS, ['themes', 'connectors', 'plugins']);
});

test('unavailable storage does not throw', () => {
  const broken = {
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
  };
  assert.equal(readSection(broken), 'plugins');
  assert.doesNotThrow(() => saveSection(broken, 'themes'));
  assert.equal(readSection(undefined), 'plugins');
});

test('saved section is read back', () => {
  const m = new Map();
  const storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  saveSection(storage, 'connectors');
  assert.equal(readSection(storage), 'connectors');
});

test("serviceOf: the entry's service, else its hosts", () => {
  assert.equal(serviceOf({ service: ' Calendly ' }), 'Calendly');
  assert.equal(serviceOf({ needs: { loads: ['assets.calendly.com'], sends: [] } }), 'assets.calendly.com');
  assert.equal(serviceOf({ needs: { loads: [], sends: [], hosts: ['api.example.com'] } }), 'api.example.com');
  assert.equal(serviceOf({}), '');
});

test('mcpOf: the host and tools of a connector entry, nothing for a missing or broken one', () => {
  assert.deepEqual(mcpOf({ server: 'https://mcp.calendly.com', auth: 'oauth', tools: ['event_types-list_event_types'] }), {
    host: 'mcp.calendly.com',
    tools: ['event_types-list_event_types'],
  });
  assert.deepEqual(mcpOf({ server: 'https://mcp.example.com/mcp' }), { host: 'mcp.example.com', tools: [] });
  assert.equal(mcpOf(undefined), undefined);
  assert.equal(mcpOf({ server: 'not a url' }), undefined);
  assert.equal(mcpOf({ tools: ['a'] }), undefined);
});

test('connectionsOf: a row per host, none twice, and no unnamed service beside them', () => {
  const unnamed = { service: '', name: '' };
  const server = { ...unnamed, mcp: { host: 'mcp.example.com' } };
  const hosts = ['api.example.com', 'files.example.com', 'api.example.com', 'mcp.example.com'];
  assert.deepEqual(connectionsOf(hosts, server, 'unnamed'), { hosts: ['api.example.com', 'files.example.com'], service: '' });
  assert.equal(connectionsOf(['api.example.com'], { service: 'cdn.example.com', name: '' }, 'unnamed').service, '');
  assert.equal(connectionsOf(['api.example.com'], { service: 'Calendly', name: 'Calendly' }, 'unnamed').service, 'Calendly');
  assert.equal(connectionsOf(undefined, unnamed, 'unnamed').service, 'unnamed');
  assert.equal(connectionsOf(['mcp.example.com'], server, 'unnamed').service, '');
  assert.equal(connectionsOf(['mcp.example.com'], { ...server, service: 'mcp.example.com' }, 'unnamed').service, '');
});

test('declaredHosts: the hosts and the MCP server of an app.json', () => {
  const manifest = { hosts: ['api.example.com', 3], mcp: { server: 'https://mcp.example.com/mcp' } };
  assert.deepEqual(declaredHosts(manifest), ['api.example.com', 'mcp.example.com']);
  assert.deepEqual(declaredHosts(null), []);
});
