import { config } from '@site/config';
import { blobId } from '../lib/git.mjs';
import { t } from './i18n';

export const REPO = config.repo;

const OLD_TOKEN_KEY = 'editor-github-token';
try {
  localStorage.removeItem(OLD_TOKEN_KEY);
} catch {}

export async function logout() {
  await fetch('/api/github/logout', { method: 'POST' }).catch(() => {});
}

export function login() {
  location.assign('/oauth/auth?provider=github&scope=repo');
}

export class AuthError extends Error {}

export class ConflictError extends Error {
  exists = false;
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/github/${path}`, {
    cache: 'no-store',
    ...(body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (res.status === 401) throw new AuthError(t.app.loggedOut);
  const json = await res.json().catch(() => ({}));
  if (res.status === 409) {
    const conflict = new ConflictError(json.conflict === 'exists' ? t.app.fileExists : t.app.changedElsewhere);
    conflict.exists = json.conflict === 'exists';
    throw conflict;
  }
  if (!res.ok) throw new Error(json.error ?? t.app.githubAnswered(json.status ?? res.status));
  return json;
}

export async function graphql<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch('/api/github/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401) throw new AuthError(t.app.loggedOut);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors?.length) throw new Error(json.errors?.[0]?.message ?? t.app.githubAnswered(res.status));
  return json.data;
}

export type Viewer = { login: string; name: string | null; canSave: boolean };

export async function viewer(): Promise<Viewer> {
  const data = await graphql<{ viewer: { login: string; name: string | null }; repository: { viewerPermission: string } | null }>(
    `
      query ($owner: String!, $name: String!) {
        viewer {
          login
          name
        }
        repository(owner: $owner, name: $name) {
          viewerPermission
        }
      }
    `,
    { owner: REPO.owner, name: REPO.name },
  );
  const permission = data.repository?.viewerPermission ?? '';
  return { ...data.viewer, canSave: ['ADMIN', 'MAINTAIN', 'WRITE'].includes(permission) };
}

export type RepoFile = { path: string; oid: string; text: string };

export type Head = { commit: string; tree: string };

type Listed = { path: string; oid: string; binary: boolean };

const known = new Map<string, string>();

export function rememberTexts(files: RepoFile[]) {
  for (const f of files) known.set(f.oid, f.text);
}

async function withTexts(listed: Listed[]): Promise<RepoFile[]> {
  const wanted = [...new Set(listed.filter((f) => !f.binary && !known.has(f.oid)).map((f) => f.oid))];
  const parts = [];
  for (let i = 0; i < wanted.length; i += 100) parts.push(wanted.slice(i, i + 100));
  await Promise.all(
    parts.map(async (oids) => {
      const { texts } = await api<{ texts: Record<string, string | null> }>('texts', { oids });
      for (const [oid, text] of Object.entries(texts)) known.set(oid, text ?? '');
    }),
  );
  return listed.map((f) => ({ path: f.path, oid: f.oid, text: f.binary ? '' : (known.get(f.oid) ?? '') }));
}

type Files = Head & { folders: Listed[][]; paths: (Listed | null)[] };

const listFiles = (ask: { tree?: string; folders?: string[]; depth?: number; paths?: string[] }) => api<Files>('files', ask);

export const head = () => api<Head>('head');

export async function loadFolders<K extends string>(
  folders: Record<K, string>,
  depth = 3,
  at?: Head,
): Promise<{ folders: Record<K, RepoFile[]>; commit: string }> {
  const keys = Object.keys(folders) as K[];
  const listed = await listFiles({ tree: at?.tree, folders: keys.map((k) => folders[k]), depth });
  const files = await withTexts(listed.folders.flat());
  const byPath = new Map(files.map((f) => [f.path, f]));
  return {
    folders: Object.fromEntries(keys.map((k, i) => [k, listed.folders[i].map((f) => byPath.get(f.path)!)])) as Record<K, RepoFile[]>,
    commit: at?.commit ?? listed.commit,
  };
}

export async function loadFiles(paths: string[], tree?: string): Promise<RepoFile[]> {
  const listed = await listFiles({ tree, paths });
  return withTexts(listed.paths.filter((f): f is Listed => !!f));
}

export type Repo = { owner: string; name: string };

export async function loadFrom(repo: Repo, ref: string, paths: string[]): Promise<{ path: string; oid: string; text: string | null }[]> {
  if (!paths.length) return [];
  const data = await graphql<{
    repository: Record<
      string,
      { oid: string; text?: string | null; isBinary?: boolean | null; isTruncated?: boolean | null } | null
    > | null;
  }>(
    `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
      ${paths.map((p, i) => `f${i}: object(expression: ${JSON.stringify(`${ref}:${p}`)}) { oid ... on Blob { text isBinary isTruncated } }`).join('\n')}
    } }`,
    { owner: repo.owner, name: repo.name },
  );
  return paths.flatMap((path, i) => {
    const f = data.repository?.[`f${i}`];
    return f ? [{ path, oid: f.oid, text: f.isBinary || f.isTruncated || f.text == null ? null : f.text }] : [];
  });
}

export async function loadBytes(oid: string, address?: string, repo: Repo = REPO): Promise<Uint8Array> {
  if (address) {
    const res = await fetch(address).catch(() => null);
    const bytes = res?.ok ? new Uint8Array(await res.arrayBuffer()) : null;
    if (bytes && (await blobId(bytes)) === oid) return bytes;
  }
  const other = repo.owner !== REPO.owner || repo.name !== REPO.name;
  const res = await fetch(`/api/github/blob/${oid}${other ? `?repo=${repo.owner}/${repo.name}` : ''}`).catch(() => {
    throw new Error(t.app.imageNotLoaded);
  });
  if (res.status === 401) throw new AuthError(t.app.loggedOut);
  if (!res.ok) throw new Error(t.app.githubAnswered(res.status));
  const bytes = new Uint8Array(await res.arrayBuffer());
  if ((await blobId(bytes)) !== oid) throw new Error(t.app.imageNotWhole);
  return bytes;
}

export async function savedAt(paths: string[]): Promise<Record<string, Date>> {
  if (!paths.length) return {};
  type History = { nodes: { committedDate: string }[] };
  const data = await graphql<{ repository: { ref: { target: Record<string, History> } } }>(
    `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
      ref(qualifiedName: ${JSON.stringify(`refs/heads/${REPO.branch}`)}) { target { ... on Commit {
        ${paths.map((p, i) => `f${i}: history(first: 1, path: ${JSON.stringify(p)}) { nodes { committedDate } }`).join('\n')}
      } } }
    } }`,
    { owner: REPO.owner, name: REPO.name },
  );
  const target = data.repository.ref.target;
  return Object.fromEntries(
    paths.flatMap((path, i) => {
      const last = target[`f${i}`]?.nodes[0];
      return last ? [[path, new Date(last.committedDate)]] : [];
    }),
  );
}

export type Change = { path: string; content: string | Uint8Array | null; oid: string | null };

export type Saved = { commit: string; blobs: Record<string, string> };

export async function commit(message: string, changes: Change[]): Promise<Saved> {
  const saved = await api<Saved>('commit', {
    message,
    changes: changes.map((c) => ({
      path: c.path,
      oid: c.oid,
      content: c.content === null ? null : base64(typeof c.content === 'string' ? new TextEncoder().encode(c.content) : c.content),
    })),
  });
  for (const c of changes) if (typeof c.content === 'string' && saved.blobs[c.path]) known.set(saved.blobs[c.path], c.content);
  return saved;
}

function base64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export type Version = { commit: string; tree: string; at: Date; by: string };

type HistoryNode = {
  oid: string;
  tree: { oid: string };
  committedDate: string;
  author: { name: string | null; user: { name: string | null; login: string } | null };
};

const NODE = 'oid tree { oid } committedDate author { name user { name login } }';

const versionOf = (n: HistoryNode): Version => ({
  commit: n.oid,
  tree: n.tree.oid,
  at: new Date(n.committedDate),
  by: n.author.user?.name || n.author.name || n.author.user?.login || '',
});

export async function versionsOf(path: string, after?: string): Promise<{ versions: Version[]; more: string | null }> {
  const data = await graphql<{
    repository: {
      ref: { target: { history: { nodes: HistoryNode[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } } };
    };
  }>(
    `query($owner: String!, $name: String!, $path: String!, $after: String) { repository(owner: $owner, name: $name) {
      ref(qualifiedName: ${JSON.stringify(`refs/heads/${REPO.branch}`)}) { target { ... on Commit {
        history(first: 20, path: $path, after: $after) {
          nodes { ${NODE} }
          pageInfo { hasNextPage endCursor }
        }
      } } }
    } }`,
    { owner: REPO.owner, name: REPO.name, path, after: after ?? null },
  );
  const { nodes, pageInfo } = data.repository.ref.target.history;
  return { versions: nodes.map(versionOf), more: pageInfo.hasNextPage ? pageInfo.endCursor : null };
}

export async function versionText(version: Version, path: string): Promise<string | null> {
  const [file] = await loadFiles([path], version.tree);
  return file ? file.text : null;
}

export type DeletedFile = { path: string; oid: string; text: string; at: Date; by: string };

type Entry = { name: string; oid: string; type: string; binary: boolean };

async function foldersAt(at: { root: string; path: string }[]): Promise<({ oid: string; entries: Entry[] } | null)[]> {
  const parts = [];
  for (let i = 0; i < at.length; i += 200) parts.push(at.slice(i, i + 200));
  const answers = await Promise.all(
    parts.map((part) => api<{ trees: ({ oid: string; entries: Entry[] } | null)[] }>('trees', { at: part })),
  );
  return answers.flatMap((a) => a.trees);
}

export async function deletedFiles(folder: string, { last = 40, text = true } = {}): Promise<DeletedFile[]> {
  const history = await graphql<{
    repository: { ref: { target: { history: { nodes: (HistoryNode & { parents: { nodes: { tree: { oid: string } }[] } })[] } } } };
  }>(
    `query($owner: String!, $name: String!, $path: String!) { repository(owner: $owner, name: $name) {
      ref(qualifiedName: ${JSON.stringify(`refs/heads/${REPO.branch}`)}) { target { ... on Commit {
        history(first: ${last}, path: $path) {
          nodes { ${NODE} parents(first: 1) { nodes { tree { oid } } } }
        }
      } } }
    } }`,
    { owner: REPO.owner, name: REPO.name, path: folder },
  );
  const commits = history.repository.ref.target.history.nodes;
  if (!commits.length) return [];
  const sides = commits.flatMap((c) => [c.tree.oid, c.parents.nodes[0]?.tree.oid]);
  const roots = await foldersAt(sides.flatMap((root) => (root ? [{ root, path: folder }] : [])));
  const found = new Map<string, Entry[]>(roots.flatMap((r) => (r ? [[r.oid, r.entries] as const] : [])));
  let next = 0;
  const rootOid = sides.map((root) => (root ? (roots[next++]?.oid ?? null) : null));

  type Pair = { commit: number; path: string; now: string | null; was: string | null };
  const removed: { commit: number; path: string; oid: string; binary: boolean }[] = [];
  const added = new Set<number>();
  let pairs: Pair[] = commits.map((_, i) => ({ commit: i, path: folder, now: rootOid[2 * i], was: rootOid[2 * i + 1] }));
  pairs = pairs.filter((p) => p.now !== p.was);
  while (pairs.length) {
    const wanted = [...new Set(pairs.flatMap((p) => [p.now, p.was].filter((o): o is string => !!o && !found.has(o))))];
    for (const t of await foldersAt(wanted.map((root) => ({ root, path: '' })))) if (t) found.set(t.oid, t.entries);
    const next: Pair[] = [];
    for (const p of pairs) {
      const now = new Map((p.now ? (found.get(p.now) ?? []) : []).map((e) => [e.name, e]));
      const was = new Map((p.was ? (found.get(p.was) ?? []) : []).map((e) => [e.name, e]));
      for (const [name, e] of was) {
        const there = now.get(name);
        if (there?.oid === e.oid) continue;
        const path = `${p.path}/${name}`;
        if (e.type === 'tree') next.push({ commit: p.commit, path, now: there?.type === 'tree' ? there.oid : null, was: e.oid });
        else if (!there) removed.push({ commit: p.commit, path, oid: e.oid, binary: e.binary });
      }
      for (const [name, e] of now) if (!was.has(name) && (e.type === 'blob' || e.type === 'tree')) added.add(p.commit);
    }
    pairs = next;
  }

  const seen = new Set<string>();
  const gone = removed.sort((a, b) => a.commit - b.commit).filter((r) => !added.has(r.commit) && !seen.has(r.path) && seen.add(r.path));
  if (!gone.length) return [];
  const now = (await listFiles({ paths: gone.map((r) => r.path) })).paths;
  const deleted = gone.filter((_, i) => !now[i]);
  if (!deleted.length) return [];
  const files = text
    ? await withTexts(deleted.map((r) => ({ path: r.path, oid: r.oid, binary: r.binary })))
    : deleted.map((r) => ({ text: '' }));
  return deleted.map((r, i) => {
    const { at, by } = versionOf(commits[r.commit]);
    return { path: r.path, oid: r.oid, text: files[i].text, at, by };
  });
}
