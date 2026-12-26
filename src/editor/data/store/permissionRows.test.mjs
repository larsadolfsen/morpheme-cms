import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apps } from '../../../i18n/en-US/apps.ts';
import { permissionRows } from './permissionRows.ts';

const rows = (permissions) => permissionRows(permissions, apps.permissions, 'en-US');
const row = (entry) => rows([entry])[0];

test('each kind of entry in permissions is shown in plain words', () => {
  const event = { contract: 'storage', type: 'Event' };
  assert.deepEqual(row({ ...event, operations: ['get', 'list', 'save'] }), {
    icon: 'edit',
    text: 'Reads and saves events',
    more: 'Saves drafts only. A person publishes them.',
  });
  assert.deepEqual(row({ ...event, operations: ['get', 'publish'], events: ['publish', 'archive'] }), {
    icon: 'edit',
    text: 'Reads and publishes events',
    more: 'Is told when one is published or archived',
  });
  assert.deepEqual(row({ contract: 'storage', type: 'Message', operations: ['get'] }), {
    icon: 'visibility',
    text: 'Reads form messages',
    more: '',
  });
  assert.equal(row({ contract: 'storage', type: 'Reservation', operations: ['save'] }).text, 'Saves content of the type Reservation');
  assert.equal(row({ contract: 'media', operations: ['upload'] }).text, 'Uploads files');
  assert.equal(row({ contract: 'email', operations: ['send'] }).text, 'Sends email as the site');
  assert.equal(row({ contract: 'rules' }).text, 'Blocks and limits visitors');
});

test('an entry the editor can’t put into words is still shown, with its own names', () => {
  const unknown = (entry, more) => assert.deepEqual(row(entry), { icon: 'help', text: apps.permissions.unknown, more });
  unknown({ contract: 'payments', operations: ['charge', 'refund'] }, 'payments · charge · refund');
  unknown({ contract: 'storage', type: 'Event', operations: ['get', 'purge'] }, 'storage · Event · get · purge');
  unknown({ contract: 'storage', type: 'Event', operations: ['toString'] }, 'storage · Event · toString');
  unknown({ contract: 'storage', type: 'Event', operations: ['get'], scope: 'all' }, 'storage · Event · get · all');
  unknown({ contract: 'media', operations: ['upload', 'wipe'] }, 'media · upload · wipe');
  unknown({ contract: 'storage', type: 'Event' }, 'storage · Event');
  unknown({ contract: 'storage', type: 'Event', operations: ['get'], scope: { of: 'all' } }, 'storage · Event · get · all');
  unknown({ contract: 'payments', operations: 'all' }, 'payments · all');
  unknown({ contract: 'media', operations: 'upload' }, 'media · upload');
  unknown(null, 'null');
  unknown('storage', 'storage');
  assert.deepEqual(rows({ contract: 'rules' }), rows([{ contract: 'rules' }]));
  assert.deepEqual(rows('everything'), [{ icon: 'help', text: apps.permissions.unknown, more: 'everything' }]);
});

test('a type listed twice gets one row, so an app that may publish never says that it saves drafts only', () => {
  const event = { contract: 'storage', type: 'Event' };
  assert.deepEqual(
    rows([{ ...event, operations: ['save'] }, { contract: 'rules' }, { ...event, operations: ['publish'], events: ['save'] }]),
    [
      { icon: 'edit', text: 'Saves and publishes events', more: 'Is told when one is saved' },
      { icon: 'block', text: 'Blocks and limits visitors', more: '' },
    ],
  );
  assert.equal(
    row({ ...event, operations: ['get', 'save'], events: ['publish'] }).more,
    'Saves drafts only. A person publishes them. Is told when one is published.',
  );
  assert.equal(
    rows([
      { ...event, operations: ['save'] },
      { ...event, operations: ['publish', 'purge'] },
    ])[0].more,
    '',
  );
});

test('new permissions alone never say that an app saves drafts only when it already may publish', () => {
  const event = { contract: 'storage', type: 'Event' };
  const added = [{ ...event, operations: ['save'] }];
  const all = [{ ...event, operations: ['save', 'publish'] }];
  assert.equal(permissionRows(added, apps.permissions, 'en-US', all)[0].more, '');
});
