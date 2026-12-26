import { config } from '@site/config';
import type { Change, RepoFile } from './editor/data/save/github';
import { blobId } from '../lib/git.mjs';
import { locale, t } from './i18n';
import { hooksOf, type AppHook } from '../lib/hooks';
import { declaredHosts } from './editor/data/store/sectionChoice.mjs';
import type { StoreLicenses } from './editor/data/store/licenseData';
import { APP_API, APP_APIS, ICON_PACK_APIS, THEME_API } from '../lib/contracts.mjs';
import { RECORD, STANDARD, isText, validApp, validIconPack, validTheme } from '../lib/storeEntries.mjs';
import { categoryOf, roleOf, type Category, type Role } from '../lib/storeCategories.mjs';
import { timedFetch } from './editor/data/store/storeFetch';
import { appChanges as appChangesIn } from '../lib/appChanges.mjs';
import { placesOf, type AppPlaces } from '../lib/appPlaces.mjs';
import type { AppManifest } from '../lib/appManifest.mjs';
import { folderChanges } from '../lib/folderChanges.mjs';
import { STORE_PACKS_FOLDER } from '../site/iconPacks.mjs';

export { APP_API, THEME_API };

export type AppCategory = Category;

export type StoreFile = { path: string; oid: string };

export type StoreAdd = { label: string; icon: string; hint?: string };

export type AppNeeds = {
  pages: boolean;
  loads: string[];
  sends: string[];
  server: boolean;
  build: boolean;
  changes?: AppHook[];
  widgets?: boolean;
  places?: AppPlaces;
  reads?: string[];
  hosts?: string[];
  permissions?: unknown;
};

export function needsOf(files: string[], widgets = false, manifest: AppManifest | null = null): AppNeeds {
  const csp: Partial<Record<string, string[]>> = manifest?.csp ?? {};
  const hosts = (kinds: string[]) => [...new Set(kinds.flatMap((k) => csp[k] ?? []).map((a) => a.replace(/^https:\/\//, '')))].sort();
  const declared = declaredHosts(manifest);
  return {
    pages: files.some((f) => f.startsWith('slots/')),
    loads: hosts(Object.keys(csp).filter((kind) => kind !== 'form')),
    sends: hosts(['form']),
    server: files.includes('worker.js'),
    build: files.includes('build.mjs') || files.includes('after-build.ts'),
    changes: hooksOf(files).hooks,
    widgets,
    places: placesOf(files, manifest),
    ...(manifest?.reads?.length ? { reads: [...manifest.reads] } : {}),
    ...(declared.length ? { hosts: declared } : {}),
    ...(manifest?.permissions ? { permissions: manifest.permissions } : {}),
  };
}

export type AppCookie = { name?: string; provider?: string; purpose: string; duration?: string; category?: string; when?: string };

export type AppShot = { shows: string; label: string; values?: Record<string, unknown> };

export type AppScreenshot = { file: string; label: string };

export { shotOf, shotFile, shotFiles } from '../lib/appShots.mjs';

export const SCREENSHOTS = 'screenshots';

export type StoreApp = {
  id: string;
  handle?: string;
  version: string;
  api: number;
  label: string;
  publisher: string;
  icon: string;
  hint: string;
  description?: string;
  releaseNotes?: Record<string, string>;
  category?: AppCategory;
  subcategory?: string;
  service?: string;
  mcp?: { server: string; auth?: string; tools?: string[] };
  keywords?: string[];
  needs?: AppNeeds;
  notifies?: string[];
  cookies?: AppCookie[];
  consent?: boolean;
  screenshots?: AppScreenshot[];
  licenses?: StoreLicenses;
  adds: { blocks: StoreAdd[]; lists: StoreAdd[]; kinds: (StoreAdd & { list: string })[] };
  texts?: Partial<Record<string, Record<string, string>>>;
  files: StoreFile[];
};

export type StoreTheme = {
  id: string;
  handle?: string;
  version: string;
  api: number;
  name: string;
  author: string;
  icon: string;
  score?: number;
  measured?: string;
  category?: Category;
  subcategory?: string;
  description?: Record<string, string>;
  highlights?: Record<string, string[]>;
  releaseNotes?: Record<string, Record<string, string>>;
  screenshots?: { file: string; key: string }[];
  licenses?: StoreLicenses;
  iconPacks?: { id: string; name: string; author: string; license: string }[];
  files: StoreFile[];
};

export type StoreIconPack = {
  id: string;
  handle?: string;
  version: string;
  api: number;
  name: string;
  author: string;
  license: string;
  style?: string;
  description?: Record<string, string>;
  releaseNotes?: Record<string, Record<string, string>>;
  licenses?: StoreLicenses;
  samples: string[];
  files: StoreFile[];
};

export type ShownIconPack = Omit<StoreIconPack, 'description' | 'releaseNotes'> & {
  description?: string;
  releaseNotes?: Record<string, string>;
  words: string;
};

export type ShownTheme = Omit<StoreTheme, 'description' | 'highlights' | 'releaseNotes'> & {
  description?: string;
  highlights: string[];
  releaseNotes?: Record<string, string>;
  words: string;
};

export type ShownApp = StoreApp & { role: Role; written: string; words: string };

export type StoreRecord = { version: string; ref: string; files: StoreFile[] };

export const STORE_ROUTE = 'settings/appstore';
export const INSTALLED_ROUTE = 'installed';
export const STORE_THEMES = 'appearance/theme-store';
export const DEVELOPER_ROUTE = 'apps/developer';

export const appFolder = (id: string) => `${config.apps.folder}/${id}`;
export const themeFolder = (id: string) => `${config.themes}/${id}`;
export const iconPackFolder = (id: string) => `${STORE_PACKS_FOLDER}/${id}`;
export const STANDARD_THEME = STANDARD;
export { RECORD };

export function newer(a: string, b: string): boolean {
  const parts = (v: string) => v.split(/[.-]/).map((n) => Number.parseInt(n, 10) || 0);
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  return false;
}

export const breaking = (a: string, b: string) => (Number.parseInt(a, 10) || 0) > (Number.parseInt(b, 10) || 0);

export function notesSince(notes: Record<string, string> | undefined, from: string, to: string): { version: string; text: string }[] {
  return Object.entries(notes ?? {})
    .filter(([v, text]) => isText(text) && newer(v, from) && !newer(v, to))
    .sort(([a], [b]) => (newer(a, b) ? -1 : 1))
    .map(([version, text]) => ({ version, text }));
}

const notesOf = (x: unknown) =>
  x && typeof x === 'object' && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).filter((e): e is [string, string] => isText(e[1])))
    : undefined;

const validStoreApp = (a: any): a is StoreApp => validApp(a, APP_APIS);
const validStoreTheme = (x: any): x is StoreTheme => validTheme(x, THEME_API);

export function catalogApps(text: string): ShownApp[] {
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    return [];
  }
  const apps: unknown[] = Array.isArray(json?.apps) ? json.apps : [];
  return apps.filter(validStoreApp).map((a) => {
    const own = a.texts?.[locale];
    const say = (s: string) => own?.[s] ?? s;
    const add = <A extends StoreAdd>(x: A): A => ({ ...x, label: say(x.label), ...(x.hint ? { hint: say(x.hint) } : {}) });
    const keywords = a.keywords ?? [];
    const { category, subcategory, ...rest } = a;
    return {
      ...rest,
      ...categoryOf(category, subcategory),
      role: roleOf(a),
      label: say(a.label),
      hint: say(a.hint),
      ...(a.description ? { description: say(a.description) } : {}),
      releaseNotes: Object.fromEntries(Object.entries(notesOf(a.releaseNotes) ?? {}).map(([v, x]) => [v, say(x)])),
      keywords: keywords.map(say),
      notifies: (Array.isArray(a.notifies) ? a.notifies : []).filter(isText).map(say),
      cookies: (Array.isArray(a.cookies) ? a.cookies : [])
        .filter((c) => isText(c?.purpose))
        .map((c) => ({
          ...c,
          purpose: say(c.purpose),
          ...(c.duration ? { duration: say(c.duration) } : {}),
        })),
      screenshots: (Array.isArray(a.screenshots) ? a.screenshots : [])
        .filter((x) => isText(x?.file) && isText(x?.label) && a.files.some((f) => f.path === `${SCREENSHOTS}/${x.file}`))
        .map((x) => ({ ...x, label: say(x.label) })),
      adds: { blocks: a.adds.blocks.map(add), lists: a.adds.lists.map(add), kinds: a.adds.kinds.map(add) },
      written: a.label,
      words: [a.label, a.hint, a.publisher, ...keywords, ...[a.label, a.hint, ...keywords].map(say)].join(' ').toLowerCase(),
    };
  });
}

export function catalogThemes(text: string): ShownTheme[] {
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    return [];
  }
  const themes: unknown[] = Array.isArray(json?.themes) ? json.themes : [];
  const inLocale = <T>(x?: Record<string, T>) => x && (x[locale] ?? Object.values(x)[0]);
  return themes.filter(validStoreTheme).map((x) => {
    const description = inLocale(x.description);
    const highlights = inLocale(x.highlights) ?? [];
    const { category, subcategory, ...rest } = x;
    return {
      ...rest,
      ...categoryOf(category, subcategory),
      description: typeof description === 'string' ? description : undefined,
      highlights: Array.isArray(highlights) ? highlights.filter(isText) : [],
      releaseNotes: notesOf(inLocale(x.releaseNotes)),
      screenshots: (Array.isArray(x.screenshots) ? x.screenshots : []).filter(
        (s) => isText(s?.file) && isText(s?.key) && x.files.some((f) => f.path === `${SCREENSHOTS}/${s.file}`),
      ),
      iconPacks: (Array.isArray(x.iconPacks) ? x.iconPacks : []).filter(
        (p) => [p?.id, p?.name, p?.author, p?.license].every(isText) && x.files.some((f) => f.path === `icon-packs/${p.id}/pack.json`),
      ),
      words: [x.name, x.author, ...Object.values(x.description ?? {}), ...Object.values(x.highlights ?? {}).flat()].join(' ').toLowerCase(),
    };
  });
}

export function catalogIconPacks(text: string): ShownIconPack[] {
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    return [];
  }
  const packs: unknown[] = Array.isArray(json?.icons) ? json.icons : [];
  const inLocale = <T>(x?: Record<string, T>) => x && (x[locale] ?? Object.values(x)[0]);
  return packs
    .filter((x): x is StoreIconPack => validIconPack(x, ICON_PACK_APIS))
    .map((x) => {
      const description = inLocale(x.description);
      return {
        ...x,
        description: typeof description === 'string' ? description : undefined,
        releaseNotes: notesOf(inLocale(x.releaseNotes)),
        samples: (Array.isArray(x.samples) ? x.samples : []).filter(isText),
        words: [x.name, x.author, x.style, ...Object.values(x.description ?? {})].filter(isText).join(' ').toLowerCase(),
      };
    });
}

let catalog: Promise<string> | null = null;

function catalogText(): Promise<string> {
  catalog ??= timedFetch(fetch, '/api/store/catalog').then(
    (res) => {
      if (!res.ok) throw new Error(t.apps.storeFailed);
      return res.text();
    },
    () => {
      throw new Error(t.apps.storeFailed);
    },
  );
  catalog.catch(() => (catalog = null));
  return catalog;
}

export function forgetCatalog(): void {
  catalog = null;
}

export const storeConnected = (): Promise<boolean> =>
  catalogText().then((text) => {
    try {
      return JSON.parse(text)?.connected !== false;
    } catch {
      return true;
    }
  });

export const readCatalog = (): Promise<ShownApp[]> => catalogText().then(catalogApps);

export const readThemes = (): Promise<ShownTheme[]> => catalogText().then(catalogThemes);

export const readIconPacks = (): Promise<ShownIconPack[]> => catalogText().then(catalogIconPacks);

async function readFile(oid: string): Promise<Uint8Array> {
  const res = await timedFetch(fetch, `/api/store/files/${oid}`);
  if (!res.ok) throw new Error(t.apps.storeFailed);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if ((await blobId(bytes)) !== oid) throw new Error(t.apps.storeFailed);
  return bytes;
}

function textOf(bytes: Uint8Array): string | null {
  if (bytes.includes(0)) return null;
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

export async function readApp(app: {
  files: StoreFile[];
  label?: string;
  name?: string;
}): Promise<{ path: string; content: string | Uint8Array }[]> {
  return Promise.all(
    app.files.map(async (f) => {
      try {
        const bytes = await readFile(f.oid);
        return { path: f.path, content: textOf(bytes) ?? bytes };
      } catch {
        throw new Error(t.apps.storeBroken(app.label ?? app.name ?? f.path));
      }
    }),
  );
}

export async function readNeeds(app: Pick<StoreApp, 'files' | 'needs'>): Promise<AppNeeds | undefined> {
  const oid = app.files.find((f) => f.path === 'app.json')?.oid;
  if (!oid) return app.needs;
  const manifest: AppManifest = JSON.parse(new TextDecoder().decode(await readFile(oid)));
  return needsOf(
    app.files.map((f) => f.path),
    false,
    manifest,
  );
}

export async function readScreenshots(app: StoreApp): Promise<{ src: string; label: string }[]> {
  const types: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const read = await Promise.all(
    (app.screenshots ?? []).map(async (x) => {
      const oid = app.files.find((f) => f.path === `${SCREENSHOTS}/${x.file}`)?.oid;
      const type = types[x.file.split('.').pop()!.toLowerCase()];
      if (!oid || !type) return null;
      try {
        const bytes = await readFile(oid);
        return { src: URL.createObjectURL(new Blob([bytes as BlobPart], { type })), label: x.label };
      } catch {
        return null;
      }
    }),
  );
  return read.filter((x) => !!x);
}

export async function readThemeScreenshots(theme: Pick<StoreTheme, 'screenshots' | 'files'>): Promise<{ key: string; src: string }[]> {
  const read = await Promise.all(
    (theme.screenshots ?? []).map(async (x) => {
      const oid = theme.files.find((f) => f.path === `${SCREENSHOTS}/${x.file}`)?.oid;
      if (!oid) return null;
      try {
        const bytes = await readFile(oid);
        return { key: x.key, src: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/jpeg' })) };
      } catch {
        return null;
      }
    }),
  );
  return read.filter((x) => !!x);
}

export function themeChanges(
  id: string,
  current: RepoFile[],
  next: { files: { path: string; content: string | Uint8Array }[]; record: StoreRecord } | null,
): Change[] {
  return folderChanges(themeFolder(id), current, next);
}

export function iconPackChanges(
  id: string,
  current: RepoFile[],
  next: { files: { path: string; content: string | Uint8Array }[]; record: StoreRecord } | null,
): Change[] {
  return folderChanges(iconPackFolder(id), current, next);
}

export function appChanges(
  id: string,
  current: RepoFile[],
  next: { files: { path: string; content: string | Uint8Array }[]; record: StoreRecord } | null,
  file: RepoFile | undefined,
): Change[] {
  return appChangesIn(appFolder(id), config.apps.installed, id, current, next, file);
}

export function appJsonIn(current: RepoFile[], root: string): Partial<AppManifest> {
  try {
    return JSON.parse(current.find((f) => f.path === `${root}/app.json`)?.text ?? '{}') ?? {};
  } catch {
    return {};
  }
}

export function recordIn(current: RepoFile[], root: string): StoreRecord | undefined {
  try {
    const record = JSON.parse(current.find((f) => f.path === `${root}/${RECORD}`)?.text ?? '');
    return isText(record?.version) && Array.isArray(record.files) ? record : undefined;
  } catch {
    return undefined;
  }
}

export function changedFiles(id: string, record: StoreRecord, current: RepoFile[], root = appFolder(id)): string[] {
  const folder = `${root}/`;
  const own = current.map((f) => ({ path: f.path.slice(folder.length), oid: f.oid }));
  return [
    ...own.filter((f) => f.path !== RECORD && record.files.find((r) => r.path === f.path)?.oid !== f.oid).map((f) => f.path),
    ...record.files.filter((r) => !own.some((f) => f.path === r.path)).map((r) => r.path),
  ];
}
