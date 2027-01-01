import { createHash } from 'node:crypto';
import { getPrescripts } from 'astro/runtime/server/scripts.js';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PICK } from '../theme/components/pickPosts.mjs';
import { LOADER } from './criticalCss.mjs';
import { allows, joined } from './cspSources.mjs';
import { imageLoadingScript } from './imageLoading.mjs';

export { allows, isSource, joined, KINDS, kindOf, sourcesProblems } from './cspSources.mjs';

/** @typedef {import('./cspSources.mjs').Sources} Sources */

const VIDEOS = ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'];
const PLAYED = ['src', 'data-video', 'data-lightbox-video'];

const EDITOR = {
  img: ['blob:', 'https://i.ytimg.com', 'https://i.vimeocdn.com', 'https://avatars.githubusercontent.com'],
  connect: ['blob:', 'data:', 'https://vimeo.com'],
};

const RUNS = /^(module|text\/javascript|application\/javascript)?$/i;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script\b[^>]*>/gi;
const attr = (attrs, name) => new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i').exec(attrs)?.[1];

const hashOf = (code) => `'sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}'`;

/** The hash of each inline script that runs in a page, as CSP writes it. @param {string} html */
export function scriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, code] of html.matchAll(SCRIPT))
    if (attr(attrs, 'src') === undefined && RUNS.test(attr(attrs, 'type') ?? '')) hashes.add(hashOf(code));
  return [...hashes];
}

/** The hashes of the scripts that are added to a page after it is drawn. @param {string} images the image loading script */
export const addedScripts = (images) => scriptHashes([PICK, images, LOADER].map((code) => `<script>${code}</script>`).join(''));

/** The other addresses (origins) a page's HTML loads its scripts, frames and images from.
 * @param {string} html @returns {Required<Pick<Sources, 'script' | 'frame' | 'img'>>} */
function pageOrigins(html) {
  const found = { script: new Set(), frame: new Set(), img: new Set() };
  const add = (set, url) => {
    try {
      const { protocol, origin } = new URL(url.replace(/&amp;/g, '&'));
      if (protocol === 'https:' || protocol === 'http:') set.add(origin);
    } catch {}
  };
  for (const [, attrs] of html.matchAll(/<script\b([^>]*)>/gi)) add(found.script, attr(attrs, 'src') ?? '');
  for (const [, attrs] of html.matchAll(/<iframe\b([^>]*)>/gi)) add(found.frame, attr(attrs, 'src') ?? attr(attrs, 'data-src') ?? '');
  for (const [, tag, attrs] of html.matchAll(/<(img|source)\b([^>]*)>/gi)) {
    if (tag.toLowerCase() === 'img') add(found.img, attr(attrs, 'src') ?? '');
    for (const part of (attr(attrs, 'srcset') ?? '').split(',')) add(found.img, part.trim().split(/\s+/)[0]);
  }
  return { script: [...found.script], frame: [...found.frame], img: [...found.img] };
}

/** The players of outside videos a page has. @param {string} html */
const videoHosts = (html) => VIDEOS.filter((host) => PLAYED.some((name) => html.includes(` ${name}="${host}/`)));

/** @param {string} html @param {Sources} site */
const siteSources = (html, site) => joined({ frame: videoHosts(html) }, site);

/** The addresses a page loads from that its policy stops, each with its kind. @param {string} html @param {Sources} site
 * @param {string} [own] the site's own address */
function stopped(html, site, own) {
  const allowed = siteSources(html, site);
  return Object.entries(pageOrigins(html)).flatMap(([kind, origins]) =>
    origins.filter((origin) => origin !== own && !allows(allowed, origin, kind)).map((origin) => ({ kind, origin })),
  );
}

/** The policy, from its directives (an empty one is left out, `none` when it must say so).
 * @param {Record<string, (string | undefined)[]>} directives */
function policy(directives) {
  return Object.entries(directives)
    .map(([name, values]) => [name, [...new Set(values.filter(Boolean))]])
    .map(([name, values]) => `${name} ${values.length ? values.join(' ') : "'none'"}`)
    .join('; ');
}

/** A page's policy: on the site, or the editor's (`editor`). @param {string} html
 * @param {{ editor?: boolean, site?: Sources, built?: string[] }} options */
export function pagePolicy(html, { editor = false, site = {}, built }) {
  const s = editor ? joined(EDITOR, { img: site.img }) : siteSources(html, site);
  const hashes = scriptHashes(html).filter((hash) => !built || built.includes(hash));
  return policy({
    'default-src': ["'self'"],
    'script-src': ["'self'", ...hashes, ...s.script],
    'style-src': ["'self'", "'unsafe-inline'", ...s.style],
    'img-src': ["'self'", 'data:', ...s.img],
    'font-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...s.connect],
    'media-src': ["'self'", ...(editor ? ['blob:', 'data:'] : [])],
    'frame-src': editor ? ["'self'", 'blob:', 'data:'] : s.frame,
    'worker-src': ["'self'"],
    'form-action': ["'self'", ...s.form],
    'object-src': [],
    'base-uri': ["'self'"],
  });
}

/** The policy as the first thing in a page's <head> (after its charset, which must stay in its first bytes).
 * @param {string} html @param {string} value */
export function withPolicy(html, value) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`;
  const at = /<meta\s+charset\s*=\s*"?[\w-]+"?\s*\/?>/i.exec(html) ?? /<head\b[^>]*>/i.exec(html);
  if (!at) return undefined;
  const end = at.index + at[0].length;
  return html.slice(0, end) + meta + html.slice(end);
}

/** @param {string} server @param {string[]} hashes */
function writeBuilt(server, hashes) {
  for (const file of readdirSync(server, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.mjs'))) {
    const code = readFileSync(join(server, file), 'utf8');
    const out = code.replace(/(["'`])__MO_BUILT_SCRIPTS__\1/, () => JSON.stringify(hashes.join(' ')));
    if (out !== code) writeFileSync(join(server, file), out);
  }
}

/** The Astro integration that writes the policy into every page built, and adds it to every page drawn on request
 * (pages/pageSecurity.mjs). A page that the build drew from the database (`drawn`, the routes) gets the same policy as one drawn on
 * request: a script that only its content has does not run.
 * @param {{ site?: Sources, drawn?: string[] }} [options] @returns {import('astro').AstroIntegration} */
export function csp({ site = {}, drawn = [] } = {}) {
  const built = new Set();
  let server;
  let own;
  return {
    name: 'content-security-policy',
    hooks: {
      'astro:config:setup': ({ command, addMiddleware, updateConfig }) => {
        if (command !== 'build') return;
        addMiddleware({ entrypoint: new URL('../pages/pageSecurity.mjs', import.meta.url), order: 'pre' });
        updateConfig({ vite: { define: { __CSP_SOURCES__: JSON.stringify(site) } } });
      },
      'astro:config:done': ({ config }) => {
        server = fileURLToPath(config.build.server);
        own = config.site && new URL(config.site).origin;
      },
      'astro:build:ssr': ({ manifest }) => {
        for (const [, code] of [...manifest.inlinedScripts, ...manifest.clientDirectives]) built.add(hashOf(code));
        const result = { clientDirectives: new Map(manifest.clientDirectives) };
        for (const directive of result.clientDirectives.keys())
          for (const hash of scriptHashes(getPrescripts(result, 'both', directive))) built.add(hash);
      },
      'astro:build:done': ({ dir, assets, logger }) => {
        const root = fileURLToPath(dir);
        const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
        const pages = files.map((file) => ({ file, html: readFileSync(join(root, file), 'utf8') }));
        const missing = [];
        const content = new Set(drawn.flatMap((route) => (assets.get(route) ?? []).map((url) => fileURLToPath(url))));
        const isContent = (file) => content.has(join(root, file));
        for (const { file, html } of pages)
          if (file.split(/[\\/]/)[0] !== 'editor' && !isContent(file)) for (const hash of scriptHashes(html)) built.add(hash);
        const known = [...built, ...addedScripts(imageLoadingScript())];
        for (const { file, html } of pages) {
          const editor = file.split(/[\\/]/)[0] === 'editor';
          if (!editor) {
            for (const { kind, origin } of stopped(html, site, own))
              logger.warn(
                `${file} loads from ${origin}, but no app lists it under "${kind}" in "csp" in app.json, so the browser stops it.`,
              );
          }
          const out = withPolicy(html, pagePolicy(html, { editor, site, built: isContent(file) ? known : undefined }));
          if (out) writeFileSync(join(root, file), out);
          else missing.push(file);
        }
        if (missing.length) throw new Error(`Content-Security-Policy: ingen <head> i ${missing.join(', ')}`);
        if (existsSync(server)) writeBuilt(server, [...built]);
        logger.info(`${pages.length} sider har en Content-Security-Policy.`);
      },
    },
  };
}
