import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownValuesOf, rowOf, shownValuesOf } from './promotionValues.mjs';

const fields = ['name', 'icon', 'description', 'image', 'potentialAction'].map((name) => ({
  name,
  type: name === 'image' ? 'image' : 'string',
}));
const kindOf = (address) => ({ '/menu/': 'page', '#g2': 'promotion' })[address] ?? 'address';
const addressOf = (typed) => (typed.startsWith('+') ? `tel:${typed}` : typed);
const again = (row) => rowOf(row, fields, ownValuesOf(row, fields, kindOf), shownValuesOf(row), addressOf);

test('a stored promotion comes back unchanged from its form', () => {
  const popup = { '@type': 'WebPageElement', '@id': 'g1', componentType: 'BasicDialog', name: 'Summer sale' };
  const actions = [
    { '@id': 'a1', name: 'Menu', target: '/menu/', componentType: 'FilledButton' },
    { '@id': 'a2', name: 'Call', target: 'tel:+4512345678', componentType: 'OutlinedButton', icon: 'call' },
    { '@id': 'a5', name: 'Prices', target: '#prices', componentType: 'OutlinedButton' },
    { '@id': 'a3', name: 'Hours', target: '#g2', componentType: 'OutlinedButton' },
    { '@id': 'a4', name: 'Copy the code', copyText: 'SUMMER', componentType: 'OutlinedButton' },
  ];
  const keywords = { match: 'any', rules: [{ field: 'keywords', comparison: 'contains', value: 'food' }] };
  for (const row of [
    { ...popup, isPartOf: { '@id': 'site' }, openOn: 'time', openAt: 0, potentialAction: actions },
    {
      ...popup,
      isPartOf: [{ '@id': 'p1' }, { '@id': 'p2' }],
      openOn: 'scroll',
      openAt: 60,
      showOnTarget: true,
      reopenLabel: 'Get 10% off',
    },
    { ...popup, filter: keywords, openOn: 'exit', image: { '@id': 'i1', contentUrl: '/images/a.webp' } },
    { ...popup, isPartOf: [{ '@id': 'p1' }], filter: keywords, openOn: 'exit' },
    { ...popup, openOn: 'button', image: { '@id': 'gone' } },
    { ...popup, componentType: 'ModalBottomSheet' },
    { ...popup, componentType: 'StandardBottomSheet', isPartOf: { '@id': 'site' }, name: 'Visit us', potentialAction: actions },
    {
      '@type': 'WebPageElement',
      '@id': 'g3',
      componentType: 'Banner',
      isPartOf: { '@id': 'site' },
      description: 'We are closed on Friday.',
      potentialAction: [{ '@id': 'a6', name: 'Opening hours', target: '#g2', componentType: 'TextButton' }],
    },
    {
      '@type': 'WebPageElement',
      '@id': 'g4',
      componentType: 'LargeExtendedFab',
      isPartOf: { '@id': 'site' },
      potentialAction: [{ '@id': 'a7', name: 'Book a meeting', target: '/menu/', icon: 'calendar_today' }],
    },
  ])
    assert.deepEqual(again(row), row.image?.contentUrl ? { ...row, image: { contentUrl: row.image.contentUrl } } : row);
});

test('a promotion’s image has its own alt text, or is decorative, and the text can be cleared', () => {
  const described = [...fields, { name: 'imageAlt', type: 'string', libraryText: 'image' }];
  const image = { '@id': 'i1', contentUrl: '/a.webp' };
  const valuesOf = (use) => ownValuesOf({ image: { ...image, ...use } }, described, kindOf);
  assert.deepEqual(valuesOf({ description: 'A sale' }), { image: '/a.webp', imageAlt: 'A sale' });
  assert.deepEqual(valuesOf({ decorative: true }), { image: '/a.webp#decorative' });
  const stored = (own) => rowOf({ image }, described, own, { where: 'all' }, addressOf).image;
  assert.deepEqual(stored({ image: '/a.webp', imageAlt: 'A sale' }), { contentUrl: '/a.webp', description: 'A sale' });
  assert.deepEqual(stored({ image: '/a.webp' }), { contentUrl: '/a.webp', description: '' });
  assert.deepEqual(stored({ image: '/a.webp#decorative' }), { contentUrl: '/a.webp', description: '', decorative: true });
});

test('an action button is a menu with two actions or more, and a button of its own with one', () => {
  const action = { '@id': 'a1', name: 'Call', target: 'tel:1', icon: 'call' };
  const typed = (promotion, count, own) =>
    rowOf(
      { '@type': 'WebPageElement', ...promotion },
      fields,
      { ...own, potentialAction: ownValuesOf({ potentialAction: Array(count).fill(action) }, fields, kindOf).potentialAction },
      { where: 'all' },
      addressOf,
    );
  const own = { name: 'Contact us', icon: 'forum' };
  const menu = typed({ componentType: 'LargeExtendedFab' }, 2, own);
  assert.deepEqual([menu.componentType, menu.name, menu.icon], ['FabMenu', 'Contact us', 'forum']);
  const button = typed(menu, 1, {});
  assert.deepEqual([button.componentType, button.name, button.icon], ['SmallExtendedFab', undefined, undefined]);
  assert.equal(typed({ componentType: 'LargeExtendedFab' }, 1, {}).componentType, 'LargeExtendedFab');
  assert.equal(typed({ componentType: 'BasicDialog' }, 2, {}).componentType, 'BasicDialog');
  assert.equal(typed({ componentType: 'SmallExtendedFab', blockType: 'coupons/offer' }, 2, {}).componentType, 'SmallExtendedFab');
});

test('a button can lead somewhere else before its new address is typed', () => {
  const action = { '@id': 'a1', name: 'Menu', target: '/menu/', componentType: 'FilledButton' };
  const own = ownValuesOf({ potentialAction: [action] }, fields, kindOf);
  own.potentialAction[0].to = 'address';
  assert.equal(rowOf({}, fields, own, { where: 'all' }, addressOf).potentialAction[0].target, '');
});

test('a button keeps only what its choice needs, and a typed phone number becomes an address', () => {
  const button = { label: 'Call', href: '/menu/', address: '+4512345678', promotion: 'g2', copyText: 'SUMMER' };
  const stored = (to) => rowOf({}, fields, { potentialAction: [{ ...button, to }] }, { where: 'all' }, addressOf).potentialAction[0];
  const all = { name: 'Call', componentType: 'FilledButton' };
  assert.deepEqual(stored('page'), { ...all, target: '/menu/' });
  assert.deepEqual(stored('address'), { ...all, target: 'tel:+4512345678' });
  assert.deepEqual(stored('promotion'), { ...all, target: '#g2' });
  assert.deepEqual(stored('copy'), { ...all, copyText: 'SUMMER' });
});
