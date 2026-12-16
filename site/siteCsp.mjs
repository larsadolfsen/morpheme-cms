import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { allows, sourcesProblems } from '../lib/csp.mjs';

const SRC = pathToFileURL(`${process.cwd()}/src/`);

const json = (file) => JSON.parse(readFileSync(new URL(file, SRC), 'utf8'));

const appSources = (app) => {
  const file = new URL(`apps/${app}/csp.json`, SRC);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
};

const ALLOWED = new URL('data/csp.json', SRC);
const allowedSources = () => (existsSync(ALLOWED) ? JSON.parse(readFileSync(ALLOWED, 'utf8')) : {});

/** What the site's active apps (installed, not turned off) load from elsewhere, and the addresses allowed in the editor.
 * @returns {import('../lib/csp.mjs').Sources[]} */
export function siteSources() {
  return [...activeOf(readAppsFile(readFileSync(new URL('data/apps.json', SRC), 'utf8'))).map(appSources), allowedSources()];
}

export function allowedCspProblems() {
  try {
    return sourcesProblems(allowedSources(), 'src/data/csp.json');
  } catch {
    return ['src/data/csp.json: is not JSON.'];
  }
}

const LOADS = /\bsrc\b|\bsrcset\b|\bfetch\(|\bimport\(|\bsendBeacon\(|\bEventSource\(|\bWebSocket\(|\bXMLHttpRequest\b/;
const ADDRESS = /https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
const OFF_SITE = new Set(['worker.js', 'build.mjs']);

export function appCspProblems() {
  const apps = new URL('apps/', SRC);
  if (!existsSync(apps)) return [];
  return readdirSync(apps, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap(({ name: app }) => {
      const dir = `src/apps/${app}`;
      let sources;
      try {
        sources = appSources(app);
      } catch {
        return [`${dir}/csp.json: is not JSON.`];
      }
      const problems = sourcesProblems(sources, `${dir}/csp.json`);
      if (problems.length) return problems;
      const missing = new Set();
      for (const file of readdirSync(new URL(`${app}/`, apps), { recursive: true, encoding: 'utf8' }))
        if (/\.(tsx?|mjs|js|astro)$/.test(file) && !OFF_SITE.has(file))
          for (const line of readFileSync(new URL(`${app}/${file}`, apps), 'utf8').split('\n'))
            if (LOADS.test(line)) for (const [url] of line.matchAll(ADDRESS)) if (!allows(sources, url)) missing.add(new URL(url).origin);
      return [...missing].map(
        (origin) => `${dir}: loads from ${origin}, but csp.json does not list it, so the pages\' Content-Security-Policy blocks it.`,
      );
    });
}
