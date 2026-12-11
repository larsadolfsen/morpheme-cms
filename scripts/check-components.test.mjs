import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findProblems } from './check-components.mjs';

const skill = readFileSync(new URL('../.claude/skills/material-3/SKILL.md', import.meta.url), 'utf8');

function site(pages) {
  const base = mkdtempSync(join(tmpdir(), 'components-'));
  mkdirSync(join(base, '.claude/skills/material-3'), { recursive: true });
  writeFileSync(join(base, '.claude/skills/material-3/SKILL.md'), skill);
  for (const page of pages) {
    mkdirSync(join(base, 'docs/components', page.split('/')[0]), { recursive: true });
    writeFileSync(join(base, 'docs/components', page), '# Page\n');
  }
  return base;
}

test('a Material 3 component with its tabs and variants passes', () => {
  assert.deepEqual(findProblems(site(['card/overview.md', 'card/specs.md', 'card/outlined.md', 'list/expressive.md'])), []);
});

test('a component or a variant that is not in the table fails', () => {
  assert.deepEqual(findProblems(site(['table/overview.md', 'card/price.md'])).sort(), [
    'docs/components/card/price.md',
    'docs/components/table/',
  ]);
});
