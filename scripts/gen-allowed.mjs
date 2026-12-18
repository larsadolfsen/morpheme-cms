import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import { FAMILIES, loadM3Names } from './check-m3-names.mjs';

const FILE = fileURLToPath(new URL('./allowed.mjs', import.meta.url));
const ROLES = /^--mo-sys-typescale-([a-z]+-(?:large|medium|small))-size$/;

/** What Material 3's token files say: the components and the type scale roles. */
export function fromM3() {
  const { tokens, sets } = loadM3Names();
  const roles = [...tokens].map((t) => ROLES.exec(t)?.[1]).filter(Boolean);
  return {
    m3Components: [...new Set([...sets, ...Object.keys(FAMILIES)])].sort(),
    m3TypeRoles: [...new Set(roles)].sort(),
  };
}

const list = (name, values) => `export const ${name} = ${JSON.stringify(values)};`;
const pattern = (name) => new RegExp(`export const ${name} = \\[[^\\]]*\\];`);

/** The file with its two generated lists replaced. @param {string} text */
export async function generated(text) {
  const m3 = fromM3();
  let out = text;
  for (const name of Object.keys(m3)) out = out.replace(pattern(name), list(name, m3[name]));
  return prettier.format(out, { ...(await prettier.resolveConfig(FILE)), filepath: FILE });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = readFileSync(FILE, 'utf8');
  const next = await generated(text);
  if (process.argv.includes('--check')) {
    if (next !== text) {
      console.error(
        'check:allowed: the M3 lists of scripts/allowed.mjs differ from the M3 token files (node scripts/gen-allowed.mjs writes them; the owner approves the change).',
      );
      process.exit(1);
    }
    console.log('check:allowed: the M3 lists of scripts/allowed.mjs match the M3 token files.');
  } else writeFileSync(FILE, next);
}
