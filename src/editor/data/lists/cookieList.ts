import { config } from '@site/config';
import type { Change, RepoFile } from '../save/github';
import { slugify } from '../../../schema';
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

export const inCookieList = (path: string) => path.startsWith(`${config.cookieList}/`) && path.endsWith('.json');

function entryOf(file: RepoFile): Partial<CookieEntry> {
  try {
    return JSON.parse(file.text) ?? {};
  } catch {
    return {};
  }
}

const same = (a: { name?: string; provider?: string }, b: { name?: string; provider?: string }) =>
  a.name === b.name && (a.provider ?? '') === (b.provider ?? '');

export function cookieChanges(app: string, cookies: AppCookie[] | null, files: RepoFile[]): Change[] {
  const list = files.filter((f) => inCookieList(f.path)).map((file) => ({ file, entry: entryOf(file) }));
  const wanted = (cookies ?? []).filter((c) => c.name?.trim());
  const changes: Change[] = list
    .filter(({ entry }) => entry.app === app && !wanted.some((c) => same(c, entry)))
    .map(({ file }) => ({ path: file.path, content: null, oid: file.oid }));
  const taken = new Set(list.map(({ file }) => file.path));
  for (const c of wanted) {
    if (list.some(({ entry }) => same(c, entry))) continue;
    const slug = slugify(`${c.name!.replace(/\*/g, ' x ')} ${c.provider ?? ''}`) || 'cookie';
    let path = `${config.cookieList}/${slug}.json`;
    for (let n = 2; taken.has(path); n++) path = `${config.cookieList}/${slug}-${n}.json`;
    taken.add(path);
    const entry: CookieEntry = {
      name: c.name!,
      provider: c.provider ?? '',
      purpose: c.purpose,
      ...(c.duration ? { duration: c.duration } : {}),
      category: categoryOf(c),
      app,
    };
    changes.push({ path, content: `${JSON.stringify(entry, null, 2)}\n`, oid: null });
  }
  return changes;
}
