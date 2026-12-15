import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import postcss from 'postcss';

const root = fileURLToPath(new URL('..', import.meta.url));
export const ORIGINS = ['base', 'ui', 'blocks', 'lists', 'cards', 'type', 'material'];
const TOKENS = 'theme/styles/tokens';
const PLAIN = /^--mo-ref-breakpoint-/;

/** The CSS type a literal default has, with the value to write as `initial-value`: `{ syntax, value }`, or null when the token is not registered. @param {string} v */
export function typeOf(v) {
  const s = v.trim();
  if (
    /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/]+\)|hsla?\([\d\s.,%/deg]+\)|color-mix\(in srgb, (#[0-9a-f]{3,8}|[a-z]+)( [\d.]+%)?, (#[0-9a-f]{3,8}|[a-z]+)( [\d.]+%)?\))$/i.test(
      s,
    )
  )
    return { syntax: '<color>', value: s };
  let m = /^(-?[\d.]+)(px|rem)$/.exec(s);
  if (m) return { syntax: '<length>', value: `${trim(m[2] === 'rem' ? Number(m[1]) * 16 : Number(m[1]))}px` };
  if (s === '0') return null;
  m = /^(-?[\d.]+)(ms|s)$/.exec(s);
  if (m) return { syntax: '<time>', value: s };
  if (/^-?[\d.]+$/.test(s)) return { syntax: '<number>', value: s };
  return null;
}
const trim = (n) => String(Math.round(n * 1e4) / 1e4);

/** Whether a declaration written anywhere fits a syntax; a `var()`, a function or a keyword that every property accepts is left to the browser. @param {string} syntax @param {string} v */
export function fits(syntax, v) {
  const s = v.trim();
  if (/^(inherit|initial|unset|revert|revert-layer)$/.test(s) || /var\(|calc\(|min\(|max\(|clamp\(|env\(/.test(s)) return true;
  const t = typeOf(s);
  return t !== null && t.syntax === syntax;
}

/** Whether a value uses a unit that depends on the element it is read on (em, ex, ch, lh, %, vw, vh …). @param {string} v */
export const relative = (v) =>
  /\d(em|ex|ch|cap|ic|lh|rlh|vw|vh|vmin|vmax|vi|vb|cq\w+)\b/.test(v) || /\d%/.test(v) || /currentcolor/i.test(v);

function cssFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) out.push(...cssFiles(p));
    else if (p.endsWith('.css') && f.name !== 'registry.css') out.push(p);
  }
  return out;
}

export function declarations() {
  const found = {};
  for (const o of ORIGINS) {
    for (const file of cssFiles(join(root, TOKENS, o))) {
      postcss.parse(readFileSync(file, 'utf8')).walkDecls(/^--mo-(sys|ref|comp-block)-/, (d) => {
        const p = d.parent;
        const rootRule =
          p.type === 'rule' && p.parent.type === 'root' && p.selectors.some((s) => /^(:where\(:root\)|:root)$/.test(s.trim()));
        ((found[d.prop] ??= {})[o] ??= []).push({ value: d.value.trim(), rootRule });
      });
    }
  }
  return found;
}

function written(names) {
  const files = execFileSync('git', ['ls-files', 'theme', 'src', 'lib', 'site', 'pages', 'defaults', 'demo', 'starter'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  })
    .split('\n')
    .filter((f) => /\.(css|tsx?|mjs|astro)$/.test(f) && !/\.test\./.test(f));
  const all = {};
  for (const f of files) {
    const text = readFileSync(join(root, f), 'utf8');
    for (const m of text.matchAll(/(--mo-(?:sys|ref|comp-block)-[a-z0-9-]+)\s*:\s*([^;}\n]+)/g))
      if (names.has(m[1])) (all[m[1]] ??= []).push(m[2].trim());
  }
  return all;
}

export async function standardColors() {
  const out = join(tmpdir(), `morpheme-colors-${process.pid}.mjs`);
  const { build } = await import('esbuild');
  await build({
    entryPoints: [join(root, 'defaults/colors.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: out,
    logLevel: 'error',
  });
  return (await import(pathToFileURL(out).href)).defaultColors;
}

export async function registry() {
  const found = declarations();
  const written_ = written(new Set(Object.keys(found)));
  const colors = (await standardColors()).light;
  const byOrigin = Object.fromEntries(ORIGINS.map((o) => [o, []]));
  for (const [name, byO] of Object.entries(found)) {
    if (PLAIN.test(name)) continue;
    const origin = ORIGINS.find((o) => byO[o]);
    const roots = byO[origin].filter((d) => d.rootRule);
    if (roots.length !== 1 || relative(roots[0].value)) continue;
    const t = typeOf(roots[0].value);
    if (!t) continue;
    if (!(written_[name] ?? []).every((v) => relative(v) || fits(t.syntax, v))) continue;
    byOrigin[origin].push({ name, ...t });
  }
  for (const [role, value] of Object.entries(colors)) {
    const name = `--mo-sys-color-${role}`;
    if (!byOrigin.base.some((x) => x.name === name)) byOrigin.base.push({ name, syntax: '<color>', value });
  }
  for (const o of ORIGINS) byOrigin[o].sort((a, b) => a.name.localeCompare(b.name));
  return byOrigin;
}

const HEAD = `/* Generated by scripts/gen-token-registry.mjs, do not edit (docs/theme-token-files.md, "Registered tokens"). Each token is registered with its type and its default, so a
   value that does not fit the type (a theme's \`banana\` for a colour) is dropped and the default stays. */\n`;

/** The text of one origin's registry.css. @param {{ name: string, syntax: string, value: string }[]} rows */
export function registryCss(rows) {
  return (
    HEAD + rows.map((r) => `@property ${r.name} {\n  syntax: '${r.syntax}';\n  inherits: true;\n  initial-value: ${r.value};\n}\n`).join('')
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const byOrigin = await registry();
  const stale = [];
  let total = 0;
  for (const o of ORIGINS) {
    const rows = byOrigin[o];
    const file = join(root, TOKENS, o, 'registry.css');
    if (rows.length === 0) {
      if (existsSync(file)) stale.push(`${TOKENS}/${o}/registry.css has no token any more: delete it`);
      continue;
    }
    total += rows.length;
    const text = registryCss(rows);
    if (check) {
      if (!existsSync(file) || readFileSync(file, 'utf8') !== text) stale.push(`${TOKENS}/${o}/registry.css is out of date`);
    } else {
      mkdirSync(join(root, TOKENS, o), { recursive: true });
      writeFileSync(file, text);
    }
  }
  if (stale.length > 0) {
    console.error(stale.join('\n') + '\nRun: node scripts/gen-token-registry.mjs, then prettier.');
    process.exit(1);
  }
  console.log(
    `${check ? 'check:token-registry' : 'gen-token-registry'}: ${total} tokens registered in ${ORIGINS.filter((o) => byOrigin[o].length).join(', ')}.`,
  );
}
