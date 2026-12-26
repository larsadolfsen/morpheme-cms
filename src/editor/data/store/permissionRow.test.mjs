import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apps } from '../../../i18n/en-US/apps.ts';
import { permissionRow } from './permissionRow.ts';

const row = (entry) => permissionRow(entry, apps.permissions, 'en-US');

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
    more: 'Is told when one is published or archived.',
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
  unknown({ contract: 'payments', operations: ['charge', 'refund'] }, 'payments · charge, refund');
  unknown({ contract: 'storage', type: 'Event', operations: ['get', 'purge'] }, 'storage · Event · get, purge');
  unknown({ contract: 'storage', type: 'Event', operations: ['toString'] }, 'storage · Event · toString');
  unknown({ contract: 'storage', type: 'Event', operations: ['get'], scope: 'all' }, 'storage · Event · get · all');
  unknown({ contract: 'media', operations: ['upload', 'wipe'] }, 'media · upload, wipe');
  unknown({ contract: 'storage', type: 'Event' }, 'storage · Event');
  unknown({ contract: 'payments', operations: 'all' }, 'payments · all');
});
