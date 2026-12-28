import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { blockHtml } from '../lib/blocks.mjs';
import { headerBars, headerBlocks, headerLayout, headerOf, mainMenuId } from './header.mjs';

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

test('headerBlocks: the Search block lines apart from the buttons', () => {
  const search = '<div data-block="search" data-props="{}"></div>';
  const buttons = '<div data-block="buttons" data-props="{}"></div>';
  assert.deepEqual(headerBlocks(`${search}\n\n${buttons}`), { search, actions: `\n${buttons}` });
  assert.deepEqual(headerBlocks(''), { search: '', actions: '' });
});

test('componentType: the three app bars, Small otherwise', () => {
  assert.equal(headerOf({ componentType: 'LargeFlexibleAppBar' }).componentType, 'LargeFlexibleAppBar');
  assert.equal(headerOf({ componentType: 'SearchAppBar' }).componentType, 'SmallAppBar');
  assert.equal(headerOf({ componentType: 'Big' }).componentType, 'SmallAppBar');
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

test('headerLayout: a bar is drawn again only where it changes, and the menu button is left out from large where tabs show', () => {
  const header = { text: '::block{#bar}', source: { '@id': 'menu' } };
  const bar = {
    '@id': 'bar',
    componentType: 'SmallAppBar',
    leading: 'Title',
    breakpoints: { large: { center: blockHtml('tabs', { entryMode: 'dynamic', menu: 'menu' }) }, extraLarge: { scrollBehavior: 'Static' } },
  };
  const [first, last] = headerLayout(header, new Map([['bar', bar]]), (text) => text);
  assert.deepEqual([first.from, first.until, last.from, last.until], [undefined, 'extraLarge', 'extraLarge', undefined]);
  assert.deepEqual(first.menuVariants, [{ from: undefined, until: 'large', text: '' }]);
  assert.deepEqual(last.menuVariants, []);
  assert.deepEqual(
    first.center.map(({ from, parts }) => [from, parts.map(({ kind }) => kind)]),
    [['large', ['tabs']]],
  );
  assert.deepEqual(first.leading, [{ from: undefined, until: undefined, parts: [{ kind: undefined, text: 'Title' }] }]);
});

test('headerLayout and mainMenuId: a Tabs block with its own tabs shows no menu, so the menu button and the main menu stay', () => {
  const own = blockHtml('tabs', { menu: 'other', items: [{ label: 'Overview', href: '/' }] });
  const header = { text: '::block{#bar}', source: { '@id': 'menu' } };
  const bar = { '@id': 'bar', componentType: 'SmallAppBar', center: '::block{#own}' };
  const block = (entryMode) => ({ '@id': 'own', componentType: 'SecondaryTabs', entryMode, source: { '@id': 'other' } });
  const rows = (entryMode) => new Map([bar, block(entryMode)].map((row) => [row['@id'], row]));
  const [layout] = headerLayout(header, rows('static'), (text) => text.replace('::block{#own}', own));
  assert.deepEqual(layout.menuVariants, [{ from: undefined, until: undefined, text: '' }]);
  assert.equal(mainMenuId(header, rows('static')), 'menu');
  assert.equal(mainMenuId(header, rows('dynamic')), 'other');
});

test('headerLayout: a bar added above from a breakpoint comes first and takes the menu button there', () => {
  const header = {
    text: '::block{#main}',
    source: { '@id': 'menu' },
    breakpoints: { medium: { text: '::block{#notice}\n::block{#main}' } },
  };
  const rows = new Map(['main', 'notice'].map((id) => [id, { '@id': id, componentType: 'SmallAppBar' }]));
  const bars = headerLayout(header, rows, (text) => text);
  assert.deepEqual(
    bars.map(({ from, until, menu }) => [from, until, !!menu]),
    [
      ['medium', undefined, true],
      [undefined, 'medium', true],
      ['medium', undefined, false],
    ],
  );
});
