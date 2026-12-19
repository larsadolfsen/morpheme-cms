import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const fallback = (css) => css.match(/@media \(scripting: none\) \{\s*\.mo-tooltip__anchor:is\(:hover, :focus-within\) > \.mo-tooltip/);

test('a tooltip opens from :hover alone only where scripting is off, never by a class the editor page lacks', () => {
  const css = read(new URL('./ui/tooltip.css', import.meta.url));
  assert.ok(fallback(css), 'the :hover fallback sits inside @media (scripting: none)');
  assert.doesNotMatch(css, /\.mo-js/);
});
