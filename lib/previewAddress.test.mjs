// Tests for lib/previewAddress.mjs. Run: node --test lib/previewAddress.test.mjs
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { inPreview, PREVIEW } from './previewAddress.mjs';

describe('inPreview', () => {
  test('a new version of a page; the overview and other pages are none', () => {
    assert.equal(PREVIEW, '/new/');
    assert.equal(inPreview('/new/about/'), true);
    assert.equal(inPreview('/new/'), false);
    assert.equal(inPreview('/about/'), false);
    assert.equal(inPreview('/newsletter/'), false);
  });
});
