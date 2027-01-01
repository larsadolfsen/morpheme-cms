import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  conflictsOf,
  drawnPromotions,
  promotionsFor,
  promotionsIn,
  reopenedOn,
  withoutDeadActions,
  withoutDeadButtons,
} from './promotions.mjs';

const everyPage = { '@id': 'site' };
const popup = (id, fields) => ({ '@type': 'WebPageElement', '@id': id, componentType: 'BasicDialog', openOn: 'time', ...fields });
const actionBar = (id, fields) => ({ '@type': 'WebPageElement', '@id': id, componentType: 'StandardBottomSheet', ...fields });
const tagged = (...tags) => ({ match: 'any', rules: tags.map((value) => ({ field: 'keywords', comparison: 'contains', value })) });
const menu = { id: 'p1', url: new URL('https://example.com/menu/'), tags: ['food'] };
const shown = (promotions, page = menu) => promotionsFor(promotions, page).map((promotion) => promotion['@id']);

test('a promotion shows on every page, the pages it is chosen for, or the posts with its tag', () => {
  assert.deepEqual(shown([popup('a', { isPartOf: everyPage })]), ['a']);
  assert.deepEqual(shown([popup('a', { isPartOf: [{ '@id': 'p1' }, { '@id': 'p2' }] })]), ['a']);
  assert.deepEqual(shown([popup('a', { isPartOf: [{ '@id': 'p2' }] })]), []);
  assert.deepEqual(shown([popup('a', { filter: tagged('wine', 'food') })]), ['a']);
  assert.deepEqual(shown([popup('a', { filter: tagged('wine') })]), []);
  assert.deepEqual(shown([popup('a', {})]), []);
});

test('in one place the page wins over the tag, the tag over every page, and else the one published last', () => {
  const site = popup('site', { isPartOf: everyPage });
  const tag = popup('tag', { filter: tagged('food') });
  const page = popup('page', { isPartOf: [{ '@id': 'p1' }] });
  assert.deepEqual(shown([site, tag, page]), ['page']);
  assert.deepEqual(shown([site, tag]), ['tag']);
  assert.deepEqual(shown([popup('newest', { isPartOf: everyPage }), site]), ['newest']);
  assert.deepEqual(shown([site, actionBar('bar', { isPartOf: everyPage })]), ['site', 'bar']);
});

test('the button that opens a closed popup again wants the corner, by the same rule as an action button', () => {
  const again = (id, fields) => popup(id, { reopenLabel: 'Get 10% off', ...fields });
  const button = { '@type': 'WebPageElement', '@id': 'book', componentType: 'SmallExtendedFab', isPartOf: everyPage };
  const reopened = (promotions) => reopenedOn(promotions, menu).map((promotion) => promotion['@id']);
  const page = { isPartOf: [{ '@id': 'p1' }] };
  assert.deepEqual(reopened([again('sale', { isPartOf: everyPage }), button]), ['sale']);
  assert.deepEqual(reopened([button, again('sale', { isPartOf: everyPage })]), []);
  assert.deepEqual(reopened([button, again('tag', { filter: tagged('food') }), again('page', page)]), ['page', 'tag']);
  assert.deepEqual(reopened([popup('closed', page), again('elsewhere', { isPartOf: [{ '@id': 'p2' }] })]), []);

  const pages = [{ ...menu, name: 'Menu' }];
  const entry = (promotion) => ({ promotion, state: 'published', archived: false });
  const [sale, book] = [again('sale', page), button].map(entry);
  assert.deepEqual(
    conflictsOf(book, [sale, book], pages).map(({ other, shows }) => [other.promotion['@id'], shows]),
    [['sale', 'other']],
  );
  assert.deepEqual(conflictsOf(book, [entry(popup('closed', page)), book], pages), []);
});

test("an app's promotion is there while its app is on, and only in a component Morpheme shows", () => {
  const offer = popup('offer', { blockType: 'coupons/offer' });
  const menuButton = { '@type': 'WebPageElement', '@id': 'menuButton', componentType: 'FabMenu' };
  const unknown = { ...menuButton, '@id': 'unknown', componentType: 'FilledCard', blockType: 'coupons/offer' };
  const call = { ...menuButton, '@id': 'call', componentType: 'LargeExtendedFab' };
  const drawn = (blocks) =>
    drawnPromotions([offer, menuButton, unknown, popup('hours'), call], blocks).map((promotion) => promotion['@id']);
  assert.deepEqual(drawn(['coupons/offer']), ['offer', 'menuButton', 'hours', 'call']);
  assert.deepEqual(drawn([]), ['menuButton', 'hours', 'call']);
});

test('a popup that only a button opens, and a bottom sheet, never take the place of one that opens by itself', () => {
  const byButton = popup('button', { openOn: 'button', isPartOf: [{ '@id': 'p1' }] });
  const sheet = { '@type': 'WebPageElement', '@id': 'sheet', componentType: 'ModalBottomSheet', isPartOf: everyPage };
  assert.deepEqual(shown([byButton, sheet, popup('a', { isPartOf: everyPage })]), ['a']);
});

test('a promotion is not on the page its own action opens, unless it says so', () => {
  const fields = { isPartOf: everyPage, potentialAction: [{ '@id': 'x', name: 'See the menu', target: '/menu/?day=today#lunch' }] };
  assert.deepEqual(shown([actionBar('a', fields)]), []);
  assert.deepEqual(shown([actionBar('a', fields), actionBar('b', { isPartOf: everyPage })]), ['b']);
  assert.deepEqual(shown([actionBar('a', { ...fields, showOnTarget: true })]), ['a']);
  assert.deepEqual(shown([actionBar('a', fields)], { ...menu, url: new URL('https://example.com/') }), ['a']);
  for (const target of ['/menu', 'https://example.com/menu/'])
    assert.deepEqual(shown([actionBar('a', { ...fields, potentialAction: [{ '@id': 'x', name: 'Menu', target }] })]), []);
  for (const target of ['#a', 'tel:+4512345678', 'https://example.org/menu/'])
    assert.deepEqual(shown([actionBar('a', { ...fields, potentialAction: [{ '@id': 'x', name: 'Menu', target }] })]), ['a']);
});

test('two promotions that want one place on the same page at the same time both say so, and which one shows', () => {
  const pages = ['menu', 'wine', 'about'].map((id) => ({
    id,
    url: new URL(`https://example.com/${id}/`),
    tags: id === 'wine' ? ['food'] : [],
  }));
  const entry = (promotion, fields) => ({ promotion, state: 'published', archived: false, ...fields });
  const saidBy = (own, entries) =>
    conflictsOf(own, entries, pages).map(({ other, shows, pages: on }) => [other.promotion['@id'], shows, on.map(({ id }) => id).join()]);
  const newest = entry(popup('newest', { isPartOf: everyPage }));
  const older = entry(popup('older', { isPartOf: everyPage }));
  const chosen = entry(popup('chosen', { isPartOf: [{ '@id': 'menu' }] }));
  const tag = entry(popup('tag', { filter: tagged('food') }));
  assert.deepEqual(saidBy(newest, [newest, older]), [['older', 'this', 'menu,wine,about']]);
  assert.deepEqual(saidBy(older, [newest, older]), [['newest', 'other', 'menu,wine,about']]);
  assert.deepEqual(saidBy(newest, [newest, chosen, tag]), [
    ['chosen', 'other', 'menu'],
    ['tag', 'other', 'wine'],
  ]);
  assert.deepEqual(saidBy(chosen, [newest, chosen, tag]), [['newest', 'this', 'menu']]);

  const unsaved = entry(popup(undefined, { isPartOf: everyPage }), { state: 'draft' });
  assert.deepEqual(saidBy(unsaved, [newest]), [['newest', 'thisNext', 'menu,wine,about']]);
  assert.deepEqual(saidBy(newest, [newest, { ...older, state: 'draft' }]), [['older', 'otherNext', 'menu,wine,about']]);
  assert.deepEqual(saidBy(unsaved, [{ ...older, state: 'draft' }]), [['older', 'last', 'menu,wine,about']]);
  const moved = { ...entry({ ...newest.promotion, isPartOf: [{ '@id': 'menu' }] }), state: 'waiting', live: newest.promotion };
  const onAbout = entry(popup('about', { isPartOf: [{ '@id': 'about' }] }));
  assert.deepEqual(saidBy(moved, [moved, onAbout]), [['about', 'other', 'about']]);
  assert.deepEqual(saidBy(onAbout, [moved, onAbout]), [['newest', 'this', 'about']]);
  const draft = { ...chosen, state: 'draft' };
  assert.deepEqual(saidBy(newest, [newest, draft]), [['chosen', 'otherNext', 'menu']], 'a draft chosen for the page shows nothing yet');
  assert.deepEqual(saidBy(draft, [newest, draft]), [['newest', 'thisNext', 'menu']]);
  const spread = { ...entry({ ...onAbout.promotion, isPartOf: everyPage }), state: 'waiting', live: onAbout.promotion };
  const first = entry(popup('first', { isPartOf: [{ '@id': 'about' }] }));
  assert.deepEqual(
    saidBy(first, [spread, first]),
    [
      ['about', 'other', 'about'],
      ['about', 'thisAfterOther', 'about'],
    ],
    'before and after it is published',
  );
  assert.deepEqual(saidBy(spread, [spread, first]), [
    ['first', 'this', 'about'],
    ['first', 'otherAfterThis', 'about'],
  ]);
  const reworded = { ...entry({ ...chosen.promotion, name: 'New' }), state: 'waiting', live: chosen.promotion };
  const early = entry(popup('early', { isPartOf: everyPage }), { state: 'draft' });
  assert.deepEqual(saidBy(early, [reworded, early]), [['chosen', 'other', 'menu']], 'a text that waits moves nothing');
  assert.deepEqual(saidBy(reworded, [reworded, early]), [['early', 'this', 'menu']]);
  const leaving = { ...reworded, promotion: onAbout.promotion };
  assert.deepEqual(saidBy(early, [leaving, early]), [
    ['about', 'other', 'menu'],
    ['about', 'otherNext', 'about'],
  ]);
  assert.deepEqual(saidBy(first, [{ ...spread, promotion: { ...onAbout.promotion, name: 'New' } }, first]), [['about', 'other', 'about']]);
  assert.deepEqual(saidBy(newest, [newest, { ...unsaved, archived: true }, entry(actionBar('bar', { isPartOf: everyPage }))]), []);
  assert.deepEqual(saidBy(newest, [newest, entry(popup('button', { openOn: 'button', isPartOf: everyPage }))]), []);
  const summer = entry(newest.promotion, { unpublishTime: '2027-09-01T00:00:00.000Z' });
  assert.deepEqual(saidBy(summer, [summer, { ...older, state: 'draft', publishTime: '2027-09-01T00:00:00.000Z' }]), []);
  const byTag = entry(tag.promotion, { state: 'waiting', live: { ...tag.promotion, filter: undefined, isPartOf: everyPage } });
  const february = { ...early, publishTime: '2027-02-01T00:00:00.000Z' };
  assert.deepEqual(
    saidBy(february, [{ ...byTag, publishTime: '2027-01-01T00:00:00.000Z' }, february]),
    [['tag', 'otherNext', 'wine']],
    'what is on the site ends when its next version comes',
  );
  const onMenu = { isPartOf: everyPage, potentialAction: [{ '@id': 'x', name: 'Menu', target: '/menu/' }] };
  assert.deepEqual(saidBy(older, [entry(popup('a', onMenu)), older]), [['a', 'other', 'wine,about']]);
});

test('a page holds the popups its buttons open, and those a button in one of them opens, but not an action bar', () => {
  const opens = (id, target) => popup(id, { potentialAction: [{ '@id': 'x', name: 'More', target }] });
  const live = [opens('a', '#b'), opens('b', '#a'), popup('c', {}), actionBar('bar', {})];
  const button = (id) => `<button type="button" command="show-modal" commandfor="${id}">More</button>`;
  const held = (own, html) => promotionsIn(live, own, html).map((promotion) => promotion['@id']);
  assert.deepEqual(held([], button('a')), ['a', 'b']);
  assert.deepEqual(held([live[3]], button('bar') + button('old')), ['bar']);
  assert.deepEqual(held([live[2]], button('c')), ['c']);
});

test('a button to a promotion that no longer exists is not on the page, nor in another promotion', () => {
  const button = (id) => `<a class="mo-button mo-button--filled" href="#${id}"><span>Go</span></a>`;
  const html = `${button('gone1')}${button('prices')}<a href="#gone1">text</a>`;
  const gone = new Set(['gone1']);
  assert.equal(withoutDeadButtons(html, gone), html.replace(button('gone1'), ''));

  const bar = actionBar('bar', {
    potentialAction: ['#gone1', '#prices', '/book/'].map((target) => ({ '@id': target, name: 'Go', target })),
  });
  assert.deepEqual(
    withoutDeadActions([bar], gone)[0].potentialAction.map((action) => action.target),
    ['#prices', '/book/'],
  );
});

test('an action bar or an action button with no buttons left leaves its place to another, and a popup stays', () => {
  const dead = [{ '@id': 'x', name: 'Go', target: '#gone1' }];
  const fields = { isPartOf: everyPage, potentialAction: dead };
  const button = { '@type': 'WebPageElement', '@id': 'button', componentType: 'SmallExtendedFab', ...fields };
  const live = [button, actionBar('bar', fields), popup('offer', fields), actionBar('next', { isPartOf: everyPage })];
  assert.deepEqual(shown(withoutDeadActions(live, new Set(['gone1']))), ['offer', 'next']);
  assert.deepEqual(shown(withoutDeadActions(live, new Set())), ['button', 'bar', 'offer']);
});
