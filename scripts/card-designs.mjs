import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const CARD_DESIGNS = ['outlined', 'filled', 'elevated'];
export const CARD_COLORS = ['primary', 'secondary', 'tertiary'];

function bodies(css, name, prefix = '') {
  const found = [];
  const re = new RegExp(`${prefix}\\.${name}(?![\\w-])[^{};]*\\{([^{}]*)\\}`, 'g');
  for (const m of css.matchAll(re)) found.push(m[1]);
  return found;
}

export function cardDesignProblems(css) {
  const problems = [];
  if (!bodies(css, 'mo-block-carousel').some((b) => /overflow-x\s*:\s*(auto|scroll)/.test(b)))
    problems.push('the Carousel block (.mo-block-carousel) does not scroll sideways (no overflow-x: auto)');
  for (const design of CARD_DESIGNS) {
    if (!bodies(css, `mo-is-${design}`, '(?::where\\()?\\.mo-card\\)?').some((b) => /(^|[;\s])background(-color)?\s*:/.test(b)))
      problems.push(`the card design "${design}" (.mo-card.mo-is-${design}) has no background`);
  }
  for (const color of CARD_COLORS) {
    if (
      !bodies(css, `mo-block-cards__${color}`).some((b) =>
        /--mo-comp-filled-card-container-color\s*:|(^|[;\s])background(-color)?\s*:/.test(b),
      )
    )
      problems.push(`the filled card color "${color}" (.mo-block-cards__${color}) has no surface`);
  }
  return problems;
}

export function cssIn(folder) {
  const out = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith('.css')) out.push(readFileSync(path, 'utf8'));
      else if (name.endsWith('.html'))
        for (const m of readFileSync(path, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) out.push(m[1]);
    }
  };
  walk(folder);
  return out.join('\n');
}
