import { readFileSync, readdirSync } from 'node:fs';
import {
  AREAS_ARG,
  LIST_ONLY,
  ONLY,
  SHARD,
  SHARDS,
  browser,
  fallbackIcon,
  fallbackOn,
  opened,
  problems,
  server,
} from './screens/support/context.mjs';
import { coreSite } from './screens/support/shared.mjs';
import { AREAS, CORE_UNITS } from './screens/support/areas.mjs';
import { assignShards, readTimes } from './screens/support/balance.mjs';

const areaDir = new URL('./screens/', import.meta.url);
const files = readdirSync(areaDir)
  .filter((f) => f.endsWith('.mjs'))
  .sort();
const units = [];
let area = '';
const unit = (name, run) => units.push({ name, run, area });
for (const file of files) {
  area = file.replace(/\.mjs$/, '');
  (await import(new URL(file, areaDir).href)).register(unit);
}

const frozen = new Map(
  readFileSync(new URL('order.txt', areaDir), 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((name, i) => [name, i]),
);
const place = (u) => frozen.get(u.name) ?? Infinity;
units.sort((a, b) => (place(a) === place(b) ? 0 : place(a) < place(b) ? -1 : 1));

function selectedUnits() {
  if (AREAS_ARG === null || AREAS_ARG === 'all') return null;
  const wanted = AREAS_ARG === 'none' ? [] : AREAS_ARG.split(',');
  const known = new Set(units.map((u) => u.name));
  const bad = [...wanted.filter((a) => !AREAS.includes(a)), ...CORE_UNITS.filter((n) => !known.has(n))];
  if (!AREAS_ARG || bad.length) {
    console.log(`The selection "${AREAS_ARG}" cannot be read (${bad.join(', ') || 'empty'}): every unit runs.`);
    return null;
  }
  const keep = new Set(units.filter((u) => CORE_UNITS.includes(u.name) || wanted.includes(u.area)));
  console.log(`Selection: core set and ${wanted.length ? wanted.join(', ') : 'no area'}: ${keep.size} of ${units.length} units.`);
  return keep;
}
const selected = selectedUnits();

const chosen = units.filter((u) => !selected || selected.has(u));
const times = readTimes();
const dealt = assignShards(
  chosen.map((u) => u.name),
  SHARDS,
  times,
);
const shardOf = new Map(chosen.map((u, i) => [u, dealt[i]]));
if (SHARDS > 1)
  console.log(times ? 'Units dealt to the shards by their measured time.' : 'No unit times: units dealt to the shards by number.');
const numbers = new Map(units.map((u, i) => [u, i]));
for (const u of chosen) {
  const { name, run } = u;
  const number = numbers.get(u);
  if (ONLY ? name !== ONLY : shardOf.get(u) !== SHARD - 1) continue;
  if (LIST_ONLY) {
    console.log(`UNIT ${number} ${name}`);
    continue;
  }
  const started = Date.now();
  await run();
  console.log(`unit ${number} ${name}: ${Math.round((Date.now() - started) / 1000)} s`);
}

await browser?.close();
server.close();
if (coreSite) (await coreSite).server.close();
for (const [name, places] of fallbackOn) {
  const shown = [...places].slice(0, 3).join(', ');
  console.log(`${shown}${places.size > 3 ? ` and ${places.size - 3} more places` : ''}: ${fallbackIcon(name)}`);
}
if (problems.length) {
  console.error(`${problems.length} errors in the editor or on the site:\n${[...new Set(problems)].join('\n')}`);
  process.exit(1);
}
console.log(`${opened.size} screens in the editor open without errors, on a phone and on a computer, and all icons exist.`);
