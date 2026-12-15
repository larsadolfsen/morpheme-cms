import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export const declarations = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return e.name === 'node_modules' || e.name.startsWith('.') ? [] : declarations(join(dir, e.name));
    return e.isFile() && e.name.endsWith('.d.mts') ? [join(dir, e.name)] : [];
  });
