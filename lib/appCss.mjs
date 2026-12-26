import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postcss from 'postcss';
import { scopeAttr } from './appId.mjs';

export const APP_CSS_MODE = 'prefix';

const SCOPED_CSS_FROM_API = 8;

/** Whether the build scopes an app's CSS: not for one written to an older contract, or without a readable app.json. @param {string} appDir */
export function hasScopedCss(appDir) {
  try {
    return !(JSON.parse(readFileSync(join(appDir, 'app.json'), 'utf8')).api < SCOPED_CSS_FROM_API);
  } catch {
    return false;
  }
}

export const APP_LAYER = 'mo-app';

/** The name a private custom property gets: `--mo-foo` in app `shop` is `--mo-app-shop-foo`. @param {string} id @param {string} name */
export const privateName = (id, name) => `--mo-app-${id}-${name.slice('--mo-'.length)}`;
/** The name a keyframes, font family or layer gets: `fade` in app `shop` is `mo-app-shop-fade`. @param {string} id @param {string} name */
export const globalName = (id, name) => `mo-app-${id}-${name}`;

const CMS_NAMESPACE = /^--mo-(sys|ref|comp)-/;

/** Whether a custom property the app declares is private to it. @param {string} name @param {string} id @param {Set<string>} [cmsNames] */
export const isPrivate = (name, id, cmsNames = new Set()) =>
  name.startsWith('--mo-') && !CMS_NAMESPACE.test(name) && !cmsNames.has(name) && !name.startsWith(`--mo-app-${id}-`);

const KEYFRAMES = /^(-\w+-)?keyframes$/i;
const ident = (name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PROP_BOUNDARY = (name) => new RegExp(`(?<![\\w-])${ident(name)}(?![\\w-])`, 'g');

/**
 * The names an app's CSS files declare, over all its files (a name declared in one file and read in another is renamed in both).
 * @param {string[]} cssTexts @param {string} id @param {Set<string>} [cmsNames]
 * @returns {{ vars: Set<string>, keyframes: Set<string>, fonts: Set<string>, layers: Set<string> }}
 */
export function collectNames(cssTexts, id, cmsNames = new Set()) {
  const names = { vars: new Set(), keyframes: new Set(), fonts: new Set(), layers: new Set() };
  for (const css of cssTexts) {
    let tree;
    try {
      tree = postcss.parse(css);
    } catch {
      continue;
    }
    tree.walkDecls(/^--/, (d) => {
      if (isPrivate(d.prop, id, cmsNames)) names.vars.add(d.prop);
    });
    tree.walkAtRules((rule) => {
      const name = rule.name.toLowerCase();
      if (KEYFRAMES.test(name)) names.keyframes.add(rule.params.trim().replace(/^["']|["']$/g, ''));
      else if (name === 'property' && isPrivate(rule.params.trim(), id, cmsNames)) names.vars.add(rule.params.trim());
      else if (name === 'font-face')
        rule.walkDecls('font-family', (d) => {
          names.fonts.add(d.value.trim().replace(/^["']|["']$/g, ''));
        });
      else if (name === 'layer')
        for (const part of rule.params.split(',')) for (const seg of part.trim().split('.')) if (seg) names.layers.add(seg);
    });
  }
  return names;
}

const PAGE_SUBJECT = /^(?::root|html|body)(?![\w-])/i;

/** One selector of a rule inside the app's CSS, scoped by prefix. @param {string} selector @param {string} id */
function prefixed(selector, id) {
  const s = selector.trim();
  const scope = `:where(${scopeAttr(id)})`;
  if (PAGE_SUBJECT.test(s)) return scope + s.replace(PAGE_SUBJECT, '');
  return `${scope} ${s}`;
}

/** A selector in `scope` mode: only the page subjects change (`:root` is the scope root). @param {string} selector */
const scopeRoot = (selector) => selector.trim().replace(PAGE_SUBJECT, ':scope');

const CONTAINERS = new Set(['media', 'supports', 'container', 'layer', 'document', 'starting-style']);

/**
 * The scoped CSS of one file of app `id`.
 * @param {string} css
 * @param {{ id: string, names: ReturnType<typeof collectNames>, mode?: 'scope' | 'prefix' }} options
 * @returns {string}
 */
export function scopeAppCss(css, { id, names, mode = APP_CSS_MODE }) {
  const tree = postcss.parse(css);
  rename(tree, id, names);

  const hoisted = [];
  const body = [];
  for (const node of [...tree.nodes]) {
    node.remove();
    const name = node.type === 'atrule' ? node.name.toLowerCase() : '';
    if (name === 'import' || name === 'charset') hoisted.unshift(node);
    else if (KEYFRAMES.test(name) || name === 'property' || name === 'font-face') hoisted.push(node);
    else body.push(node);
  }

  const out = postcss.root();
  for (const n of hoisted.filter((x) => x.type === 'atrule' && /^(import|charset)$/i.test(x.name))) out.append(n);
  const layer = postcss.atRule({ name: 'layer', params: APP_LAYER });
  for (const n of hoisted.filter((x) => !(x.type === 'atrule' && /^(import|charset)$/i.test(x.name)))) layer.append(n);

  if (mode === 'scope') {
    for (const n of body) scopeNodes(n, (rule) => (rule.selectors = rule.selectors.map(scopeRoot)));
    const scope = postcss.atRule({
      name: 'scope',
      params: `(${scopeAttr(id)}) to ([data-mo-app]:not(${scopeAttr(id)}))`,
    });
    for (const n of body) scope.append(n);
    layer.append(scope);
  } else {
    for (const n of body) {
      scopeNodes(n, (rule) => (rule.selectors = rule.selectors.map((s) => prefixed(s, id))));
      layer.append(n);
    }
  }
  out.append(layer);
  return out.toString();
}

function scopeNodes(node, scope) {
  if (node.type === 'rule') {
    scope(node);
    return;
  }
  if (node.type === 'atrule' && CONTAINERS.has(node.name.toLowerCase()) && node.nodes)
    for (const child of node.nodes) scopeNodes(child, scope);
}

function rename(tree, id, names) {
  const vars = [...names.vars].map((v) => [PROP_BOUNDARY(v), privateName(id, v)]);
  const layerMap = new Map([...names.layers].map((l) => [l, globalName(id, l)]));
  const keyframes = [...names.keyframes].map((k) => [k, globalName(id, k)]);
  const fonts = [...names.fonts].map((f) => [f, globalName(id, f)]);

  const renameVars = (text) => vars.reduce((acc, [re, to]) => acc.replace(re, to), text);
  const renameIdent = (text, from, to) => text.replace(new RegExp(`(?<![\\w-])${ident(from)}(?![\\w-])`, 'g'), to);
  const renameLayers = (params) => params.replace(/[\w-]+/g, (seg) => layerMap.get(seg) ?? seg);

  tree.walkDecls((d) => {
    if (d.prop.startsWith('--')) {
      if (names.vars.has(d.prop)) d.prop = privateName(id, d.prop);
    }
    d.value = renameVars(d.value);
    const prop = d.prop.toLowerCase();
    if (prop === 'animation' || prop === 'animation-name') for (const [k, to] of keyframes) d.value = renameIdent(d.value, k, to);
    if (prop === 'font-family' || prop === 'font')
      for (const [f, to] of fonts)
        d.value = d.value.replace(new RegExp(`(["']?)(?<![\\w-])${ident(f)}(?![\\w-])\\1`, 'g'), (_, q) => `${q}${to}${q}`);
  });
  tree.walkAtRules((rule) => {
    const name = rule.name.toLowerCase();
    if (KEYFRAMES.test(name)) {
      const bare = rule.params.trim().replace(/^["']|["']$/g, '');
      const hit = keyframes.find(([k]) => k === bare);
      if (hit) rule.params = hit[1];
    } else if (name === 'property') {
      rule.params = renameVars(rule.params);
    } else if (name === 'layer') {
      rule.params = renameLayers(rule.params);
    } else if (name === 'import') {
      rule.params = rule.params.replace(/layer\(([^)]*)\)/, (_, p) => `layer(${renameLayers(p)})`);
    } else if (name === 'container' || name === 'media' || name === 'supports') {
      rule.params = renameVars(rule.params);
    }
  });
  tree.walkRules((rule) => {
    rule.selector = renameVars(rule.selector);
  });
}
