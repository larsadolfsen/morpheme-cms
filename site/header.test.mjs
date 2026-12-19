import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { headerOf, sortedNav } from './header.mjs';

test('no file', () => {
  assert.deepEqual(headerOf(undefined), {
    text: '',
    menuSide: 'start',
    search: null,
    readingProgress: false,
    scrollBehavior: 'Sticky',
  });
  assert.equal(headerOf({ readingProgress: true }).readingProgress, true);
});

test('text: the blocks as written, empty when missing or wrong', () => {
  const text = '<div data-block="buttons" data-props="{}"></div>';
  assert.equal(headerOf({ text }).text, text);
  assert.equal(headerOf({}).text, '');
  assert.equal(headerOf({ text: 5 }).text, '');
});

test('search: off by default, on with its hint text or without', () => {
  assert.equal(headerOf({ search: { enabled: false, label: 'Find' } }).search, null);
  assert.equal(headerOf({ search: { enabled: true, label: ' Find a page ' } }).search, 'Find a page');
  assert.equal(headerOf({ search: { enabled: true } }).search, '');
});

test('menu at the end', () => {
  assert.equal(headerOf({ menuSide: 'end' }).menuSide, 'end');
});

test('scroll behavior: sticky by default, static or hide on scroll when set, sticky when wrong', () => {
  assert.equal(headerOf({}).scrollBehavior, 'Sticky');
  assert.equal(headerOf({ scrollBehavior: 'Static' }).scrollBehavior, 'Static');
  assert.equal(headerOf({ scrollBehavior: 'HideOnScroll' }).scrollBehavior, 'HideOnScroll');
  assert.equal(headerOf({ scrollBehavior: 'Fixed' }).scrollBehavior, 'Sticky');
});

test('wrong menu side', () => {
  assert.equal(headerOf({ menuSide: 'middle' }).menuSide, 'start');
});

test('wrong shapes', () => {
  assert.deepEqual(headerOf('x'), {
    text: '',
    menuSide: 'start',
    search: null,
    readingProgress: false,
    scrollBehavior: 'Sticky',
  });
});

test('sortedNav sorts the sub-items in Danish order and keeps the items in order', () => {
  const items = [
    { label: 'About', href: '/about/' },
    {
      label: 'Behandlinger',
      href: '/b/',
      children: [
        { label: '\u00d8re', href: '/b/oe/' },
        { label: 'Arm', href: '/b/a/' },
        { label: 'Zone', href: '/b/z/' },
      ],
    },
  ];
  const sorted = sortedNav(items);
  assert.deepEqual(
    sorted.map((i) => i.label),
    ['About', 'Behandlinger'],
  );
  assert.deepEqual(
    sorted[1].children.map((c) => c.label),
    ['Arm', 'Zone', '\u00d8re'],
  );
  assert.deepEqual(
    items[1].children.map((c) => c.label),
    ['\u00d8re', 'Arm', 'Zone'],
  );
});
