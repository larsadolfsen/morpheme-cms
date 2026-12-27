import { config } from '@site/config';
import { inCookieList, type Change, type RepoFile } from '../save/github';
import { slugify } from '../../../schema';
import { apps } from '../blocks/registry';
import { installedApps } from '../../../apps';
import { cookieListPlan } from '../../../../lib/appCookies.mjs';
import { categoryOf, type CookieCategory } from '../../../../lib/cookieCategories.mjs';
import type { AppCookie } from '../../../store';

export type CookieEntry = {
  name: string;
  provider: string;
  purpose: string;
  duration?: string;
  category: CookieCategory;
  app?: string;
  new?: boolean;
  scanned?: boolean;
};

function entryOf(file: RepoFile): Partial<CookieEntry> {
  try {
    return JSON.parse(file.text) ?? {};
  } catch {
    return {};
  }
}

const factsOf = (c: AppCookie) => ({ purpose: c.purpose, duration: c.duration || undefined, category: categoryOf(c) });

const rewritten = ({ file, entry }: { file: RepoFile; entry: Partial<CookieEntry> }, change: Partial<CookieEntry>): Change => ({
  path: file.path,
  content: `${JSON.stringify({ ...entry, ...change }, null, 2)}\n`,
  oid: file.oid,
});

export function cookieChanges(app: string, cookies: AppCookie[] | null, files: RepoFile[]): Change[] {
  const list = files.filter((f) => inCookieList(f.path)).map((file) => ({ file, entry: entryOf(file) }));
  const wanted = (cookies ?? []).filter((c) => c.name?.trim());
  const installed = installedApps(files);
  const others = apps
    .filter((a) => a.id !== app && installed.includes(a.id))
    .map(({ id, cookieList = [] }) => ({ id, cookies: cookieList }));
  const { removed, moved, updated, added } = cookieListPlan(app, wanted, list, others);
  const changes: Change[] = [
    ...removed.map(({ file }) => ({ path: file.path, content: null, oid: file.oid })),
    ...moved.map(({ item, app: next }) => rewritten(item, { app: next })),
    ...updated.map(({ item, cookie }) => rewritten(item, factsOf(cookie))),
  ];
  const taken = new Set(list.map(({ file }) => file.path));
  for (const c of added) {
    const slug = slugify(`${c.name!.replace(/\*/g, ' x ')} ${c.provider ?? ''}`) || 'cookie';
    let path = `${config.cookieList}/${slug}.json`;
    for (let n = 2; taken.has(path); n++) path = `${config.cookieList}/${slug}-${n}.json`;
    taken.add(path);
    const entry: CookieEntry = {
      name: c.name!,
      provider: c.provider ?? '',
      ...factsOf(c),
      app,
    };
    changes.push({ path, content: `${JSON.stringify(entry, null, 2)}\n`, oid: null });
  }
  return changes;
}
