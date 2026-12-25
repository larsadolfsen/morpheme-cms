import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { cmsDeclared } from '../site/appCss.mjs';
import { SCOPED_CSS_FROM_API, collectNames } from '../lib/appCss.mjs';

const here = fileURLToPath(new URL('..', import.meta.url));
const PAGE_RULE = /(^|[\s,>+~(])(:root|html|body)(?![\w-])/i;

const STRING = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g;
const TYPE_PROP = /^(font|font-(family|size|weight|stretch|width|variation-settings)|line-height|letter-spacing)$/;
const TOKEN = /^--mo-(sys|ref|comp)-/;
const TYPE_TOKEN = /typescale|typeface|-(font|weight|line-height|tracking|text-size)$/;
const TYPE_FREE =
  /(var|calc|min|max|clamp)\(|(?<![\w.])100%|(?<![\w.])0(px|r?em)?(?![\w.])|(?<![\w-])(inherit|initial|unset|revert-layer|revert|normal)(?![\w-])|[\s(),/*+-]/gi;
const SHAPE_PROP = /^border(-[a-z]+){0,2}-radius$|^--mo-(sys|ref|comp)-.*(shape|radius|corner)/;
const SPACING_PROP =
  /^((scroll-)?(margin|padding)(-[a-z]+){0,2}|(grid-)?((row|column)-)?gap)$|^--mo-(sys|ref|comp)-.*(space|padding|margin|gap)(-|$)/;
const MOTION_PROP = /^(-\w+-)?(transition|animation)(-[a-z-]+)?$/;
const COLOR_PROP =
  /^--|color|shadow|filter|^(background(-image)?|border(-[a-z]+){0,2}|outline|fill|stroke|-webkit-text-stroke|text-decoration|text-emphasis|column-rule)$/;
const COLOR = /#[0-9a-f]{3,8}(?![\w-])|(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\((?!\s*from\s+var\()/i;
const NAMED_COLORS = new Set(
  `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse
  chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta
  darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet
  deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green
  greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral
  lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple
  mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite
  navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink
  plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow
  yellowgreen`.split(/\s+/),
);
const LENGTH = /(?<![\w.#-])[-+]?(\d*\.?\d+)(?!(?:fr|m?s|deg|g?rad|turn|x|dpi|dpcm|dppx)(?![a-z]))[a-z]+/gi;
const TIME = /(?<![\w.-])[-+]?(\d*\.?\d+)m?s(?![\w-])/gi;
const NUMBER = /(?<![\w.-])[-+]?(\d*\.?\d+)(?![\w.%])/g;
const EASING = /(?<![\w-])(ease(-in)?(-out)?(?![\w-])|(cubic-bezier|linear|steps)\()/i;
const nonZero = (pattern, text) => [...text.matchAll(pattern)].some((m) => Number(m[1]) !== 0);

/**
 * Which part of the design a declaration sets with a value of its own, or null when it takes it from tokens or sets layout. Custom property
 * names are dropped first, so what is left of a `var()` is its fallback, which counts. An app's own custom property is judged by the
 * properties that read it, so one that holds a width stays the app's own.
 * @param {string} prop @param {string} value @param {Map<string, Set<string>>} readers @param {Set<string>} [seen]
 * @returns {string | null}
 */
function ownValue(prop, value, readers, seen = new Set()) {
  const name = prop.toLowerCase();
  const bare = value.replace(/--[\w-]+/g, '');
  const token = TOKEN.test(prop);
  if (TYPE_PROP.test(name) || (token && TYPE_TOKEN.test(name))) return bare.replace(TYPE_FREE, '') ? 'type' : null;
  const text = bare.replace(STRING, '').replace(/url\([^)]*\)/gi, '');
  const named = () => (text.toLowerCase().match(/(?<![\w-])[a-z]+(?![\w-])/g) ?? []).some((w) => NAMED_COLORS.has(w));
  if (COLOR.test(text) || (COLOR_PROP.test(name) && named())) return 'color';
  if (name.startsWith('--') && !token) {
    if (seen.has(prop)) return null;
    seen.add(prop);
    for (const reader of readers.get(prop) ?? []) {
      const kind = ownValue(reader, value, readers, seen);
      if (kind) return kind;
    }
    return null;
  }
  const length = nonZero(LENGTH, text);
  if (SHAPE_PROP.test(name)) return length ? 'shape' : null;
  if (SPACING_PROP.test(name)) return length ? 'spacing' : null;
  if (/shadow$/.test(name) || text.includes('drop-shadow(')) return length ? 'elevation' : null;
  if (token && name.includes('elevation')) return length || nonZero(NUMBER, text) ? 'elevation' : null;
  const motion = nonZero(TIME, text) || EASING.test(text);
  return motion && (token || MOTION_PROP.test(name)) ? 'motion' : null;
}

/** Which properties read each custom property, over all of an app's CSS. @param {import('postcss').Root[]} trees */
function readersOf(trees) {
  const readers = new Map();
  for (const tree of trees)
    tree.walkDecls((decl) => {
      for (const [, name] of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) readers.set(name, (readers.get(name) ?? new Set()).add(decl.prop));
    });
  return readers;
}

const walk = (dir, test) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === 'node_modules' ? [] : walk(join(dir, e.name), test)) : test(e.name) ? [join(dir, e.name)] : [],
  );

export function reportApp(folder, id, cmsNames = new Set()) {
  const css = walk(folder, (n) => n.endsWith('.css'));
  const code = walk(folder, (n) => /\.(tsx?|jsx?|mjs)$/.test(n) && !/\.test\./.test(n));
  const astro = walk(folder, (n) => n.endsWith('.astro')).flatMap((f) => {
    const src = readFileSync(f, 'utf8');
    return [...src.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)].map((m) => {
      const line = src.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length;
      return [f, '\n'.repeat(line - 1) + m[2], m[1].includes('is:global') ? '<style is:global>' : '<style>'];
    });
  });
  const texts = [...css.map((f) => [f, readFileSync(f, 'utf8')]), ...astro];
  const names = collectNames(
    texts.filter(([f]) => f.endsWith('.css')).map(([, t]) => t),
    id,
    cmsNames,
  );
  const refused = [];
  const values = [];
  const limits = [];
  const trees = texts.flatMap(([file, text, tag]) => {
    try {
      return [[file, postcss.parse(text), tag]];
    } catch (e) {
      limits.push(`${relative(folder, file)}: does not parse (${e.reason ?? e.message})`);
      return [];
    }
  });
  const readers = readersOf(trees.map(([, tree]) => tree));
  for (const [file, tree, tag] of trees) {
    const rel = relative(folder, file);
    tree.walkRules((rule) => {
      if (rule.selectors.some((s) => PAGE_RULE.test(s))) refused.push(`${rel}:${rule.source?.start?.line}: a rule on ${rule.selector}`);
      if (/\[\s*data-mo-app/.test(rule.selector)) refused.push(`${rel}:${rule.source?.start?.line}: an attribute selector on data-mo-app`);
    });
    tree.walkDecls((decl) => {
      if (decl.parent?.type === 'atrule' && decl.parent.name === 'font-face') return;
      const registered = decl.prop === 'initial-value' && decl.parent?.type === 'atrule' && decl.parent.name === 'property';
      const kind = ownValue(registered ? decl.parent.params.trim() : decl.prop, decl.value, readers);
      if (kind)
        values.push(
          `${rel}:${decl.source?.start?.line}: ${decl.prop}: ${decl.value.replace(/\s+/g, ' ')} sets the app's own ${kind} value`,
        );
    });
    if (file.endsWith('.astro'))
      limits.push(`${rel}: a ${tag} block is not scoped by the build (only .css files are): move it to a .css file.`);
    tree.walkAtRules('import', (r) => limits.push(`${rel}:${r.source?.start?.line}: @import ${r.params} is not scoped`));
  }
  const priv = [...names.vars];
  for (const file of code) {
    const lines = readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      for (const name of priv)
        if (line.includes(name) || (/setProperty\(|getPropertyValue\(/.test(line) && line.includes('--mo-')))
          refused.push(`${relative(folder, file)}:${i + 1}: a custom property in code (${name})`);
    });
  }
  return {
    id,
    files: css.map((f) => relative(folder, f)),
    renamed: Object.fromEntries(Object.entries(names).map(([k, v]) => [k, [...v]])),
    refused: [...new Set(refused)],
    values,
    limits,
  };
}

/** The report of every app under a site's `src/apps/`. @param {string} site */
export function reportSite(site, cmsNames) {
  const dir = join(site, 'src/apps');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => reportApp(join(dir, e.name), e.name, cmsNames));
}

/** The apps of a site that are written to the scoped contract or later. @param {string} site @returns {string[]} */
export const scopedApps = (site) =>
  existsSync(join(site, 'src/apps'))
    ? readdirSync(join(site, 'src/apps'), { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .filter((e) => {
          try {
            return JSON.parse(readFileSync(join(site, 'src/apps', e.name, 'app.json'), 'utf8')).api >= SCOPED_CSS_FROM_API;
          } catch {
            return false;
          }
        })
        .map((e) => e.name)
    : [];

/**
 * What `check:content` refuses in a site's apps (the spec's "What the build refuses"), only for apps written to the scoped contract: a rule on `:root`, `html` or
 * `body`; a private custom property set or read from code; an attribute selector on `data-mo-app`; a color, type, shape, spacing,
 * elevation or motion value that is not from a token. One line each, with the file and line.
 * @param {string} [root] the site @param {Set<string>} [cmsNames]
 */
export function siteProblems(root = process.cwd(), cmsNames = cmsDeclared([join(here, 'theme'), join(here, 'src')])) {
  return scopedApps(root).flatMap((id) => {
    const { refused, values } = reportApp(join(root, 'src/apps', id), id, cmsNames);
    return [
      ...refused.map(
        (line) =>
          `src/apps/${id}/${line}. An app's CSS reaches only its own blocks (lib/app-contract.md, "Scoped CSS"): style the app's own elements, never the page, and keep a private custom property in CSS.`,
      ),
      ...values.map(
        (line) =>
          `src/apps/${id}/${line}. Take it from a --mo- token, so the app's blocks follow the theme (lib/app-contract.md, "Contract 8: scoped CSS"). Layout values like 0, auto, %, fr and an aspect ratio stay the app's own.`,
      ),
    ];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const sites = args.flatMap((a, i) => (args[i - 1] === '--site' ? [a] : []));
  const roots = sites.length ? sites : [process.cwd(), join(here, 'demo'), join(here, 'starter')];
  const cms = cmsDeclared([join(here, 'theme'), join(here, 'src')]);
  let apps = 0;
  for (const site of new Set(roots)) {
    for (const r of reportSite(site, cms)) {
      apps++;
      const count = Object.values(r.renamed).reduce((n, l) => n + l.length, 0);
      const refused = [...r.refused, ...r.values];
      console.log(
        `${relative(process.cwd(), site) || '.'} · ${r.id}: ${r.files.length} css file(s), ${count} name(s) renamed, ${refused.length} refused, ${r.limits.length} not scoped`,
      );
      for (const [k, l] of Object.entries(r.renamed)) if (l.length) console.log(`  renamed ${k}: ${l.join(', ')}`);
      for (const p of refused) console.log(`  refused: ${p}`);
      for (const p of r.limits) console.log(`  limit: ${p}`);
    }
  }
  console.log(`check:app-css (report only): ${apps} app(s) read.`);
}
