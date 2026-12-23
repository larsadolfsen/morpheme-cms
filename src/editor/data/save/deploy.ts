import { graphql, REPO } from './github';
import { giveUpAfter } from '../../../../lib/build-settings.mjs';
import { entryName, type Collection } from '../../../schema';
import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';
import { locale, t } from '../../../i18n';
import { editorWorkerUrl } from '../../../../lib/editorWorker.mjs';

const fileName = (path: string) => path.split('/').pop() ?? path;

export function nameOf(collection: Collection | undefined, file: { path: string; text: string }): string {
  try {
    if (collection?.kind === 'markdown') return String(readFields(splitFrontmatter(file.text).yaml).title ?? fileName(file.path));
    if (collection?.kind === 'folder') return entryName(collection, JSON.parse(file.text)) || fileName(file.path);
  } catch {}
  return fileName(file.path);
}

export const lower = (s: string) => (/^\p{Lu}\p{Lu}/u.test(s) ? s : s.charAt(0).toLocaleLowerCase(locale) + s.slice(1));
export const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export const kindAndName = (kind: string, name: string) => t.app.changes.named(lower(kind), name);

export const savedText = (change: string) => t.common.saved(capital(change));

export function changesText(changes: string[]): string {
  const shown = changes.slice(0, 3);
  const rest = changes.length - shown.length;
  return new Intl.ListFormat(locale, { type: 'conjunction' }).format(rest ? [...shown, t.app.changes.more(rest)] : shown);
}

const EVERY = 10_000;

type Version = { commit?: string; editor?: string; builtAt?: string; paidBuilds?: boolean };
async function version(): Promise<Version> {
  try {
    const res = await fetch('/editor/version.json', { cache: 'no-store' });
    return res.ok ? await res.json() : {};
  } catch {
    return {};
  }
}

async function includes(build: string, commit: string): Promise<boolean> {
  const data = await graphql<{ repository: { object: { history?: { nodes: { oid: string }[] } } | null } }>(
    `
      query ($owner: String!, $name: String!, $oid: GitObjectID!) {
        repository(owner: $owner, name: $name) {
          object(oid: $oid) {
            ... on Commit {
              history(first: 50) {
                nodes {
                  oid
                }
              }
            }
          }
        }
      }
    `,
    { owner: REPO.owner, name: REPO.name, oid: build },
  );
  return data.repository.object?.history?.nodes.some((n) => n.oid === commit) ?? false;
}

export const buildPage = (commit: string) => `https://github.com/${REPO.owner}/${REPO.name}/commit/${commit}/checks`;

async function buildFailed(commit: string): Promise<boolean> {
  try {
    const data = await graphql<{
      repository: { object: { checkSuites?: { nodes: { conclusion: string | null; app: { slug: string } | null }[] } } | null };
    }>(
      `
        query ($owner: String!, $name: String!, $oid: GitObjectID!) {
          repository(owner: $owner, name: $name) {
            object(oid: $oid) {
              ... on Commit {
                checkSuites(first: 10) {
                  nodes {
                    conclusion
                    app {
                      slug
                    }
                  }
                }
              }
            }
          }
        }
      `,
      { owner: REPO.owner, name: REPO.name, oid: commit },
    );
    return (
      data.repository.object?.checkSuites?.nodes.some(
        (n) => n.app?.slug === 'cloudflare-workers-and-pages' && n.conclusion === 'FAILURE',
      ) ?? false
    );
  } catch {
    return false;
  }
}

export function waitForSite(commit: string, done: (online: boolean, buildUrl?: string) => void): () => void {
  const started = Date.now();
  let seen: string | null = null;
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;

  async function check() {
    const { commit: build, paidBuilds } = await version();
    if (stopped) return;
    if (build && build !== seen) {
      seen = build;
      const online = build === commit || (await includes(build, commit).catch(() => false));
      if (stopped) return;
      if (online) return done(true);
    }
    if (await buildFailed(commit)) {
      if (!stopped) done(false, buildPage(commit));
      return;
    }
    if (stopped) return;
    if (Date.now() > started + giveUpAfter(paidBuilds === true)) {
      if (seen) done(false, buildPage(commit));
      return;
    }
    timer = setTimeout(check, EVERY);
  }

  timer = setTimeout(check, EVERY);
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

let unsaved = false;
export const setUnsaved = (yes: boolean) => void (unsaved = yes);
export const hasUnsaved = () => unsaved;

export function keepCurrent(onSite?: (v: Version) => void) {
  const own = document.querySelector<HTMLMetaElement>('meta[name="editor-version"]')?.content;
  async function check() {
    if (document.visibilityState !== 'visible') return;
    const v = await version();
    onSite?.(v);
    const { editor } = v;
    if (!own || unsaved || !editor || editor === own) return;
    try {
      if (sessionStorage.getItem('editor-reloaded-for') === editor) return;
      sessionStorage.setItem('editor-reloaded-for', editor);
    } catch {
      return;
    }
    location.reload();
  }
  check();
  const timer = setInterval(check, 60_000);
  document.addEventListener('visibilitychange', check);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  };
}

export function registerWorker() {
  navigator.serviceWorker?.register(editorWorkerUrl(window)).catch(() => {});
}
