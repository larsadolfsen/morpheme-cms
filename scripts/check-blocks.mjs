import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
import { m3Components } from './allowed.mjs';
import { specifiers } from './check-imports.mjs';
import { added } from './check-known-shrink.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));
const KNOWN = 'scripts/blocks.known.json';
const DOCS = 'scripts/blocks.docs.json';
const CODE = /\.(tsx?|jsx?|mjs|astro)$/;
const TEST = /\.test\.[a-z]+$/;
const CONTROL = /(?:<|createElement\(\s*['"])(button|input|select|textarea|form|dialog)(?=['"\s/>])/g;
const CONTROL_CLASS =
  /\b((?:button|iconButton|buttonGroup|splitButton|fab|extendedFab|toolbar|checkbox|switch|radioButton|radioGroup|textField\w*|slider|dialog\w*|bottomSheet\w*|sideSheet\w*)Class)\(/g;
const PLACEMENT = /^(--mo-comp-.+|margin(-.+)?|grid(-.+)?|order|align-self|justify-self|place-self|flex(-.+)?)$/;
const INPUT_EVENTS = /^(click|dblclick|contextmenu|key\w+|pointer\w+|mouse\w+|touch\w+)$/;

export const walk = (root, dir) =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
        e.isDirectory()
          ? e.name === 'node_modules' || e.name === 'fixtures'
            ? []
            : walk(root, `${dir}/${e.name}`)
          : TEST.test(e.name)
            ? []
            : [`${dir}/${e.name}`],
      )
    : [];
export const folders = (root, dir) =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir), { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : [];
const read = (root, file) => readFileSync(join(root, file), 'utf8');
const source = (root, file) =>
  read(root, file)
    .replace(/(?<![^\s{}();,>])\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
const matches = (text, re) => [...text.matchAll(re)];

/** The names of the blocks: each folder of theme/blocks, and each folder of src/standard that defines a block. @param {string} root */
export function blockNames(root) {
  const defined = folders(root, 'src/standard').filter((n) => existsSync(join(root, `src/standard/${n}/index.tsx`)));
  return [...new Set([...folders(root, 'theme/blocks'), ...defined])].sort();
}

const appBlockFiles = (root) => folders(root, 'demo/src/apps').flatMap((a) => walk(root, `demo/src/apps/${a}/blocks`));
const siteBlockFiles = (root) => [...walk(root, 'theme/blocks'), ...blockNames(root).flatMap((n) => walk(root, `src/standard/${n}`))];

function scripts(root) {
  const found = [];
  const blockFiles = [...siteBlockFiles(root), ...appBlockFiles(root)].filter((f) => CODE.test(f));
  const written = new Set();
  for (const file of blockFiles) {
    const text = source(root, file);
    if (/(^|\/)script\.(ts|js|mjs)$/.test(file) || /<script\b/.test(text)) found.push(`${file}: has a script`);
    for (const [, event] of matches(text, /addEventListener\(\s*['"]([\w:-]+)['"]/g))
      if (INPUT_EVENTS.test(event)) found.push(`${file}: listens for ${event}`);
    for (const [, event] of matches(text, /\bon(Click|DoubleClick|ContextMenu|Key[A-Z]\w*|Pointer\w+|Mouse\w+|Touch\w+)=\{/g))
      found.push(`${file}: listens for ${event.toLowerCase()}`);
    for (const [, name] of matches(text, /\s(data-[a-z][\w-]*)(?=[\s=/>])/g)) written.add(name);
  }
  for (const file of [...walk(root, 'theme/layouts'), ...walk(root, 'theme/templates')].filter((f) => CODE.test(f))) {
    for (const [, name] of matches(source(root, file), /querySelector(?:All)?(?:<[^>]*>)?\(\s*['"`][^'"`]*\[(data-[\w-]+)/g))
      if (written.has(name)) found.push(`${file}: runs a block's [${name}]`);
  }
  return found;
}

function controls(root) {
  const found = [];
  const files = [
    ...siteBlockFiles(root),
    ...walk(root, 'theme/components'),
    ...walk(root, 'theme/layouts'),
    ...walk(root, 'theme/templates'),
    ...walk(root, 'demo/src/apps'),
    ...walk(root, 'src/editor/blocks'),
  ].filter((f) => CODE.test(f));
  for (const file of files) {
    const text = source(root, file);
    for (const [, tag] of matches(text, CONTROL)) found.push(`${file}: <${tag}>`);
    for (const [, helper] of matches(text, CONTROL_CLASS)) found.push(`${file}: ${helper}()`);
  }
  return found;
}

/** The class names of Morpheme's components: each block name of a component stylesheet, and Material 3's components. @param {string} root */
function componentClasses(root) {
  const names = new Set(m3Components.map((n) => `mo-${n}`));
  for (const file of walk(root, 'theme/styles/ui').filter((f) => f.endsWith('.css')))
    for (const [, name] of matches(source(root, file), /\.(mo-[a-z0-9]+(?:-[a-z0-9]+)*)/g))
      if (!/^mo-(is|has|block)(-|$)/.test(name)) names.add(name);
  return names;
}

const lastCompound = (nodes) => nodes.slice(nodes.findLastIndex((n) => n.type === 'combinator') + 1);
const classesOn = (compound) =>
  compound.flatMap((n) => {
    if (n.type === 'class') return [n.value];
    if (n.type === 'pseudo' && /^:(is|where)$/.test(n.value)) return n.nodes.flatMap((s) => classesOn(lastCompound(s.nodes)));
    return [];
  });

function handsOff(root) {
  const components = componentClasses(root);
  const found = [];
  const isBlockSheet = (f) => f.startsWith('theme/styles/blocks/') || f.startsWith('demo/src/apps/');
  const files = [...walk(root, 'theme/styles'), ...appBlockFiles(root)].filter(
    (f) => f.endsWith('.css') && !f.startsWith('theme/styles/tokens/') && !f.startsWith('theme/styles/ui/'),
  );
  for (const file of files) {
    postcss.parse(read(root, file)).walkRules((rule) => {
      if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
      let onlyPlaces = true;
      rule.walkDecls((d) => {
        if (!PLACEMENT.test(d.prop)) onlyPlaces = false;
      });
      for (const selector of rule.selectors) {
        if (!isBlockSheet(file) && !selector.includes('.mo-block-')) continue;
        let inside = false;
        selectorParser((ast) => {
          const compounds = ast.first.split((n) => n.type === 'combinator');
          ast.walkClasses((c) => {
            const [name, part] = c.value.split('__');
            if (part && components.has(name)) inside = true;
          });
          const isComponent = (c) => components.has(c.split('--')[0]);
          const subject = classesOn(compounds.at(-1));
          const within = !subject.length && compounds.slice(0, -1).some((c) => classesOn(c).some(isComponent));
          if (!onlyPlaces && (subject.some(isComponent) || within)) inside = true;
        }).processSync(selector);
        if (inside) found.push(`${file}: ${selector.replace(/\s+/g, ' ')}`);
      }
    });
  }
  return found;
}

const blockOf = (path, blocks) => {
  const m = /^(?:theme\/blocks|src\/standard|src\/editor\/blocks|demo\/src\/apps\/[\w-]+\/blocks)\/([\w-]+)\//.exec(path);
  return m && (path.startsWith('src/editor/') || path.startsWith('demo/') || blocks.includes(m[1])) ? m[1] : null;
};
const resolve = (spec, from) =>
  spec.startsWith('.')
    ? posix.join(dirname(from), spec)
    : spec.replace(/^@theme\//, 'theme/').replace(/^@morphemecms\/cms\/(?=(theme|src)\/)/, '');

function direction(root) {
  const blocks = blockNames(root);
  const found = [];
  const names = blocks.join('|');
  const componentFiles = ['theme/ui', 'theme/behaviors', 'theme/styles/ui', 'src/editor/components']
    .flatMap((d) => walk(root, d))
    .filter((f) => CODE.test(f) || f.endsWith('.css'));
  for (const file of componentFiles) {
    const text = source(root, file);
    for (const [name] of matches(text, new RegExp(`mo-block-[a-z]+(?:-[a-z]+)*|data-(?:${names})[\\w-]*-block`, 'g')))
      found.push(`${file}: names ${name}`);
    for (const { spec } of CODE.test(file) ? specifiers(read(root, file), file) : []) {
      const to = resolve(spec, file);
      if (to.startsWith('theme/blocks/') || blockOf(`${to}/`, blocks)) found.push(`${file}: imports ${spec}`);
    }
  }
  const blockFiles = [
    ...walk(root, 'theme/blocks'),
    ...walk(root, 'src/standard'),
    ...walk(root, 'src/editor/blocks'),
    ...appBlockFiles(root),
  ];
  for (const file of blockFiles.filter((f) => CODE.test(f))) {
    const own = blockOf(file, blocks) ?? (/^theme\/blocks\/[^/]+$/.test(file) ? 'part' : null);
    if (!own) continue;
    for (const { spec } of specifiers(read(root, file), file)) {
      const other = blockOf(`${resolve(spec, file)}/`, blocks);
      if (other && other !== own) found.push(`${file}: imports ${spec}`);
    }
  }
  return found;
}

const unique = (list) => [...new Set(list)].sort();
const productFiles = (root) =>
  ['theme', 'src', 'site', 'lib', 'pages', 'defaults', 'worker']
    .flatMap((d) => walk(root, d))
    .concat(existsSync(join(root, 'astro.mjs')) ? ['astro.mjs'] : [])
    .filter((f) => CODE.test(f) || /\.(css|json)$/.test(f));
const readsData = (f) => !f.startsWith('src/') || f.startsWith('src/standard/');
const docPages = (root) => walk(root, 'docs').filter((f) => f.endsWith('.md'));
const BOUND = '(?:(?:-|__|--)[a-z0-9]+)*';

function docs(root) {
  const files = productFiles(root).map((f) => [f, source(root, f)]);
  const all = files.map(([, t]) => t).join('\n');
  const classes = new Set(matches(all, new RegExp(`(?<![\\w-])mo-[a-z0-9]+${BOUND}`, 'g')).map((m) => m[0]));
  const blockClasses = new Set([...classes].map((c) => c.split(/__|--/)[0]));
  const used = new Set(matches(all, /var\(\s*(--mo-[\w-]+)|['"`](--mo-[\w-]+)['"`]/g).map((m) => m[1] ?? m[2]));
  const defined = new Set(matches(all, /(--mo-(?:sys|ref)-[\w-]+)\s*:/g).map((m) => m[1]));
  const data = files.filter(([f]) => readsData(f) && !f.endsWith('.json'));
  const words = new Set(data.flatMap(([, t]) => matches(t, /[A-Za-z_][\w-]*/g).map((m) => m[0])));
  const pages = docPages(root).map((f) => [f, read(root, f)]);
  const text = pages.map(([, t]) => t).join('\n');

  const classNames = matches(text, new RegExp(`(?<![\\w-])mo-[a-z0-9]+${BOUND}(?![\\w-]|\\.(?:md|json|mjs|css)\\b|[<{*])`, 'g'))
    .map((m) => m[0])
    .filter((n) => !classes.has(n) && !(n.startsWith('mo-block-') && !blockClasses.has(n.split(/__|--/)[0])));
  const tokens = matches(text, /(?<![\w-])--mo-(?:comp|sys|ref)-[a-z0-9]+(?:-[a-z0-9]+)*(?![\w-]|[<{*])/g)
    .map((m) => m[0])
    .filter((n) => !used.has(n) && !defined.has(n));
  const settings = pages
    .filter(([f]) => /^docs\/(components|develop\/blocks)\/[\w-]+\/data\.md$/.test(f))
    .flatMap(([f, t]) =>
      matches(t, /^\|\s*`([A-Za-z][\w-]*)`\s*\|/gm)
        .map((m) => m[1])
        .filter((n) => !words.has(n))
        .map((n) => `${f}: ${n}`),
    );
  return { 'docs-class': unique(classNames), 'docs-token': unique(tokens), 'docs-setting': unique(settings) };
}

/** Every case the block tests find in a tree, by test. @param {string} root @returns {Record<string, string[]>} */
export function casesOf(root) {
  return {
    script: scripts(root).sort(),
    control: controls(root).sort(),
    'hands-off': handsOff(root).sort(),
    direction: direction(root).sort(),
    ...docs(root),
  };
}

const RULES = {
  script: 'A block has no script of its own and listens for no click or key: a component or behavior does it (docs/develop/layers.md).',
  control: 'A block, a site part or an app writes no button, field, form or dialog of its own: it uses the component.',
  'hands-off': "A block's styles place components and set their tokens: they never change a component's inside.",
  direction: 'A component names no block, and a block imports no block.',
  'docs-class': 'A class the docs name exists in code.',
  'docs-token': 'A theme value the docs name is read by code.',
  'docs-setting': 'A setting a data page names exists in code.',
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = casesOf(here);
  if (process.argv.includes('--write')) {
    for (const [file, docsLists] of [
      [KNOWN, false],
      [DOCS, true],
    ]) {
      const lists = Object.fromEntries(Object.entries(found).filter(([key]) => key.startsWith('docs-') === docsLists));
      writeFileSync(join(here, file), `${JSON.stringify(lists, null, 2)}\n`);
    }
    console.log(`check:blocks: wrote ${KNOWN} and ${DOCS}.`);
    process.exit(0);
  }
  const known = { ...JSON.parse(read(here, KNOWN)), ...JSON.parse(read(here, DOCS)) };
  const fresh = added(known, found);
  const gone = added(found, known);
  for (const key of Object.keys(RULES)) {
    const cases = fresh.filter((e) => e.startsWith(`${key}: `));
    if (cases.length) console.error(`\n${RULES[key]}\n${cases.map((e) => `  ${e}`).join('\n')}`);
    if (cases.length && key.startsWith('docs-')) console.error(`  Docs written before the code: add the line to ${DOCS}.`);
  }
  if (gone.length) console.error(`\nFixed: remove these lines from ${KNOWN} or ${DOCS}.\n${gone.map((e) => `  ${e}`).join('\n')}`);
  if (fresh.length || gone.length) {
    console.error(`\ncheck:blocks failed: ${fresh.length} new, ${gone.length} fixed.`);
    process.exit(1);
  }
  const count = Object.values(found).reduce((n, list) => n + list.length, 0);
  console.log(`check:blocks: no new case; ${count} known cases are left.`);
}
