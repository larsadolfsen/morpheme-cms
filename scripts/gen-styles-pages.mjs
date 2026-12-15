// Writes docs/styles/<style>.md: every --mo-sys- token of one style that the base theme sets or that the package reads, with its Material 3
// role and its value in the base theme, so the Styles pages on morpheme.dev can't drift from the theme (skill `docs`). A token read but not
// set is marked Missing. Its value is the base theme's default, as gen-token-registry.mjs finds it, and the colors are the
// standard colors a new site has, in light and dark mode.
// Run: node scripts/gen-styles-pages.mjs (writes the pages); `--check` fails if they are out of date (npm run check:styles-pages).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';
import { ORIGINS, declarations, standardColors } from './gen-token-registry.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

/** @type {{ file: string, title: string, summary: string, sets: string[], prefix: string, own?: string, m3: string, example: string, after?: string }[]} */
const STYLES = [
  {
    file: 'color',
    title: 'Color',
    summary: "The color tokens: each of Material 3's color roles, with the color a new site has in light and dark mode",
    sets: ['md.sys.color'],
    prefix: '--mo-sys-color-',
    m3: 'https://m3.material.io/styles/color/roles',
    after: `## Browser interface

The browser's own bars take the site's colors. The site writes two \`theme-color\` meta elements, one for \`prefers-color-scheme: light\` with the \`surface\` color of the light scheme and one for dark with the \`surface\` of the dark scheme, and updates both when a visitor changes the color scheme.

`,
    example: '.notice {\n  background-color: var(--mo-sys-color-primary-container);\n  color: var(--mo-sys-color-on-primary-container);\n}',
  },
  {
    file: 'elevation',
    title: 'Elevation',
    summary: 'The elevation tokens: the levels a surface can lift above the page, with their values in the base theme',
    sets: ['md.sys.elevation'],
    prefix: '--mo-sys-elevation-',
    m3: 'https://m3.material.io/styles/elevation/overview',
    example: '.notice {\n  box-shadow: var(--mo-sys-elevation-level1-shadow);\n}',
  },
  {
    file: 'motion',
    title: 'Motion',
    summary: 'The motion tokens: the springs that time every movement, with their values in the base theme',
    sets: ['md.sys.motion'],
    prefix: '--mo-sys-motion-',
    m3: 'https://m3.material.io/styles/motion/overview',
    after: `## Scroll effects

A writer chooses a block's scroll effect in the editor, with \`scrollEffect\` on the block. Without it, the block has none. \`breakpoints\` can set another from a larger window up, like none at compact and parallax from expanded.

| \`scrollEffect\` | What the visitor sees |
| :--- | :--- |
| \`None\` | The block sits still while the page scrolls |
| \`Reveal\` | The block fades in and rises a little, once, as it reaches the window. It uses \`--mo-sys-motion-spring-slow-spatial\` |
| \`Parallax\` | The block's image moves slower than the page, by at most a few percent of its height, so the block seems to sit behind the text. Only \`transform\` moves |

- **Scroll-driven:** each effect uses CSS scroll-driven animation, \`animation-timeline: view()\`, where the browser has it. Elsewhere \`Reveal\` runs once when the block is seen, and \`Parallax\` doesn't move
- **Reduced motion:** with \`prefers-reduced-motion: reduce\`, every block shows at once with no effect. A site's calm motion scheme turns them off the same way
- **Without JavaScript:** a block is always visible, so a reader that doesn't run scripts still sees all of it
- **Reading progress:** the header can show a thin bar at its lower edge that fills as the page scrolls, with the header's \`readingProgress\` set to \`true\`. It's a linear [progress indicator](../components/progress-indicator/overview.md) driven by \`animation-timeline: scroll()\`, and the page's own heading, not the bar, tells a screen reader where the visitor is
- **Already built in components:** a [carousel](../components/carousel/overview.md)'s items change shape as they scroll past, and a [dialog](../components/dialog/overview.md)'s header lifts with an elevation as its content scrolls under it. Both follow the same rules

A block that reveals, as JSON in the \`data\` column of its row:

\`\`\`json
{
  "@type": "ItemList",
  "@id": "b2k7",
  "componentType": "FilledCard",
  "scrollEffect": "Reveal",
  "breakpoints": { "expanded": { "scrollEffect": "Parallax" } }
}
\`\`\`

## Page transitions

Going from one page of the site to another, the old page fades into the new one as a cross-document view transition, in CSS only, with \`@view-transition { navigation: auto }\`. It lasts \`--mo-sys-motion-spring-default-effects-duration\`, doesn't run on the first visit, and is off with \`prefers-reduced-motion: reduce\`. A browser without it shows the next page at once.

`,
    example: '.notice {\n  transition: opacity var(--mo-sys-motion-spring-fast-effects);\n}',
  },
  {
    file: 'shape',
    title: 'Shape',
    summary: 'The shape tokens: the corner sizes of every component, with their values in the base theme',
    sets: ['md.sys.shape'],
    prefix: '--mo-sys-shape-',
    m3: 'https://m3.material.io/styles/shape/overview',
    example: '.notice {\n  border-radius: var(--mo-sys-shape-corner-medium);\n}',
  },
  {
    file: 'spacing',
    title: 'Spacing',
    summary: 'The spacing tokens: the steps of space between and inside components, with their values in the base theme',
    sets: ['md.sys.measurement'],
    prefix: '--mo-sys-measurement-',
    own: '--mo-ref-space-',
    m3: 'https://m3.material.io/foundations/layout/understanding-layout/spacing',
    example: '.notice {\n  padding: var(--mo-ref-space-200);\n}',
  },
  {
    file: 'typography',
    title: 'Typography',
    summary: "The typography tokens: each style of Material 3's type scale, with its font, size, and weight in the base theme",
    sets: ['md.sys.typescale', 'md.sys.typescale.emphasized'],
    prefix: '--mo-sys-typescale-',
    m3: 'https://m3.material.io/styles/typography/overview',
    after: `## Line breaks

Headlines, titles, and labels use \`text-wrap: balance\`, so a heading that wraps gets lines of nearly equal length and no single word alone on the last line. Body text keeps the browser's default wrapping.

`,
    example:
      '.notice {\n  font-family: var(--mo-sys-typescale-body-large-font);\n  font-size: var(--mo-sys-typescale-body-large-size);\n  line-height: var(--mo-sys-typescale-body-large-line-height);\n}',
  },
];

const cssName = (token) => `--mo-${token.slice('md.'.length).replaceAll('.', '-')}`;

/** Material 3's tokens of a style, by CSS name, with their group as the role; a composite token (a whole type style) has no CSS name. */
function m3Tokens(sets) {
  const out = new Map();
  for (const set of sets) {
    const { tokens } = JSON.parse(readFileSync(join(root, 'scripts/m3-tokens', `${set}.json`), 'utf8'));
    for (const t of tokens) if (!['typography', 'composite'].includes(t.value?.unit)) out.set(cssName(t.token), t.group ?? '');
  }
  return out;
}

/** The base theme's value of a token: the first token folder's `:root` declaration. */
function baseValue(found, name) {
  const byOrigin = found[name];
  if (!byOrigin) return undefined;
  const origin = ORIGINS.find((o) => byOrigin[o]?.some((d) => d.rootRule));
  return origin && byOrigin[origin].find((d) => d.rootRule).value;
}

const cell = (v) =>
  v === undefined ? 'Missing' : v === null ? 'Its fallback where it is read' : `\`${v.replaceAll('|', '\\|').replace(/\s+/g, ' ')}\``;

/** Every token the package's code reads with `var()`, outside its tests: `true` when one reading has no fallback. */
function readTokens() {
  const files = execFileSync('git', ['ls-files', 'theme', 'src', 'lib', 'defaults'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((f) => /\.(css|tsx?|mjs|astro)$/.test(f) && !/\.test\./.test(f));
  const out = new Map();
  for (const f of files)
    for (const m of readFileSync(join(root, f), 'utf8').matchAll(/var\((--mo-[a-z0-9-]*[a-z0-9])\s*([,)])/g))
      out.set(m[1], out.get(m[1]) || m[2] === ')');
  return out;
}

/** A token's value: the base theme's, else null when every reading has a fallback, else undefined (missing). */
const valueOf = (found, read, name) => baseValue(found, name) ?? (read.get(name) === false ? null : undefined);

/** The Markdown of one Styles page. */
function page(style, found, colors, read) {
  const m3 = m3Tokens(style.sets);
  const ours = (n) => n.startsWith(style.prefix) || (style.own && n.startsWith(style.own));
  const color = style.file === 'color';
  const set = (n) => n in found || (color && n.slice(style.prefix.length) in colors.light);
  const names = new Set([...m3.keys(), ...Object.keys(found), ...read.keys()].filter((n) => ours(n) && (set(n) || read.has(n))));
  const rows = [...names]
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((name) => {
      const role = m3.has(name) ? m3.get(name) || style.title : "Morpheme's choice";
      if (color) {
        const r = name.slice(style.prefix.length);
        return `| \`${name}\` | ${role} | ${cell(colors.light[r] ?? valueOf(found, read, name))} | ${cell(colors.dark[r] ?? valueOf(found, read, name))} |`;
      }
      return `| \`${name}\` | ${role} | ${cell(valueOf(found, read, name))} |`;
    });
  const head = color
    ? '| Token | Role | Light | Dark |\n| :--- | :--- | :--- | :--- |'
    : '| Token | Role | Base theme |\n| :--- | :--- | :--- |';
  const where = color
    ? "A site's colors come from one source color, chosen in the editor. The values below are the colors a new site has."
    : "A theme changes a value in its `styles/global.css`. A token it doesn't set keeps the base theme's value below.";
  const missing = rows.filter((r) => r.includes('| Missing |')).length;
  return `# ${style.title}

${style.summary}

A component reads the tokens by name, so it fits every theme:

\`\`\`css
${style.example}
\`\`\`

## Tokens

${where} A token marked "Morpheme's choice" is one of Morpheme's own.

${head}
${rows.join('\n')}

${style.after ?? ''}## Read more

- [Design tokens](../foundations/design-tokens.md), for how each \`--mo-\` token is named
- [Themes](../develop/themes.md), for how a theme changes a token
- [${style.title}](${style.m3}) in Material 3, for how to use the style

## What's missing

${missing ? `- A value in the base theme for ${missing === 1 ? 'the token' : `the ${missing} tokens`} marked Missing. The base theme gives a value to every token it reads.` : 'None.'}

## Open questions

None.

<!-- Generated by scripts/gen-styles-pages.mjs from the theme's token files. Don't edit: run npm run gen:styles-pages. -->
`;
}

const check = process.argv.includes('--check');
const found = declarations();
const colors = await standardColors();
const read = readTokens();
const options = { ...(await prettier.resolveConfig(join(root, 'docs/styles/color.md'))), parser: 'markdown' };
const stale = [];
mkdirSync(join(root, 'docs/styles'), { recursive: true });
for (const style of STYLES) {
  const file = join(root, 'docs/styles', `${style.file}.md`);
  const text = await prettier.format(page(style, found, colors, read), options);
  if (check) {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) stale.push(`docs/styles/${style.file}.md is out of date`);
  } else writeFileSync(file, text);
}
if (stale.length > 0) {
  console.error(stale.join('\n') + '\nRun: npm run gen:styles-pages');
  process.exit(1);
}
console.log(`${check ? 'check:styles-pages' : 'gen-styles-pages'}: ${STYLES.length} pages ${check ? 'up to date' : 'written'}.`);
