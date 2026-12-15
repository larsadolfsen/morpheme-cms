import { readFileSync, writeFileSync } from 'node:fs';
import { TIMES_FILE, parseUnitLines, shardLoads, suggestShards } from './screens/support/balance.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at >= 0 ? args[at + 1] : fallback;
};
const files = args.filter((a, i) => !a.startsWith('--') && !['--from', '--target'].includes(args[i - 1]));
if (!files.length) {
  console.error('Give the log file of each screens shard: node scripts/refresh-unit-times.mjs shard1.txt shard2.txt ...');
  process.exit(1);
}
const times = new Map();
for (const file of files) for (const [name, s] of parseUnitLines(readFileSync(file, 'utf8'))) times.set(name, s);
if (!times.size) {
  console.error('No line "unit <n> <name>: <s> s" in these files; nothing written.');
  process.exit(1);
}
const seconds = Object.fromEntries([...times].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
writeFileSync(TIMES_FILE, `${JSON.stringify({ measured: option('--from', 'a full run of the screens check'), seconds }, null, 2)}\n`);
const names = [...times.keys()];
const total = [...times.values()].reduce((a, b) => a + b, 0);
const target = Number(option('--target', 240));
console.log(`${names.length} units, ${total} s in all, written to scripts/screens/unit-times.json.`);
console.log(`For ${target} s per shard: ${suggestShards(names, times, target)} shards.`);
for (const n of [4, 6, 8, 10, 12]) console.log(`${n} shards: ${shardLoads(names, n, times).map(Math.round).join(' ')} s`);
