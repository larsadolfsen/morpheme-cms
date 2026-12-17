import test from 'node:test';
import assert from 'node:assert/strict';
import { htmlFragment } from './html-fragment.mjs';

test('a link on its own line stays a link, not a paragraph', () => {
  assert.equal(
    htmlFragment('<a class="mo-button mo-is-filled" href="/buy/pro/">Buy Pro</a>'),
    '<a class="mo-button mo-is-filled" href="/buy/pro/">Buy Pro</a>',
  );
});

test('blank lines inside do not end it, and the same rules as any text apply', () => {
  const html = htmlFragment(
    '<a class="mo-button" href="/a/">A</a>\n\n<a class="mo-button" href="javascript:x()" onclick="x()">B</a>\n\n<script>x()</script>',
  );
  assert.doesNotMatch(html, /<p>|script|onclick|javascript/);
  assert.match(html, /<a class="mo-button" href="\/a\/">A<\/a>\n\n<a class="mo-button">B<\/a>/);
});
