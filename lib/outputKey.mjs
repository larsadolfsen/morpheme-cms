import { createHash } from 'node:crypto';

export const KEY_VERSION = 1;

const hash = (data) => createHash('sha256').update(data).digest('hex');

/**
 * @param {{ files?: Array<{ path: string, content: string | Uint8Array }>, values?: Record<string, string | number | boolean | null> }} inputs
 * `files`: every file the output is made from, with its path in the repository and its bytes; `values`: everything else it depends on
 * (the Node version, a build option).
 * @returns {string} 64 hex characters. The same inputs in any order give the same key; any change to a path, to a byte, to a value, or a
 * file added or left out gives another.
 */
export function outputKey({ files = [], values = {} }) {
  const seen = new Set();
  const lines = files.map(({ path, content }) => {
    const name = path.replace(/\\/g, '/');
    if (seen.has(name)) throw new Error(`outputKey: the file ${name} is listed twice`);
    seen.add(name);
    return `file ${JSON.stringify(name)} ${hash(content)}`;
  });
  lines.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const names = Object.keys(values).sort();
  for (const name of names) lines.push(`value ${JSON.stringify(name)} ${JSON.stringify(values[name])}`);
  return hash(`morpheme-output-key ${KEY_VERSION}\n${lines.join('\n')}\n`);
}
