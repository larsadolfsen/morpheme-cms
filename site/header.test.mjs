import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { headerBars, headerBlocks, headerOf, sortedNav } from './header.mjs';

test('no file', () => {
  assert.deepEqual(headerOf(undefined), {
    componentType: 'SmallAppBar',
    text: '',
    menuSide: 'start',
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
    componentType: 'SmallAppBar',
    text: '',
    menuSide: 'start',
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

test('headerBlocks: the Search block lines apart from the buttons', () => {
  const search = '<div data-block="search" data-props="{}"></div>';
  const buttons = '<div data-block="buttons" data-props="{}"></div>';
  assert.deepEqual(headerBlocks(`${search}\n\n${buttons}`), { search, searchLabel: '', actions: `\n${buttons}` });
  assert.deepEqual(headerBlocks(''), { search: '', searchLabel: '', actions: '' });
});

test('componentType: the four app bars, Small otherwise', () => {
  assert.equal(headerOf({ componentType: 'LargeFlexibleAppBar' }).componentType, 'LargeFlexibleAppBar');
  assert.equal(headerOf({ componentType: 'SearchAppBar' }).componentType, 'SearchAppBar');
  assert.equal(headerOf({ componentType: 'Big' }).componentType, 'SmallAppBar');
});

test('headerBlocks: the search label is the Search block name', () => {
  const props = '{&quot;name&quot;:&quot;Find it&quot;,&quot;target&quot;:&quot;/search/?q={q}&quot;}';
  assert.equal(headerBlocks(`<div data-block="search" data-props="${props}"></div>`).searchLabel, 'Find it');
});

test('breakpoints: compact is the base, each change adds to the size before, nothing else is a bar', () => {
  assert.deepEqual(
    headerBars({ text: 'a' }).map((bar) => [bar.from, bar.until]),
    [['compact', undefined]],
  );
  const bars = headerBars({
    componentType: 'SmallAppBar',
    text: 'a',
    scrollBehavior: 'Static',
    breakpoints: {
      expanded: { componentType: 'MediumFlexibleAppBar', menuSide: 'end' },
      medium: { text: 'b' },
      large: { componentType: 'MediumFlexibleAppBar' },
      tablet: { text: 'c' },
      extraLarge: { text: 'b' },
    },
  });
  assert.deepEqual(
    bars.map((bar) => [bar.from, bar.until, bar.header.componentType, bar.header.text, bar.header.scrollBehavior, bar.header.menuSide]),
    [
      ['compact', 'medium', 'SmallAppBar', 'a', 'Static', 'start'],
      ['medium', 'expanded', 'SmallAppBar', 'b', 'Static', 'start'],
      ['expanded', undefined, 'MediumFlexibleAppBar', 'b', 'Static', 'start'],
    ],
  );
});
