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
const SCREENS = 'scripts/screens.known.json';
const listOf = (key) => (key.startsWith('docs-') ? DOCS : key === 'screen' ? SCREENS : KNOWN);
const CODE = /\.(tsx?|jsx?|mjs|astro)$/;
const TEST = /\.test\.[a-z]+$/;
const CONTROL = /(?:<|createElement\(\s*['"])(button|input|select|textarea|form|dialog)(?=['"\s/>])/g;
const CONTROL_CLASS =
  /\b((?:button|iconButton|buttonGroup|splitButton|fab|extendedFab|toolbar|checkbox|switch|radioButton|radioGroup|textField\w*|slider|dialog\w*|bottomSheet\w*|sideSheet\w*)Class)\(/g;
const SVG = /<svg(?=[\s/>])|createElement(?:NS\([^,)]*,|\()\s*['"`]svg['"`]|data:image\/svg\+xml/g;
const SVG_FILE = /\.svg(\?|$)/i;
const PLACEMENT = /^(--mo-comp-.+|margin(-.+)?|grid(-.+)?|order|align-self|justify-self|place-self|flex(-.+)?)$/;
const APP_PLACEMENT = /^(--mo-.+|((min|max)-)?(width|height|inline-size|block-size)|position|inset(-.+)?|top|right|bottom|left|z-index)$/;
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
    .replace(/(?<![^\s{}();,>])\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');
const matches = (text, re) => [...text.matchAll(re)];

/** The names of the blocks: each folder of theme/blocks, and each folder of src/standard that defines a block. @param {string} root */
export function blockNames(root) {
  const defined = folders(root, 'src/standard').filter((n) => existsSync(join(root, `src/standard/${n}/index.tsx`)));
  return [...new Set([...folders(root, 'theme/blocks'), ...defined])].sort();
}

const DEMO_APPS = 'demo/src/apps';
const appBlockFiles = (root) => folders(root, DEMO_APPS).flatMap((a) => walk(root, `${DEMO_APPS}/${a}/blocks`));
const siteBlockFiles = (root) => [...walk(root, 'theme/blocks'), ...blockNames(root).flatMap((n) => walk(root, `src/standard/${n}`))];

function scriptsIn(root, files) {
  const found = [];
  for (const file of files) {
    const text = source(root, file);
    if (/(^|\/)script\.(ts|js|mjs)$/.test(file) || /<script\b/.test(text)) found.push(`${file}: has a script`);
    for (const [, event] of matches(text, /addEventListener\(\s*['"]([\w:-]+)['"]/g))
      if (INPUT_EVENTS.test(event)) found.push(`${file}: listens for ${event}`);
    for (const [, event] of matches(text, /\bon(Click|DoubleClick|ContextMenu|Key[A-Z]\w*|Pointer\w+|Mouse\w+|Touch\w+)=\{/g))
      found.push(`${file}: listens for ${event.toLowerCase()}`);
  }
  return found;
}

function scripts(root) {
  const blockFiles = [...siteBlockFiles(root), ...appBlockFiles(root)].filter((f) => CODE.test(f));
  const found = scriptsIn(root, blockFiles);
  const written = new Set(blockFiles.flatMap((f) => matches(source(root, f), /\s(data-[a-z][\w-]*)(?=[\s=/>])/g).map((m) => m[1])));
  for (const file of [...walk(root, 'theme/layouts'), ...walk(root, 'theme/templates')].filter((f) => CODE.test(f))) {
    for (const [, name] of matches(source(root, file), /querySelector(?:All)?(?:<[^>]*>)?\(\s*['"`][^'"`]*\[(data-[\w-]+)/g))
      if (written.has(name)) found.push(`${file}: runs a block's [${name}]`);
  }
  return found;
}

function controlsIn(root, files) {
  const found = [];
  for (const file of files) {
    const text = source(root, file);
    for (const [, tag] of matches(text, CONTROL)) found.push(`${file}: <${tag}>`);
    for (const [, helper] of matches(text, CONTROL_CLASS)) found.push(`${file}: ${helper}()`);
  }
  return found;
}

function controls(root) {
  const files = [
    ...siteBlockFiles(root),
    ...walk(root, 'theme/components'),
    ...walk(root, 'theme/layouts'),
    ...walk(root, 'theme/templates'),
    ...walk(root, DEMO_APPS),
    ...walk(root, 'src/editor/blocks'),
  ].filter((f) => CODE.test(f));
  return controlsIn(root, files);
}

function svgsIn(root, files) {
  const found = [];
  for (const file of files) {
    if (SVG_FILE.test(file)) found.push(`${file}: an SVG file`);
    if (!CODE.test(file)) continue;
    for (const [drawn] of matches(source(root, file), SVG)) found.push(`${file}: ${drawn.startsWith('data:') ? drawn : '<svg>'}`);
    for (const { spec } of specifiers(read(root, file), file)) if (SVG_FILE.test(spec)) found.push(`${file}: ${spec}`);
  }
  return found;
}

const svgs = (root) => svgsIn(root, [...siteBlockFiles(root), ...appBlockFiles(root), ...walk(root, 'src/editor/blocks')]);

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

const ruleAbove = (node) => {
  let at = node.parent;
  while (at && at.type !== 'rule') at = at.parent;
  return at;
};
const fullSelectors = (rule) => {
  const above = ruleAbove(rule);
  if (!above) return rule.selectors;
  return fullSelectors(above).flatMap((outer) =>
    rule.selectors.map((s) => (s.includes('&') ? s.replaceAll('&', () => outer) : `${outer} ${s}`)),
  );
};

function insideIn(sheets, components, places = (prop) => PLACEMENT.test(prop)) {
  const found = [];
  for (const [file, tree] of sheets) {
    tree.walkRules((rule) => {
      if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
      const own = [];
      rule.walkDecls((d) => {
        if (ruleAbove(d) === rule) own.push(d.prop);
      });
      if (!own.length) return;
      const onlyPlaces = own.every(places);
      for (const selector of fullSelectors(rule)) {
        if (file.startsWith('theme/') && !file.startsWith('theme/styles/blocks/') && !selector.includes('.mo-block-')) continue;
        let inside = false;
        selectorParser((ast) => {
          const compounds = ast.first.split((n) => n.type === 'combinator');
          const isComponent = (c) => components.has(c.split(/__|--/)[0]);
          const subject = classesOn(compounds.at(-1));
          if (subject.some((c) => c.includes('__') && isComponent(c))) inside = true;
          const besideRoot = (compound, classes) =>
            compound.at(-1).type === 'combinator' &&
            /[+~]/.test(compound.at(-1).value) &&
            classes.some(isComponent) &&
            !classes.some((c) => c.includes('__'));
          const nearest =
            compounds.map((c) => [c, classesOn(c)]).findLast(([c, classes]) => classes.length && !besideRoot(c, classes))?.[1] ?? [];
          if (!onlyPlaces && nearest.some(isComponent)) inside = true;
        }).processSync(selector);
        if (inside) found.push(`${file}: ${selector.replace(/\s+/g, ' ')}`);
      }
    });
  }
  return found;
}

function handsOff(root) {
  const files = [...walk(root, 'theme/styles'), ...walk(root, DEMO_APPS)].filter(
    (f) => f.endsWith('.css') && !f.startsWith('theme/styles/tokens/') && !f.startsWith('theme/styles/ui/'),
  );
  return insideIn(
    files.map((f) => [f, postcss.parse(read(root, f))]),
    componentClasses(root),
  );
}

const blockOf = (root, path, blocks) => {
  const app = /^(?:demo\/)?src\/apps\/([\w-]+)\/blocks\/([\w-]+)\//.exec(path);
  if (app) return existsSync(join(root, app[0])) ? `${app[1]}/${app[2]}` : null;
  const m = /^(?:theme\/blocks|src\/standard|src\/editor\/blocks)\/([\w-]+)\//.exec(path);
  return m && (path.startsWith('src/editor/') || blocks.includes(m[1])) ? m[1] : null;
};
const resolve = (spec, from) =>
  spec.startsWith('.')
    ? posix.join(dirname(from), spec)
    : spec
        .replace(/^@(theme|saturn)\//, 'theme/')
        .replace(/^\/(?=src\/)/, '')
        .replace(/^@morphemecms\/cms\/(?=(theme|src)\/)/, '');

function importsIn(root, files, blocks) {
  const found = [];
  for (const file of files) {
    const own = blockOf(root, file, blocks) ?? (/^theme\/blocks\/[^/]+$/.test(file) ? 'part' : null);
    if (!own) continue;
    const text = read(root, file);
    for (const { spec } of specifiers(text, file)) {
      const other = blockOf(root, `${resolve(spec, file)}/`, blocks);
      if (other && other !== own) found.push(`${file}: imports ${spec}`);
    }
    for (const [, list] of matches(text, /import\.meta\.glob(?:<[^(]*>)?\(\s*(\[[^\]]*\]|['"`][^'"`]*['"`])/g))
      for (const [, spec] of matches(list, /['"`]([^'"`]*)['"`]/g)) {
        const [, app, block] =
          /^(?:demo\/)?(?:src\/apps\/([^/]+)\/blocks|theme\/blocks|src\/standard)\/([^/]+)\//.exec(resolve(spec, file)) ?? [];
        if (block && (app ? `${app}/${block}` : block) !== own) found.push(`${file}: imports ${spec}`);
      }
  }
  return found;
}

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
      if (to.startsWith('theme/blocks/') || blockOf(root, `${to}/`, blocks)) found.push(`${file}: imports ${spec}`);
    }
  }
  const blockFiles = [
    ...walk(root, 'theme/blocks'),
    ...walk(root, 'src/standard'),
    ...walk(root, 'src/editor/blocks'),
    ...appBlockFiles(root),
  ];
  const code = blockFiles.filter((f) => CODE.test(f));
  return [...found, ...importsIn(root, code, blocks)];
}

const unique = (list) => [...new Set(list)].sort();
const NOT_A_SCREEN = /^src\/(standard\/|editor\/(components|blocks|shell)\/|ui\.tsx$)/;
const classesIn = (root, dir) =>
  walk(root, dir)
    .filter((f) => f.endsWith('.css'))
    .flatMap((f) => matches(source(root, f), /\.([a-zA-Z][\w-]*)(?=[^{}]*\{)/g).map((m) => m[1]));

function screens(root) {
  const shared = new Set(classesIn(root, 'theme/styles'));
  const own = new Set(classesIn(root, 'src').filter((c) => !shared.has(c)));
  const files = walk(root, 'src').filter((f) => CODE.test(f) && !NOT_A_SCREEN.test(f));
  return files
    .flatMap((file) => {
      const text = source(root, file);
      const names = matches(text, /(?<![\w-])[a-zA-Z][\w-]*[\w]/g).map((m) => m[0]);
      const styles = matches(text, /\sstyle=[{"']/g).map(() => `${file}: has a style of its own`);
      return [...unique(names.filter((n) => n.startsWith('mo-editor-') || own.has(n))).map((n) => `${file}: ${n}`), ...styles];
    })
    .sort();
}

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
    svg: svgs(root).sort(),
    screen: screens(root),
    ...docs(root),
  };
}

const RULES = {
  script: 'A block has no script of its own and listens for no click or key: a component or behavior does it (docs/develop/layers.md).',
  control: 'A block, a site part or an app writes no button, field, form or dialog of its own: it uses the component.',
  'hands-off': "A block's styles place components and set their tokens: they never change a component's inside.",
  direction: 'A component names no block, and a block imports no block.',
  svg: 'A block has no SVG of its own: it names its icon, and the icon component cleans and draws it.',
  screen:
    'An editor screen has no CSS or class of its own: the look comes from a component, and the space between parts from the layout (docs/develop/layers.md).',
  'docs-class': 'A class the docs name exists in code.',
  'docs-token': 'A theme value the docs name is read by code.',
  'docs-setting': 'A setting a data page names exists in code.',
};

const BLOCK_GUIDE = 'docs/develop/blocks.md, "Build from components"';

/**
 * What `check:content` refuses in the blocks of a site's apps: a script, a control of the block's own, a rule on the inside of a component,
 * an import of another block, and an SVG in the code or the folder, also in a theme's blocks. One line each, for every app and theme.
 * @param {string} [root] the site
 * @returns {string[]}
 */
export function siteProblems(root = process.cwd()) {
  const apps = folders(root, 'src/apps').map((id) => `src/apps/${id}`);
  const blockFiles = apps.flatMap((app) => walk(root, `${app}/blocks`));
  const code = blockFiles.filter((f) => CODE.test(f));
  const themeFiles = folders(root, 'src/themes').flatMap((id) => walk(root, `src/themes/${id}/blocks`));
  const css = apps.flatMap((app) => walk(root, app)).filter((f) => f.endsWith('.css'));
  const sheets = [];
  const broken = [];
  for (const file of css) {
    try {
      sheets.push([file, postcss.parse(read(root, file))]);
    } catch (e) {
      broken.push(`${file}:${e.line}: ${e.reason}.`);
    }
  }
  const places = (prop) => PLACEMENT.test(prop) || APP_PLACEMENT.test(prop);
  const say = (found, rule) => found.map((line) => `${line}. ${rule} (${BLOCK_GUIDE}).`);
  return [
    ...broken,
    ...say(scriptsIn(root, code), 'A block has no script and listens for no click or key: a component does it'),
    ...say(controlsIn(root, code), 'A block makes no button, field, form or dialog of its own: use the component'),
    ...say(
      insideIn(sheets, componentClasses(here), places),
      "An app's CSS never changes the inside of a component: set the component's token",
    ),
    ...say(importsIn(root, code, blockNames(here)), 'A block imports no other block: use the same component in both'),
    ...say(svgsIn(root, [...blockFiles, ...themeFiles]), 'A block has no SVG of its own: name the icon and use the icon component'),
  ];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const found = casesOf(here);
  if (process.argv.includes('--write')) {
    for (const file of [KNOWN, SCREENS, DOCS]) {
      const lists = Object.fromEntries(Object.entries(found).filter(([key]) => listOf(key) === file));
      writeFileSync(join(here, file), `${JSON.stringify(lists, null, 2)}\n`);
    }
    console.log(`check:blocks: wrote ${KNOWN}, ${SCREENS} and ${DOCS}.`);
    process.exit(0);
  }
  const known = Object.assign({}, ...[KNOWN, SCREENS, DOCS].map((file) => JSON.parse(read(here, file))));
  const fresh = added(known, found);
  const gone = added(found, known);
  for (const key of Object.keys(RULES)) {
    const cases = fresh.filter((e) => e.startsWith(`${key}: `));
    if (cases.length) console.error(`\n${RULES[key]}\n${cases.map((e) => `  ${e}`).join('\n')}`);
    if (cases.length && key.startsWith('docs-')) console.error(`  Docs written before the code: add the line to ${DOCS}.`);
  }
  if (gone.length)
    console.error(`\nFixed: remove these lines from ${KNOWN}, ${SCREENS} or ${DOCS}.\n${gone.map((e) => `  ${e}`).join('\n')}`);
  if (fresh.length || gone.length) {
    console.error(`\ncheck:blocks failed: ${fresh.length} new, ${gone.length} fixed.`);
    process.exit(1);
  }
  const count = Object.values(found).reduce((n, list) => n + list.length, 0);
  console.log(`check:blocks: no new case; ${count} known cases are left.`);
}
