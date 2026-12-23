import type { RepoFile } from '../../data/save/github';
import { isOver, untilTime } from '../../../../lib/notice.mjs';
import { isUnlisted, hiddenFromSearch } from '../../../../lib/status.mjs';
import { when } from '../../../when';
import { t, locale } from '../../../i18n';
import { type Collection, byText, entryData } from '../../../schema';
import { isEntryPath } from '../../../../lib/ownList.mjs';
import { waitingOf } from '../../data/save/pageVersions.mjs';
import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';
import { firstImage } from '../../data/seo/seo';
import { countsOf, config } from '@site/editor';

export type Item = {
  href: string;
  title: string;
  detail: string;
  date?: string;
  status?: string;
  versions?: { text: string; title?: string };
  hidden?: boolean;
  image?: string;
  fresh?: boolean;
  state?: State;
  unfinished?: boolean;
  file?: RepoFile;
  path?: string;
  count?: number | null;
  kind?: string;
  shownOn?: { everywhere: boolean; pages: string[]; tags: string[] };
  on?: boolean;
  picks?: Record<string, string[]>;
};

export type State = 'published' | 'draft' | 'unlisted' | 'scheduled';

export const STATES: State[] = ['published', 'draft', 'unlisted', 'scheduled'];

type Waiting = { publishAt?: string } | undefined;

const stateOf = (d: Record<string, unknown>, w?: Waiting, post = false): State =>
  d.status === 'draft'
    ? w?.publishAt
      ? 'scheduled'
      : 'draft'
    : d.status === 'scheduled' && !isOver(String(d.publishAt ?? ''))
      ? 'scheduled'
      : post && isUnlisted(d)
        ? 'unlisted'
        : 'published';

function statusOf(d: Record<string, unknown>, w?: Waiting, post = false): string | undefined {
  const timed = (time: unknown, text: (when: string) => string, plain: string) => {
    const at = untilTime(String(time ?? ''));
    return at === null ? plain : text(when(new Date(at)));
  };
  if (d.status === 'draft')
    return w?.publishAt ? timed(w.publishAt, t.library.status.scheduledAt, t.library.status.scheduled) : t.library.status.draft;
  if (d.status === 'scheduled' && !isOver(String(d.publishAt ?? '')))
    return timed(d.publishAt, t.library.status.scheduledAt, t.library.status.scheduled);
  if (!w) return post && isUnlisted(d) ? t.library.status.unlisted : undefined;
  return timed(w.publishAt, t.library.status.scheduledChanges, t.library.status.unpublishedChanges);
}

function versionsOf(d: Record<string, unknown>, w?: Waiting): { text: string; title?: string } {
  const v = t.library.versions;
  const scheduled = (time: unknown) => {
    const at = untilTime(String(time ?? ''));
    if (at === null) return { text: v.scheduled };
    const date = new Date(at);
    return {
      text: v.scheduledOn(date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })),
      title: t.library.status.scheduledAt(when(date)),
    };
  };
  if (d.status === 'draft') return w?.publishAt ? scheduled(w.publishAt) : { text: v.draft };
  if (d.status === 'scheduled' && !isOver(String(d.publishAt ?? ''))) return scheduled(d.publishAt);
  if (!w) return { text: v.published };
  const next = w.publishAt ? scheduled(w.publishAt) : { text: v.draft };
  return { text: `${v.published} · ${next.text}`, title: next.title };
}

export function itemsOf(collection: Collection, files: RepoFile[]): Item[] {
  if (collection.kind === 'files') return collection.files.map((f) => ({ href: `#${f.file}`, title: f.label, detail: f.view }));
  const own = files.filter((f) => f.path.startsWith(`${collection.folder}/`) && (collection.kind !== 'folder' || isEntryPath(f.path)));
  if (collection.kind === 'markdown') {
    const waiting = waitingOf(files);
    const items: Item[] = own
      .filter((f) => f.path.endsWith('.md'))
      .map((file) => {
        const d = readFields(splitFrontmatter(file.text).yaml);
        const detail = collection.id === 'blog' ? String(d.date ?? '') : '';
        const date = collection.id === 'blog' ? detail : undefined;
        const post = collection.id === 'blog';
        const body = splitFrontmatter(file.text).body;
        const image = String(d.shareImage || d.image || firstImage(body) || '');
        const path = String(d.path ?? `/${file.path.slice(collection.folder.length + 1).replace(/(\/index)?\.md$/, '')}/`);
        return {
          href: `#${file.path}`,
          title: String(d.title ?? file.path),
          detail,
          date,
          status: statusOf(d, waiting.get(file.path), collection.id === 'blog'),
          versions: versionsOf(d, waiting.get(file.path)),
          hidden: post ? isUnlisted(d) : hiddenFromSearch(d, 'page'),
          image: image || undefined,
          state: stateOf(d, waiting.get(file.path), collection.id === 'blog'),
          unfinished:
            !['published', 'unlisted'].includes(stateOf(d, waiting.get(file.path), collection.id === 'blog')) || !!waiting.get(file.path),
          file,
          path,
          picks: Object.fromEntries(
            collection.fields
              .filter((f) => f.type === 'relation' && f.multiple)
              .map((f) => [f.name, Array.isArray(d[f.name]) ? (d[f.name] as unknown[]).map(String) : []]),
          ),
        };
      });
    return items.sort((a, b) => (collection.id === 'blog' ? b.detail.localeCompare(a.detail) : byText(a.title, b.title)));
  }
  const items = own
    .filter((f) => f.path.endsWith('.json'))
    .map((file) => ({ file, data: entryData(collection, file.text, files) }))
    .sort(
      (a, b) =>
        (collection.orderable ? Number(a.data.order) - Number(b.data.order) : 0) ||
        byText(collection.summary(a.data), collection.summary(b.data)),
    );
  const count = countsOf(collection, files);
  const kinds = collection.fields.find((f) => f.name === collection.kinds)?.options ?? [];
  const kindLabel = (data: Record<string, unknown>) =>
    kinds.find((o) => o.value === (data[collection.kinds!] ?? kinds[0]?.value))?.label ?? '';
  const on = collection.shownOn;
  const onOff = collection.fields.find((f) => f.name === collection.onOff);
  const fresh = collection.fresh;
  return items.map(({ file, data }) => ({
    href: `#${file.path}`,
    ...(fresh && data[fresh.field] === true ? { fresh: true, status: fresh.label(data) } : {}),
    title: collection.summary(data) || kindLabel(data),
    detail: collection.kinds ? kindLabel(data) : (collection.detail?.(data) ?? ''),
    picks: Object.fromEntries(
      (collection.filters ?? []).map(({ field: name }) => {
        const value = data[name] ?? collection.fields.find((f) => f.name === name)?.default;
        return [name, value == null || value === '' ? [] : [String(value)]];
      }),
    ),
    count: count(file),
    file,
    kind: collection.kinds ? kindLabel(data) : undefined,
    shownOn: on && {
      everywhere: !!on.everywhere && data[on.everywhere.field] === on.everywhere.is,
      pages: Array.isArray(data[on.pages]) ? (data[on.pages] as unknown[]).map(String) : [],
      tags: on.tags && Array.isArray(data[on.tags]) ? (data[on.tags] as unknown[]).map(String) : [],
    },
    on: onOff && (data[onOff.name] ?? onOff.default) !== false,
  }));
}

export type Branch = { key: string; item: Item; children: Branch[] };

type MenuEntry = { label: string; href: string; children?: MenuEntry[] };

export function menuOf(items: Item[], files: RepoFile[]): { menu: Branch[]; rest: Item[] } {
  let entries: MenuEntry[] = [];
  try {
    entries = JSON.parse(files.find((f) => f.path === config.menu)?.text ?? '{}').items ?? [];
  } catch {}
  const used = new Set<Item>();
  const branch = (e: MenuEntry, key: string): Branch => {
    const page = items.find((i) => i.path === e.href.replace(/#.*/, ''));
    if (page) used.add(page);
    return {
      key,
      item: { ...(page ?? { href: '', detail: '' }), title: e.label },
      children: (e.children ?? []).map((c, i) => branch(c, `${key}-${i}`)),
    };
  };
  const menu = entries.map((e, i) => branch(e, `m${i}`));
  return { menu, rest: items.filter((i) => !used.has(i)).sort((a, b) => byText(a.title, b.title)) };
}

export type Sort = 'newest' | 'oldest' | 'az' | 'za' | 'type';

export const sortLabel = (c: Collection, s: Sort) => {
  const { sorts } = t.library;
  return c.id === 'pages' && s === 'newest' ? sorts.savedNewest : c.id === 'pages' && s === 'oldest' ? sorts.savedOldest : sorts[s];
};

const byTitle = (a: Item, b: Item) => byText(a.title, b.title);

export const compare: Record<Sort, (a: Item, b: Item) => number> = {
  newest: (a, b) => (b.date ?? '').localeCompare(a.date ?? '') || byTitle(a, b),
  oldest: (a, b) => (a.date ?? '').localeCompare(b.date ?? '') || byTitle(a, b),
  az: byTitle,
  za: (a, b) => byTitle(b, a),
  type: (a, b) => byText(a.kind ?? '', b.kind ?? '') || byTitle(a, b),
};
