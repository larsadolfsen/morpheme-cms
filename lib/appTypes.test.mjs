// Tests for lib/appTypes.mjs: the one-app categories and turning rivals off.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ONE_APP_TYPES, rivalsOf, withRivalsOff } from './appTypes.mjs';

describe('ONE_APP_TYPES', () => {
  it('lists redirects and links', () => assert.deepEqual(ONE_APP_TYPES, ['redirects', 'links']));
});

describe('rivalsOf', () => {
  const seo = (id, subcategory) => ({ id, category: 'seo', subcategory });
  it('finds an active app of the same type', () =>
    assert.deepEqual(rivalsOf(seo('b', 'redirects'), [seo('a', 'redirects')], ['a']), ['a']));
  it('ignores apps that are not active', () => assert.deepEqual(rivalsOf(seo('b', 'redirects'), [seo('a', 'redirects')], []), []));
  it('gives none for a many-app category', () =>
    assert.deepEqual(rivalsOf({ id: 'b', category: 'payments' }, [{ id: 'a', category: 'payments' }], ['a']), []));
  it('gives none without a category', () => assert.deepEqual(rivalsOf({ id: 'b' }, [{ id: 'a' }], ['a']), []));
  it('excludes the app itself', () => assert.deepEqual(rivalsOf(seo('a', 'redirects'), [seo('a', 'redirects')], ['a']), []));
  it('sorts and keeps only the same type', () =>
    assert.deepEqual(
      rivalsOf(seo('c', 'redirects'), [seo('b', 'redirects'), seo('a', 'redirects'), { id: 'd', category: 'booking' }], ['a', 'b', 'd']),
      ['a', 'b'],
    ));
  it('ignores other categories', () => assert.deepEqual(rivalsOf(seo('b', 'redirects'), [{ id: 'a', category: 'booking' }], ['a']), []));
  it('works for links', () => assert.deepEqual(rivalsOf(seo('b', 'links'), [seo('a', 'links')], ['a']), ['a']));
  it('gives none between the two types, or for seo without a type', () => {
    assert.deepEqual(rivalsOf(seo('b', 'redirects'), [seo('a', 'links')], ['a']), []);
    assert.deepEqual(rivalsOf(seo('b'), [seo('a')], ['a']), []);
  });
});

describe('withRivalsOff', () => {
  it('turns a rival off', () =>
    assert.deepEqual(withRivalsOff({ installed: ['a', 'b'], off: [] }, ['a']), { installed: ['a', 'b'], off: ['a'] }));
  it('keeps the state without rivals', () =>
    assert.deepEqual(withRivalsOff({ installed: ['a', 'b'], off: ['a'] }, []), { installed: ['a', 'b'], off: ['a'] }));
  it('ignores rivals that are not installed', () =>
    assert.deepEqual(withRivalsOff({ installed: ['b'], off: [] }, ['x']), { installed: ['b'], off: [] }));
});
