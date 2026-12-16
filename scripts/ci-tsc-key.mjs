import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { outputKey } from '../lib/outputKey.mjs';

export const TSC_INPUTS = ['tsconfig.types.json', 'package.json', 'package-lock.json'];

/**
 * @param {string} root the repository root
 * @param {{ typescript?: string, node?: string }} [now] the TypeScript version and Node version in use (read from the checkout by default)
 */
export function tscKey(root, { typescript, node = process.versions.node } = {}) {
  const version = typescript ?? JSON.parse(readFileSync(`${root}/node_modules/typescript/package.json`, 'utf8')).version;
  const files = TSC_INPUTS.map((path) => ({ path, content: readFileSync(`${root}/${path}`) }));
  return outputKey({ files, values: { typescript: version, node: node.split('.')[0], platform: process.platform, arch: process.arch } });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`key=${tscKey(fileURLToPath(new URL('../', import.meta.url)))}`);
}
