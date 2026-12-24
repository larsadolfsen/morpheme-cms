import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imageLoadingScript, withImageLoading } from './imageLoading.mjs';
import { scriptHashes } from './csp.mjs';

const framed = '<html><head></head><body><span class="mo-image-frame"><img src="/a.webp"></span></body></html>';

test('a page with an image frame gets the script once, at the end of its body, and the policy allows it by its hash', () => {
  const out = withImageLoading(framed, imageLoadingScript());
  assert.ok(out.endsWith(`<script>${imageLoadingScript()}</script></body></html>`));
  assert.equal(withImageLoading(out, imageLoadingScript()), out);
  assert.equal(scriptHashes(out).length, 1);
});

test('a page without a frame is left as it is', () => {
  const html = '<html><body><p>x</p></body></html>';
  assert.equal(withImageLoading(html, imageLoadingScript()), html);
});
