import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { outputKey } from '../lib/outputKey.mjs';

export const NOT_INPUTS = ['docs/', '.claude/', '.agents/', '.changeset/'];

/** @param {string} path a tracked file, relative to the repository root */
export const isBuildInput = (path) => !NOT_INPUTS.some((prefix) => path.startsWith(prefix));

/**
 * @param {string} root the repository root
 * @param {string} [node] the Node version the build runs with
 */
export function buildKey(root, node = process.versions.node) {
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 1 << 28 })
    .toString()
    .split('\0')
    .filter(Boolean);
  const files = tracked.filter(isBuildInput).map((path) => ({ path, content: readFileSync(`${root}/${path}`) }));
  return outputKey({ files, values: { node: node.split('.')[0], platform: process.platform, arch: process.arch } });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`key=${buildKey(fileURLToPath(new URL('../', import.meta.url)))}`);
}
