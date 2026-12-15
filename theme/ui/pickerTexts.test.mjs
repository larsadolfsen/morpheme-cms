// Tests of the date and time pickers' texts (pickerTexts.ts) and how a site's language
// reads a typed day: English shows English and reads 12/24/2026 (en-US order).
import assert from 'node:assert/strict';
import test from 'node:test';
import { datePickerTextsIn, timePickerTextsIn } from './pickerTexts.ts';
import { dayFromTyped } from './dates.ts';

const english = (text) => text;

test('an English site shows English texts', () => {
  const d = datePickerTextsIn(english, 'en-US');
  assert.equal(d.format, 'dd/mm/yyyy');
  assert.equal(d.wrongFormat, 'Write the date as dd/mm/yyyy.');
  assert.equal(d.select, 'Select date');
  const t = timePickerTextsIn(english, 'en-US');
  assert.equal(t.format, 'hh:mm');
  assert.deepEqual([t.am, t.pm], ['AM', 'PM']);
});

test('an English site reads the month first, as Intl for en-US writes it', () => {
  assert.equal(dayFromTyped('12/24/2026', 'en-US'), '2026-12-24');
  assert.equal(dayFromTyped('11/02/2026', 'en-US'), '2026-11-02');
  assert.equal(dayFromTyped('24/12/2026', 'en-US'), null);
  assert.equal(new Date(2026, 11, 24).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric' }), '12/24/2026');
});
