import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import prettier from 'prettier';
import { loadM3Names } from './check-m3-names.mjs';
import { customTypeRoles, m3TypeRoles } from './allowed.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const SCOPE = /^(theme|src|pages|defaults|starter|demo|site|lib)\//;
const SOURCE = /\.(css|astro|tsx?|mjs)$/;
const PROSE = /^src\/i18n\//;
const TYPE_PROPS = /^(font-size|line-height|font-weight|letter-spacing|font)$/;
const CAMEL = { fontSize: 'font-size', lineHeight: 'line-height', fontWeight: 'font-weight', letterSpacing: 'letter-spacing' };
const KEYWORD = /^(inherit|initial|unset|revert|revert-layer)$/;
const ROLES = new Set([...m3TypeRoles, ...customTypeRoles]);
const SCALE_TOKEN = /^--mo-sys-typescale-(?:emphasized-)?([a-z]+-(?:large|medium|small))(?:-(?:size|line-height|weight|tracking|font))?$/;
const TYPE_SUFFIX = /-(font|tracking|weight|line-height|leading|letter-spacing)$/;

/** Whether a token name is on the type scale: a token of a role of the scale, or an M3 component token that holds a text value. @param {string} name @param {Set<string>} m3Tokens @param {Set<string>} typeTokens */
const isScaleToken = (name, m3Tokens, typeTokens) => {
  const m = SCALE_TOKEN.exec(name);
  return m ? ROLES.has(m[1]) && m3Tokens.has(name) : /^--mo-comp-/.test(name) && typeTokens.has(name);
};

/**
 * Whether a value for a type property comes from the type scale: a keyword, or one `var()` of a scale token, whose fallback does too.
 * @param {string} value @param {Set<string>} m3Tokens @param {Set<string>} typeTokens
 * @returns {boolean}
 */
export function fromScale(value, m3Tokens, typeTokens) {
  const v = value.replace(/\s*!important\s*$/, '').trim();
  if (KEYWORD.test(v)) return true;
  const m = /^var\(\s*(--[a-z0-9-]+)\s*(?:,([\s\S]*))?\)$/.exec(v);
  if (!m || !isScaleToken(m[1], m3Tokens, typeTokens)) return false;
  return m[2] === undefined || fromScale(m[2], m3Tokens, typeTokens);
}

/** The type declarations of one source file: `{ line, prop, value }`. Stylesheets are parsed, other sources are read for `font-size: …` and `fontSize: …`. @param {string} file @param {string} text */
export function typeDeclarations(file, text) {
  const out = [];
  if (file.endsWith('.css')) {
    postcss.parse(text, { from: file }).walkDecls((d) => {
      if (TYPE_PROPS.test(d.prop) || d.prop.startsWith('--mo-')) out.push({ line: d.source.start.line, prop: d.prop, value: d.value });
    });
    return out;
  }
  const line = (i) => text.slice(0, i).split('\n').length;
  for (const m of text.matchAll(/(?<![\w-])(font-size|line-height|font-weight|letter-spacing)\s*:\s*([^;{}'"`\n]+)/g))
    out.push({ line: line(m.index), prop: m[1], value: m[2] });
  for (const m of text.matchAll(/(?<![\w-])(fontSize|lineHeight|fontWeight|letterSpacing)\s*:\s*([^,}\n]+)/g))
    if (/^['"`\d-]|^var\(/.test(m[2].trim()))
      out.push({ line: line(m.index), prop: CAMEL[m[1]], value: m[2].replace(/^(['"`])(.*)\1$/, '$2') });
  for (const m of text.matchAll(/['"]?(--mo-[a-z0-9-]+)['"]?\s*:\s*([^;{}'"`\n]+)/g))
    out.push({ line: line(m.index), prop: m[1], value: m[2] });
  return out;
}

/**
 * What is not the type scale in one file: a type property set to anything but a scale token, a type token of a component that is not M3's or holds a value off the scale,
 * a type scale token or `mo-typescale-*` class of a role M3 does not have.
 * @param {string} file @param {string} text @param {Set<string>} m3Tokens @param {Set<string>} typeTokens the M3 tokens that hold a text value
 * @returns {{ line: number, text: string, what: string }[]}
 */
export function typeProblems(file, text, m3Tokens, typeTokens) {
  const found = [];
  const decls = typeDeclarations(file, text);
  const usedAsType = new Set();
  for (const d of decls)
    if (TYPE_PROPS.test(d.prop)) for (const m of d.value.matchAll(/var\(\s*(--mo-comp-[a-z0-9-]+)/g)) usedAsType.add(m[1]);
  for (const d of decls) {
    const at = `${d.prop}: ${d.value.trim().replace(/\s+/g, ' ')}`;
    if (TYPE_PROPS.test(d.prop)) {
      if (!fromScale(d.value, m3Tokens, typeTokens))
        found.push({
          line: d.line,
          text: at,
          what: 'a text style off the type scale: use a role of the scale (mo-typescale-* class or --mo-sys-typescale-<role>-*)',
        });
    } else if (/^--mo-comp-/.test(d.prop) && (TYPE_SUFFIX.test(d.prop) || usedAsType.has(d.prop) || typeTokens.has(d.prop))) {
      if (!m3Tokens.has(d.prop))
        found.push({
          line: d.line,
          text: at,
          what: "a type token of a component that is not M3's: the component takes a role of the scale",
        });
      else if (!fromScale(d.value, m3Tokens, typeTokens))
        found.push({ line: d.line, text: at, what: "an M3 component's type token with a value off the type scale" });
    } else if (/^--mo-sys-typescale-/.test(d.prop) && !isScaleToken(d.prop, m3Tokens, typeTokens)) {
      found.push({ line: d.line, text: at, what: "a type scale token that is not M3's" });
    }
  }
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of stripped.matchAll(/--mo-sys-typescale-[a-z0-9-]*[a-z0-9]/g)) {
    const at = stripped.slice(0, m.index).split('\n').length;
    if (!isScaleToken(m[0], m3Tokens, typeTokens) && !found.some((f) => f.line === at))
      found.push({ line: at, text: m[0], what: "a type scale token that is not M3's" });
  }
  for (const m of stripped.matchAll(/(?<![\w-])mo-typescale-([a-z0-9-]+)(?![\w-])/g))
    if (!m[1].endsWith('-') && !ROLES.has(m[1].replace(/^emphasized-/, '')))
      found.push({ line: stripped.slice(0, m.index).split('\n').length, text: m[0], what: 'a type class of a role M3 does not have' });
  return found;
}

const KNOWN = new URL('./type-scale.known.json', import.meta.url);

/** The problems of the tracked sources: `{ file, line, what, text }`. @param {string} [base] */
export function findAll(base = root) {
  const { tokens: m3Tokens, typeTokens } = loadM3Names();
  const files = execSync('git ls-files -co --exclude-standard', { cwd: base, encoding: 'utf8' })
    .trim()
    .split('\n')
    .filter(
      (f) =>
        existsSync(base + f) &&
        SCOPE.test(f) &&
        SOURCE.test(f) &&
        !/\.test\.[a-z]+$/.test(f) &&
        !f.includes('/fixtures/') &&
        !PROSE.test(f),
    );
  return files.flatMap((file) => typeProblems(file, readFileSync(base + file, 'utf8'), m3Tokens, typeTokens).map((p) => ({ file, ...p })));
}

/**
 * The problems that the known list does not cover. The list holds the text styles that were off the scale when the check began, per file; each entry covers one occurrence, so a fixed one
 * makes room for nothing new.
 * @param {{ file: string, text: string }[]} found @param {Record<string, string[]>} known
 */
export function newProblems(found, known) {
  const left = new Map(Object.entries(known).map(([file, texts]) => [file, [...texts]]));
  return found.filter((p) => {
    const texts = left.get(p.file) ?? [];
    const i = texts.indexOf(p.text);
    if (i < 0) return true;
    texts.splice(i, 1);
    return false;
  });
}

/** The known list of what `found` holds. @param {{ file: string, text: string }[]} found */
export function knownOf(found) {
  const out = {};
  for (const p of found) (out[p.file] ??= []).push(p.text);
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = findAll();
  if (process.argv.includes('--write-known')) {
    const file = fileURLToPath(KNOWN);
    writeFileSync(file, await prettier.format(JSON.stringify(knownOf(found)), { ...(await prettier.resolveConfig(file)), filepath: file }));
    console.log(`check:type-scale: ${found.length} text styles off the scale written to scripts/type-scale.known.json.`);
  } else {
    const known = JSON.parse(readFileSync(KNOWN, 'utf8'));
    const fresh = newProblems(found, known);
    if (fresh.length) {
      console.error(
        `check:type-scale failed (${fresh.length}):\n${fresh.map((p) => `${p.file}:${p.line}: ${p.what} (${p.text})`).join('\n')}`,
      );
      process.exit(1);
    }
    console.log(
      `check:type-scale: no new text style off the type scale (${found.length} known ones are in scripts/type-scale.known.json, to be moved to the scale).`,
    );
  }
}
