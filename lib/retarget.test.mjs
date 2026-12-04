// Tests for lib/retarget.mjs. Run: node --test lib/retarget.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retargetLink } from './retarget.mjs';

test('Markdown, HTML, JSON and the site domain, with a #part or ?query kept', () => {
  const text = '[a](/old/) <a href="/old/#top">b</a> {"href":"/old/"} &quot;/old/?p=2&quot; "https://site.test/old/"';
  assert.equal(
    retargetLink(text, '/old/', '/new/', 'site.test'),
    '[a](/new/) <a href="/new/#top">b</a> {"href":"/new/"} &quot;/new/?p=2&quot; "https://site.test/new/"',
  );
});

test('not an address under it, and an empty domain never matches everywhere', () => {
  assert.equal(retargetLink('"/old/x/"', '/old/', '/new/'), '"/old/x/"');
  assert.equal(retargetLink('x/old/ "/old/"', '/old/', '/new/', ''), 'x/old/ "/new/"');
});
