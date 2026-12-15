import { mkdirSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';

export const buildOutDir = (root, label) => {
  const parent = join(root, '.astro', 'check-out');
  mkdirSync(parent, { recursive: true });
  return mkdtempSync(join(parent, `${label}-`));
};
