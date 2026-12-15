import { readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MATERIAL_ALL = 'virtual:material-symbols';
export const MATERIAL_SSR = 'virtual:material-symbols-ssr';

const PREFIX = '/node_modules/@material-symbols/svg-400/outlined/';

export function materialFiles(dir) {
  const base = dir instanceof URL ? dir : pathToFileURL(`${String(dir).replace(/[\/]+$/, '')}/`);
  const files = {};
  for (const name of readdirSync(base).sort()) if (name.endsWith('.svg')) files[PREFIX + name] = readFileSync(new URL(name, base), 'utf8');
  return files;
}

const outlined = () => new URL(`node_modules/@material-symbols/svg-400/outlined/`, pathToFileURL(`${process.cwd()}/`));

export function materialModule() {
  return `export default ${JSON.stringify(materialFiles(outlined()))};`;
}

export function materialSsrModule(ssr) {
  return ssr ? materialModule() : 'export default {};';
}
