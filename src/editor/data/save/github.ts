import { config } from '@site/config';
import { blobId } from '../../../../lib/git.mjs';
import type { PromotionEntry } from '../../../../lib/promotions.mjs';
import { editorTextOf } from '../../../../lib/storage/pageFileBlocks.mjs';
import { FOOTER, isJsonIn, isPageFilePath, isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { t } from '../../../i18n';
import type { ChangedTimes, Times } from '../../../scheduleTimes.mjs';
import type { SiteMenus } from '../../../standard/site';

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

async function request<T>(base: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    cache: 'no-store',
    ...(body === undefined
      ? {}
      : body instanceof FormData
        ? { method: 'POST', body }
        : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (res.status === 401) throw new AuthError(t.app.loggedOut);
  const json = await res.json().catch(() => ({}));
  if (res.status === 409) {
    const conflict = new ConflictError(json.conflict === 'exists' ? t.app.fileExists : t.app.changedElsewhere);
    conflict.exists = json.conflict === 'exists';
    throw conflict;
  }
  if (res.status === 422) throw new Error(json.error);
  if (!res.ok) throw new Error(json.error ?? t.app.githubAnswered(json.status ?? res.status));
  return json;
}

const api = <T>(path: string, body?: unknown) => request<T>('/api/github/', path, body);

let warn = (_text: string) => {};

/** What to do with a warning of the site's gateway, when a change is kept but may not show on the site yet. */
export const onWarning = (run: typeof warn) => void (warn = run);

async function content<T>(path: string, body?: unknown): Promise<T> {
  const answer = await request<T & { warnings?: string[] }>('/api/content/', path, body);
  answer.warnings?.forEach((text) => warn(text));
  return answer;
}

type Page = RepoFile & { at: string };

export type HeaderEntry = { id: string; name: string; default: boolean; archived: boolean; usedOn: string[] };

let database: boolean | undefined;

const hasDatabase = () => database !== false;

let uploads = false;

export const takesUploads = () => uploads;

let local = false;

export const isLocal = () => local;

export const headerList = (action: string, input: object = {}): Promise<{ headers?: HeaderEntry[] }> =>
  content('documents', { type: 'WPHeader', action, ...input });

export type MenuLinks = { main: string; menus: SiteMenus };
export type MenuState = 'draft' | 'waiting' | 'published';
export type MenuEntry = {
  id: string;
  name: string;
  items: number;
  state: MenuState;
  archived: boolean;
  usedOn: { type: string; name?: string }[];
};

export const menuList = <T = { menus?: MenuEntry[]; id?: string }>(action: string, input: object = {}): Promise<T> =>
  content<T>('documents', { type: 'SiteNavigationElement', action, ...input });

export type PromotionPage = { id: string; name: string; url: string; tags: string[] };
export type PromotionList = { id?: string; timed: boolean; pages: PromotionPage[]; promotions: PromotionEntry[] };

export const changePromotions = (action: string, input: object): Promise<Omit<PromotionList, 'pages'>> =>
  content('documents', { type: 'WebPageElement', action, ...input });

export const promotionLinks = (): Promise<{ promotions?: Record<string, any>[] }> =>
  content('documents', { type: 'WebPageElement', action: 'links' });

export type PromotionUses = { promotion: Record<string, any>; blocks: string[] }[];

export async function promotionUses(): Promise<PromotionUses> {
  const { promotions = [] } = await content<{ promotions?: PromotionUses }>('documents', { type: 'WebPageElement', action: 'uses' });
  return promotions;
}

export async function loadPromotions(): Promise<PromotionList> {
  const {
    timed = false,
    pages = [],
    promotions = [],
  } = await content<Partial<PromotionList>>('documents', { type: 'WebPageElement', action: 'list' });
  return { timed, pages, promotions };
}

export type OpenedPage = {
  page: Record<string, any> | null;
  rows?: Record<string, any>[];
  status?: 'draft' | 'scheduled' | 'changed' | 'published';
  times?: Times;
  shells?: string[];
};

export const openPage = (page: { url: string } | { id: string }): Promise<OpenedPage> =>
  content('documents', { type: 'WebPage', action: 'open', ...page });

export type SavedPage = Omit<OpenedPage, 'page'> & { page: Record<string, any> };

const savedAtOf = (rows: Record<string, any>[] = []) => Object.fromEntries(rows.map((row) => [row['@id'], row.dateModified]));

/** `rows` are the blocks that are new to the page or changed, and their media. `opened` are those that the page was opened with. */
export const savePage = (page: Record<string, any>, rows: Record<string, any>[], opened?: Record<string, any>[]): Promise<SavedPage> =>
  content('documents', { type: 'WebPage', action: 'save', page, rows, openedAt: page.dateModified ?? null, blocks: savedAtOf(opened) });

const changePage = (action: string, { page, rows }: SavedPage, change = {}): Promise<SavedPage> =>
  content('documents', {
    type: 'WebPage',
    action,
    id: page['@id'],
    openedAt: page.dateModified,
    blocks: savedAtOf(rows),
    ...change,
  });

export const publishPage = (saved: SavedPage) => changePage('publish', saved);
export const scheduleVersion = (saved: SavedPage, times: ChangedTimes) => changePage('schedule', saved, { times });
export const unpublishVersion = (saved: SavedPage, redirect?: string) => changePage('unpublish', saved, { redirect });

export const redirectsFor = async ({ '@id': id }: Record<string, any>): Promise<Record<string, any>[] | null> =>
  (await content<{ pages: Record<string, any>[] | null }>('documents', { type: 'WebPage', action: 'redirects', id })).pages;

export const inCookieList = (path: string) => isJsonIn(path, config.cookieList);

const isContent = (path: string) =>
  isPageFilePath(path) ||
  path === config.colors ||
  path === FOOTER ||
  (hasDatabase() && (inCookieList(path) || isUploadPath(path) || isJsonIn(path, config.fileRecords)));

const inFolder = (path: string, folder: string) => path.startsWith(`${folder}/`) || (folder === config.folders.media && isUploadPath(path));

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

/** `times` is there for a page or post of the database: when it is published and unpublished, and the file its visitors are sent to. */
export type RepoFile = { path: string; oid: string; text: string; times?: Times };

export type Head = { commit: string; tree: string };

type Listed = { path: string; oid: string; binary: boolean };

const known = new Map<string, string>();

/** The texts of deleted files as git holds them, by path: a page that is put back is saved as it was, with the IDs of its blocks. */
const removedTexts = new Map<string, string>();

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
  const textOf = ({ path, oid }: Listed) => {
    const text = known.get(oid) ?? '';
    return isPageFilePath(path) ? editorTextOf(text) : text;
  };
  return listed.map((f) => ({ path: f.path, oid: f.oid, text: f.binary ? '' : textOf(f) }));
}

type Files = Head & { folders: Listed[][]; paths: (Listed | null)[] };

const listFiles = (ask: { tree?: string; folders?: string[]; depth?: number; paths?: string[] }) => api<Files>('files', ask);

export async function head(): Promise<Head> {
  const [git, held] = await Promise.all([api<Head>('head'), content<{ token: string; uploads?: boolean; local?: boolean }>('head')]);
  const { token } = held;
  database = token !== '';
  uploads = !!held.uploads;
  local = !!held.local;
  return token ? { ...git, commit: `${git.commit}+${token}` } : git;
}

const MOST_REPAIRS = 6;

/** Gives copied page files IDs of their own. @param answer the path of the page a person named as the original, and the pages it was chosen between
 * @returns repaired: the files that changed, unclear: the pages to choose the original between */
export async function repairCopies(answer: { original?: string; choices?: string[] } = {}) {
  const repaired: string[] = [];
  let unclear: string[][] = [];
  let isDone = false;
  for (let round = 0; !isDone && round < MOST_REPAIRS; round++) {
    const found = await api<{ repaired: string[]; unclear: string[][]; isDone: boolean }>('copies', round ? {} : answer);
    repaired.push(...found.repaired);
    ({ unclear, isDone } = found);
  }
  return { repaired, unclear };
}

export async function loadFolders<K extends string>(
  folders: Record<K, string>,
  depth = 3,
  at?: Head,
): Promise<{ folders: Record<K, RepoFile[]>; commit: string }> {
  const keys = Object.keys(folders) as K[];
  const [listed, held] = await Promise.all([
    listFiles({ tree: at?.tree, folders: keys.map((k) => folders[k]), depth }),
    hasDatabase() ? content<{ files: Page[]; token: string }>('list', {}) : { files: [] as Page[], token: '' },
  ]);
  const pages = held.files;
  rememberTexts(pages);
  database = held.token !== '';
  const inGit = listed.folders.map((folder) => folder.filter((f) => !(database && inCookieList(f.path))));
  const files = await withTexts(inGit.flat());
  const byPath = new Map(files.map((f) => [f.path, f]));
  const fromGit = keys.map((k, i) => inGit[i].map((f) => byPath.get(f.path)!));
  const merged = keys.map((k, i) => {
    const here = pages.filter((p) => inFolder(p.path, folders[k]));
    return [...fromGit[i].filter((f) => !here.some((p) => p.path === f.path)), ...here.map(asFile)];
  });
  return {
    folders: Object.fromEntries(keys.map((k, i) => [k, merged[i]])) as Record<K, RepoFile[]>,
    commit: at?.commit ?? listed.commit,
  };
}

export async function loadFiles(paths: string[], tree?: string): Promise<RepoFile[]> {
  const pages = !tree && hasDatabase() ? await pagesAt(paths) : [];
  const rest = paths.filter((p) => !pages.some((f) => f.path === p) && !(!tree && database && inCookieList(p)));
  const listed: { paths: (Listed | null)[] } = rest.length ? await listFiles({ tree, paths: rest }) : { paths: [] };
  const found = await withTexts(listed.paths.filter((f): f is Listed => !!f));
  return paths.flatMap((p) => {
    const file = pages.find((f) => f.path === p) ?? found.find((f) => f.path === p);
    return file ? [asFile(file)] : [];
  });
}

async function pagesAt(paths: string[]): Promise<Page[]> {
  const wanted = paths.filter(isContent);
  if (!wanted.length) return [];
  const { files } = await content<{ files: Page[] }>('get', { paths: wanted });
  rememberTexts(files);
  return files;
}

const asFile = ({ path, oid, text, times }: RepoFile): RepoFile => ({ path, oid, text, ...(times && { times }) });

export const keepsPages = () => !!database;

export const schedulePage = (path: string, times: ChangedTimes): Promise<Times> =>
  content<{ times: Times }>('schedule', { path, ...times }).then((answer) => answer.times);

export async function unpublishPage({ path, oid }: RepoFile, redirect: string): Promise<RepoFile> {
  const { file } = await content<{ file: Page }>('unpublish', { path, oid, redirect: redirect || null });
  rememberTexts([file]);
  return asFile(file);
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

export async function savedAt(all: string[]): Promise<Record<string, Date>> {
  const pages = hasDatabase() ? await pagesAt(all) : [];
  const paths = all.filter((p) => !pages.some((f) => f.path === p));
  const times = await gitSavedAt(paths);
  return { ...times, ...Object.fromEntries(pages.map((f) => [f.path, new Date(f.at)])) };
}

async function gitSavedAt(paths: string[]): Promise<Record<string, Date>> {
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

export type Change = {
  path: string;
  content: string | Uint8Array | null;
  oid: string | null;
  restore?: string;
  from?: string;
  publishTime?: string | null;
  times?: ChangedTimes;
};

export async function upload(name: string, file: Blob, sizes: Blob[] = []): Promise<RepoFile[]> {
  const form = new FormData();
  form.append('file', file, name);
  for (const size of sizes) form.append('sizes', size);
  const { files } = await content<{ files: Page[] }>('upload', form);
  rememberTexts(files);
  return files.map(asFile);
}

export type Saved = { commit: string; blobs: Record<string, string> };

function asDeleted({ path, oid, content }: Change) {
  const text = oid === null ? removedTexts.get(path) : undefined;
  return text !== undefined && editorTextOf(text) === content ? text : content;
}

export async function commit(message: string, sent: Change[]): Promise<Saved> {
  const changes = sent.map((c) => ({ ...c, content: asDeleted(c) }));
  const held = changes.filter((c) => isContent(c.path) && (c.content === null || typeof c.content === 'string'));
  type Answer = { saved: Record<string, string>; git: string[]; commit?: string };
  const save = async (list: Change[]): Promise<Answer> =>
    list.length
      ? content<Answer>('save', {
          message,
          changes: list.map(({ content: text, ...change }) => ({ ...change, content: text })),
        })
      : { saved: {}, git: [], commit: '' };
  const removedCookie = (c: Change) => c.content === null && inCookieList(c.path);
  const answer = await save(held.filter((c) => !removedCookie(c)));
  const toGit = changes.filter((c) => !held.includes(c) || answer.git.includes(c.path));
  const saved = toGit.length
    ? await api<Saved>('commit', {
        message,
        changes: toGit.map(({ path, oid, content }) => ({
          path,
          oid,
          content: content === null ? null : base64(typeof content === 'string' ? new TextEncoder().encode(content) : content),
        })),
      })
    : { commit: '', blobs: {} };
  await save(held.filter(removedCookie));
  const blobs = { ...saved.blobs, ...answer.saved };
  for (const c of changes) if (typeof c.content === 'string' && blobs[c.path]) known.set(blobs[c.path], c.content);
  return { commit: saved.commit || answer.commit || '', blobs };
}

export function base64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export type Version = { commit: string; tree: string; at: Date; by: string };
export type Publication = { id: string; operation: 'publish' | 'unpublish'; at: Date; by: string };
export type Versions = { versions: Version[]; publications?: Publication[]; more: string | null };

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

export async function versionsOf(path: string, after?: string): Promise<Versions> {
  if (!after && (isPageFilePath(path) || inCookieList(path)) && hasDatabase()) {
    const { revisions, publications } = await content<{
      revisions: { id: string; at: string; by: string }[];
      publications?: (Omit<Publication, 'at'> & { at: string })[];
    }>('history', { path });
    if (revisions.length)
      return {
        versions: revisions.map((r) => ({ commit: r.id, tree: '', at: new Date(r.at), by: r.by })),
        publications: publications?.map((p) => ({ ...p, at: new Date(p.at) })),
        more: null,
      };
  }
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
  if (!version.tree) return (await content<{ text: string | null }>('history', { path, revision: version.commit })).text;
  const [file] = await loadFiles([path], version.tree);
  return file ? file.text : null;
}

export type DeletedFile = { id?: string; path: string; oid: string; text: string; at: Date; by: string };

type Entry = { name: string; oid: string; type: string; binary: boolean };

async function foldersAt(at: { root: string; path: string }[]): Promise<({ oid: string; entries: Entry[] } | null)[]> {
  const parts = [];
  for (let i = 0; i < at.length; i += 200) parts.push(at.slice(i, i + 200));
  const answers = await Promise.all(
    parts.map((part) => api<{ trees: ({ oid: string; entries: Entry[] } | null)[] }>('trees', { at: part })),
  );
  return answers.flatMap((a) => a.trees);
}

export async function deletedFiles(folder: string, options: { last?: number; text?: boolean } = {}): Promise<DeletedFile[]> {
  const [fromGit, archived] = await Promise.all([
    database && folder === config.cookieList ? [] : gitDeletedFiles(folder, options),
    hasDatabase()
      ? content<{ archived: (Page & { id?: string })[] }>('list', { deleted: folder }).then((answer) =>
          answer.archived.filter((p) => inFolder(p.path, folder)),
        )
      : [],
  ]);
  const fromDatabase = archived.map((p) => ({
    id: p.id,
    path: p.path,
    oid: p.oid,
    text: options.text === false ? '' : p.text,
    at: new Date(p.at),
    by: '',
  }));
  return [...fromDatabase, ...fromGit].sort((a, b) => b.at.getTime() - a.at.getTime());
}

async function gitDeletedFiles(folder: string, { last = 40, text = true } = {}): Promise<DeletedFile[]> {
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
  const removedPages = text ? deleted.filter(({ path }) => isPageFilePath(path)) : [];
  for (const { oid } of removedPages) known.delete(oid);
  const files = text
    ? await withTexts(deleted.map((r) => ({ path: r.path, oid: r.oid, binary: r.binary })))
    : deleted.map((r) => ({ text: '' }));
  for (const { path, oid } of removedPages) removedTexts.set(path, known.get(oid) ?? '');
  return deleted.map((r, i) => {
    const { at, by } = versionOf(commits[r.commit]);
    return { path: r.path, oid: r.oid, text: files[i].text, at, by };
  });
}
