/**
 * Tests for the Appstore's categories (categoryOf, CATEGORIES, SUBCATEGORIES).
 * Run with `node --test lib/storeCategories.test.mjs` (part of npm test).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, SUBCATEGORIES, ROLES, categoryOf, roleOf } from './storeCategories.mjs';

test('has the 12 main categories, alphabetical', () => {
  assert.deepEqual(CATEGORIES, [
    'analytics',
    'appearance',
    'booking',
    'email',
    'forms',
    'languages',
    'payments',
    'privacy',
    'security',
    'seo',
    'shop',
    'social',
  ]);
  assert.deepEqual([...CATEGORIES].sort(), CATEGORIES);
});

test('every main category has a list of subcategories; only seo has any (links, redirects)', () => {
  assert.deepEqual(Object.keys(SUBCATEGORIES), CATEGORIES);
  for (const [id, list] of Object.entries(SUBCATEGORIES)) assert.deepEqual(list, id === 'seo' ? ['links', 'redirects'] : []);
});

test('keeps a main category', () => {
  for (const id of CATEGORIES) assert.deepEqual(categoryOf(id), { category: id });
});

test('drops unknown ids', () => {
  assert.deepEqual(categoryOf('content'), {});
  assert.deepEqual(categoryOf('payment'), {});
  assert.deepEqual(categoryOf('connectors'), {});
  assert.deepEqual(categoryOf('nonsense'), {});
  assert.deepEqual(categoryOf(''), {});
  assert.deepEqual(categoryOf('toString'), {});
  assert.deepEqual(categoryOf('__proto__', 'x'), {});
});

test('accepts only text as a category and never throws', () => {
  for (const x of [undefined, null, 1, true, {}, [], ['seo'], () => 'seo']) {
    assert.deepEqual(categoryOf(x), {});
    assert.deepEqual(categoryOf(x, 'x'), {});
  }
});

test('drops a subcategory that is not listed', () => {
  assert.deepEqual(categoryOf('seo', 'sitemap'), { category: 'seo' });
  assert.deepEqual(categoryOf('payments', 'cards'), { category: 'payments' });
  assert.deepEqual(categoryOf(undefined, 'sitemap'), {});
});

test('keeps a subcategory listed for its own category', () => {
  const lists = { seo: ['sitemap'], payments: ['cards', 'invoices'] };
  assert.deepEqual(categoryOf('seo', 'sitemap', lists), { category: 'seo', subcategory: 'sitemap' });
  assert.deepEqual(categoryOf('payments', 'cards', lists), { category: 'payments', subcategory: 'cards' });
});

test('drops a subcategory of another category, or one that is not text', () => {
  const lists = { seo: ['sitemap'], payments: ['cards'] };
  assert.deepEqual(categoryOf('payments', 'sitemap', lists), { category: 'payments' });
  assert.deepEqual(categoryOf('forms', 'sitemap', lists), { category: 'forms' });
  assert.deepEqual(categoryOf('seo', 1, lists), { category: 'seo' });
  assert.deepEqual(categoryOf('seo', ['sitemap'], lists), { category: 'seo' });
  assert.deepEqual(categoryOf('seo', undefined, lists), { category: 'seo' });
});

test('does not read inherited keys of the lists', () => {
  assert.deepEqual(categoryOf('seo', 'constructor', {}), { category: 'seo' });
  assert.deepEqual(categoryOf('seo', 'x', { seo: 'x' }), { category: 'seo' });
});

test('ROLES are connector and plugin', () => {
  assert.deepEqual([...ROLES], ['connector', 'plugin']);
});

test('roleOf: missing and unknown roles are a plugin, a theme none', () => {
  assert.equal(roleOf({ kind: 'app' }), 'plugin');
  assert.equal(roleOf({ kind: 'app', role: 'wizard' }), 'plugin');
  assert.equal(roleOf({ kind: 'app', role: 7 }), 'plugin');
  assert.equal(roleOf({ kind: 'app', role: 'connector' }), 'connector');
  assert.equal(roleOf({ kind: 'app', role: 'plugin' }), 'plugin');
  assert.equal(roleOf({ kind: 'app', category: 'connectors' }), 'plugin');
  assert.equal(roleOf({ kind: 'theme' }), undefined);
  assert.equal(roleOf({ kind: 'theme', role: 'connector' }), undefined);
});

test('roleOf: an mcp server or an outside host makes a connector, a declared role wins', () => {
  assert.equal(roleOf({ kind: 'app', mcp: { server: 'https://x.test/mcp' } }), 'connector');
  assert.equal(roleOf({ kind: 'app', csp: { script: ['https://assets.example.com'] } }), 'connector');
  assert.equal(roleOf({ kind: 'app', needs: { loads: ['assets.example.com'], sends: [] } }), 'connector');
  assert.equal(roleOf({ kind: 'app', needs: { loads: [], sends: ['example.com'] } }), 'connector');
  assert.equal(roleOf({ kind: 'app', csp: {}, needs: { loads: [], sends: [] } }), 'plugin');
  assert.equal(roleOf({ kind: 'app', csp: { script: [] } }), 'plugin');
  assert.equal(roleOf({ kind: 'app', role: 'plugin', csp: { script: ['https://a.test'] } }), 'plugin');
  assert.equal(roleOf({ kind: 'app', role: 'connector' }), 'connector');
  assert.equal(roleOf({ kind: 'theme', csp: { script: ['https://a.test'] } }), undefined);
});
