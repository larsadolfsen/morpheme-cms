import { test } from 'node:test';
import assert from 'node:assert/strict';
import { outsideHosts } from './cspSources.mjs';
import { CATEGORIES, SUBCATEGORIES, LEGACY_CATEGORIES, categoryOf, roleOf } from './storeCategories.mjs';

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

test('every legacy id maps to a main category, and its subcategory is listed for it', () => {
  for (const { category, subcategory } of Object.values(LEGACY_CATEGORIES)) {
    assert.ok(CATEGORIES.includes(category));
    if (subcategory) assert.ok(SUBCATEGORIES[category].includes(subcategory));
  }
});

test('keeps a main category', () => {
  for (const id of CATEGORIES) assert.deepEqual(categoryOf(id), { category: id });
});

test('maps a legacy id to its new one', () => {
  assert.deepEqual(categoryOf('newsletter'), { category: 'email' });
  assert.deepEqual(categoryOf('payment'), { category: 'payments' });
  assert.deepEqual(categoryOf('design'), { category: 'appearance' });
});

test('maps the old types redirects and links to subcategories of seo', () => {
  assert.deepEqual(categoryOf('redirects'), { category: 'seo', subcategory: 'redirects' });
  assert.deepEqual(categoryOf('links'), { category: 'seo', subcategory: 'links' });
  assert.deepEqual(categoryOf('seo', 'redirects'), { category: 'seo', subcategory: 'redirects' });
  assert.deepEqual(categoryOf('seo', 'links'), { category: 'seo', subcategory: 'links' });
  assert.deepEqual(categoryOf('redirects', 'links'), { category: 'seo', subcategory: 'links' });
  assert.deepEqual(categoryOf('seo'), { category: 'seo' });
});

test('drops the old ids content and connectors, and unknown ids', () => {
  assert.deepEqual(categoryOf('content'), {});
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
  assert.deepEqual(categoryOf('payment', 'cards'), { category: 'payments' });
  assert.deepEqual(categoryOf(undefined, 'sitemap'), {});
});

test('keeps a subcategory listed for its own category', () => {
  const lists = { seo: ['sitemap'], payments: ['cards', 'invoices'] };
  assert.deepEqual(categoryOf('seo', 'sitemap', lists), { category: 'seo', subcategory: 'sitemap' });
  assert.deepEqual(categoryOf('payment', 'cards', lists), { category: 'payments', subcategory: 'cards' });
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

test('roleOf: an app that reaches a server outside the site is a connector, any other a plugin, a theme neither', () => {
  for (const outside of [
    { mcp: { server: 'https://mcp.example.com/mcp' } },
    { hosts: ['api.example.com'] },
    { csp: { script: ['https://assets.example.com'] } },
    { csp: { 'connect-src': ["'self'", 'https:'] } },
    { csp: { 'img-src': ['*'] } },
    { needs: { loads: ['assets.example.com'], sends: [] } },
    { needs: { loads: [], sends: ['example.com'] } },
    { needs: { loads: [], sends: [], hosts: ['api.example.com'] } },
  ]) {
    assert.equal(roleOf({ kind: 'app', ...outside }), 'connector', JSON.stringify(outside));
    assert.equal(roleOf({ kind: 'theme', ...outside }), undefined);
  }
  for (const inside of [
    {},
    { hosts: [] },
    { csp: { script: ["'self'"], img: ['data:', 'blob:'] } },
    { needs: { loads: ["'self'"], sends: [] } },
  ])
    assert.equal(roleOf({ kind: 'app', ...inside }), 'plugin', JSON.stringify(inside));
});

test('roleOf: what an app says it is changes nothing', () => {
  assert.equal(roleOf({ kind: 'app', role: 'plugin', hosts: ['api.example.com'] }), 'connector');
  assert.equal(roleOf({ kind: 'app', role: 'connector', category: 'connectors' }), 'plugin');
});

test('outsideHosts: every host a page loads from or sends to, whatever directive lists it, and no keyword', () => {
  const csp = {
    img: ["'self'", 'data:', 'https://b.example.com'],
    'media-src': ['https://a.example.com'],
    'form-action': ['https://c.example.com'],
  };
  assert.deepEqual(outsideHosts(csp), { loads: ['a.example.com', 'b.example.com'], sends: ['c.example.com'] });
});
