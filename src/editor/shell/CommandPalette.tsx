import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { collectionsFor, companyParts, groups, icons, settings } from '../data/settings/site';
import { menuTree } from '../../../lib/menu.mjs';
import { emptyQuerySections, paletteState, pushRecent, recentShown, type RecentState } from '../../../lib/actionRules.mjs';
import {
  actions,
  ctxGroups,
  filesProvider,
  goActions,
  pagesProvider,
  type ActionGroup,
  type Ctx,
  type EditorAction,
  type PaletteItem,
} from '../data/settings/actions';
import { blockBar } from '../../blockBar';
import { blockCtx } from '../../blockActionList';
import { watchBlockActions } from '../../blockActions';
import { editorCtx, useEditorCtx } from './editorCtx';
import { childrenOf } from './menuChildren';
import { partOf } from '../screens/settings/parts';
import { filesOf, mediaOf } from '../screens/files/files';
import { kindOf } from '../blocks/preview/FileView';
import { publicPath, shownAt } from '../../images';
import { pushSearch, removeSearch, searchesShown } from '../../../lib/recentSearches.mjs';
import { readFields, splitFrontmatter } from '../../../lib/frontmatter.mjs';
import { openNotifications } from './notificationsOpen';
import type { IconRef } from '../../icon';
import { closePalette, togglePalette, usePaletteOpen } from './paletteOpen';
import { forgetRecent, loadRecent, loadSearches, saveRecent, saveSearches } from './paletteRecent';
import { ShortcutsSheet, showShortcuts } from '../../ShortcutsSheet';
import { ariaShortcut, pressed, shortcutText } from './shortcuts';
import { SiteSearchView, type SearchViewItem } from '../../themeUi';
import { t } from '../../i18n';
import type { RepoFile } from '../data/save/github';

const KEY = 'Mod+K';

function pagesOf(files: RepoFile[]) {
  const out: { path: string; title: string; href: string; list: string; icon: string; collection: string }[] = [];
  for (const c of collectionsFor(files)) {
    if (c.kind !== 'markdown') continue;
    for (const f of files) {
      if (!f.path.startsWith(`${c.folder}/`) || !f.path.endsWith('.md')) continue;
      const title = String(readFields(splitFrontmatter(f.text).yaml).title ?? '').trim();
      out.push({
        path: f.path,
        title: title || f.path,
        href: `#${f.path}`,
        list: c.label,
        icon: c.id === 'pages' ? 'description' : 'newspaper',
        collection: c.id,
      });
    }
  }
  return out;
}

function focusHeadingOfNextScreen() {
  const focus = () => {
    const heading = [...document.querySelectorAll<HTMLElement>('h1')].find((h) => h.getClientRects().length > 0);
    if (!heading) return;
    heading.tabIndex = -1;
    heading.style.outline = 'none';
    heading.focus({ preventScroll: true });
  };
  window.addEventListener('hashchange', () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(focus, 0))), {
    once: true,
  });
}

function filesInfo(files: RepoFile[]) {
  return [...mediaOf(files), ...filesOf(files)].flatMap((f) => {
    const src = publicPath(f.path);
    const kind = kindOf(src);
    if (kind === 'image' && !/\.(png|jpe?g|webp|avif|gif|svg)$/i.test(f.path)) return [];
    const word = t.media.kinds[kind].word;
    return [
      {
        path: f.path,
        name: f.path.split('/').pop() ?? f.path,
        src: shownAt(src),
        kind: kind === 'image' ? ('image' as const) : ('file' as const),
        icon: { image: 'image', pdf: 'picture_as_pdf', video: 'video_file', zip: 'folder_zip' }[kind],
        what: word.charAt(0).toUpperCase() + word.slice(1),
      },
    ];
  });
}

const GROUP_ICONS: Record<ActionGroup, string> = {
  go: 'arrow_forward',
  pages: 'description',
  files: 'image',
  page: 'description',
  text: 'text_fields',
  section: 'table_rows',
  insert: 'add',
  block: 'deployed_code',
  table: 'table',
  image: 'image',
  list: 'list',
  setting: 'settings',
  app: 'extension',
};

const SEARCH = 'search:';
const ALL = 'all-results';
type ItemOf = SearchViewItem;

const QUICK = 8;

const FILTERS = ['actions', 'pages', 'posts', 'images', 'files'] as const;
type Filter = (typeof FILTERS)[number];
const FILTER_ICONS: Record<Filter, string> = {
  actions: 'bolt',
  pages: 'description',
  posts: 'newspaper',
  images: 'image',
  files: 'picture_as_pdf',
};

const SUGGESTED_GO = 6;

export function CommandPalette({ route, files }: { route: string; files: RepoFile[] | null }) {
  const open = usePaletteOpen();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<string | undefined>();
  const [recent, setRecent] = useState<RecentState>({ ids: [], counts: {} });
  const [version, setVersion] = useState(0);
  const [searches, setSearches] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [dock, setDock] = useState<{ top: number; left: number; width: number } | undefined>();
  const all = files ?? [];
  const pages = useMemo(() => pagesOf(all), [files]);
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const media = useMemo(() => filesInfo(all), [files]);
  const mediaRef = useRef(media);
  mediaRef.current = media;
  const editor = useEditorCtx();
  const barState = useSyncExternalStore(blockBar.subscribe, blockBar.get, () => null);
  const inBlock = blockCtx(barState);
  const ctx: Ctx = {
    route,
    text: editor.text,
    section: editor.section,
    active: editor.active,
    levels: editor.levels,
    block: inBlock.block,
    table: inBlock.table,
    image: inBlock.image,
  };

  useEffect(() => {
    const navigate = (href: string) => void (location.hash = href);
    const tree = menuTree(
      groups,
      (id: string) => partOf(id, all),
      (id: string) => childrenOf(id, all),
    );
    const rows = settings.map((id) => ({ id, ...partOf(id, all) }));
    const list: EditorAction[] = [
      ...goActions(tree, navigate, rows, t.common.parts.settings),
      {
        id: 'go.settings',
        label: t.common.parts.settings,
        icon: 'settings',
        meaning: 'settings-editor',
        group: 'setting',
        where: {},
        run: () => navigate('#settings'),
      },
      {
        id: 'help.shortcuts',
        label: t.palette.shortcuts,
        icon: 'keyboard',
        group: 'setting',
        where: {},
        words: ['keys', 'hotkeys'],
        run: showShortcuts,
      },
      {
        id: 'palette.clear-recent',
        label: t.palette.clearRecent,
        icon: 'delete',
        group: 'setting',
        where: {},
        run: () => {
          forgetRecent();
          setRecent(loadRecent());
        },
      },
      { id: 'go.notifications', label: t.library.notifications, icon: 'notifications', group: 'go', where: {}, run: openNotifications },
      ...collectionsFor(all).flatMap((c): EditorAction[] =>
        c.kind === 'markdown' && c.create
          ? [{ id: `go.new-${c.id}`, label: c.create, icon: 'add', group: 'pages', where: {}, run: () => navigate(`#new/${c.id}`) }]
          : [],
      ),
    ];
    const unique = list.filter((a, i) => list.findIndex((b) => b.id === a.id) === i && !actions.get(a.id));
    const disposeActions = actions.register(unique);
    const disposeProvider = actions.provide(
      pagesProvider(
        () => pagesRef.current,
        (href) => void (location.hash = href),
      ),
    );
    const disposeFiles = actions.provide(
      filesProvider(
        () => mediaRef.current,
        () => void (location.hash = '#files'),
      ),
    );
    return () => {
      disposeActions();
      disposeProvider();
      disposeFiles();
    };
  }, [files]);

  useEffect(() => watchBlockActions(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!pressed(e, KEY)) return;
      e.preventDefault();
      e.stopPropagation();
      togglePalette();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setFilter(null);
      return;
    }
    setRecent(loadRecent());
    setSearches(loadSearches());
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const shown = (el: Element) => el.getClientRects().length > 0;
    const bar = [...document.querySelectorAll<HTMLElement>('header .mo-search-bar')].find(shown);
    const button = [...document.querySelectorAll<HTMLElement>('header button[aria-label="Search"]')].find(shown);
    const box = (bar ?? button)?.getBoundingClientRect();
    if (!box) return setDock(undefined);
    const width = bar ? Math.min(720, Math.max(360, box.width)) : Math.min(576, innerWidth - 16);
    setDock({ top: box.top, left: bar ? box.left : Math.max(8, box.right - width), width });
  }, [open]);
  useEffect(() => setShowAll(false), [query, filter]);
  useEffect(() => actions.subscribe(() => setVersion((v) => v + 1)), []);

  const resolve = (id: string): EditorAction | undefined => {
    const found = actions.get(id);
    if (found) return found;
    if (id.startsWith('go.file:')) {
      const file = media.find((f) => `go.file:${f.path}` === id);
      return (
        file && {
          id,
          label: file.name,
          path: file.what,
          icon: file.icon,
          thumb: file.kind === 'image' ? file.src : undefined,
          group: 'files',
          kind: file.kind,
          where: {},
          run: () => void (location.hash = '#files'),
        }
      );
    }
    if (!id.startsWith('go.page:')) return undefined;
    const page = pages.find((p) => `go.page:${p.path}` === id);
    return (
      page && {
        id,
        label: page.title,
        path: page.list,
        icon: page.icon,
        group: 'pages',
        kind: 'page',
        where: {},
        run: () => void (location.hash = page.href),
      }
    );
  };

  const labels = t.palette.groups as Record<ActionGroup, string>;
  const iconOf = (action: EditorAction): IconRef | undefined => {
    if (action.icon) return action.icon;
    const id = action.id.startsWith('go.') ? action.id.slice('go.'.length) : '';
    const Glyph = (id && (companyParts.find((p) => p.id === id)?.icon ?? icons[id])) || undefined;
    return Glyph ? <Glyph /> : undefined;
  };
  const asItem = (item: PaletteItem) => ({
    id: item.action.id,
    headline: item.action.label,
    supporting: item.disabled && item.reason ? item.reason : item.action.path,
    icon: iconOf(item.action) ?? GROUP_ICONS[item.action.group],
    thumb: item.action.thumb,
    shortcut: item.action.shortcut ? shortcutText(item.action.shortcut.key) : undefined,
    keyShortcuts: item.action.shortcut ? ariaShortcut(item.action.shortcut.key) : undefined,
    disabled: item.disabled,
    pressed: item.pressed,
  });
  const asEntry = (action: EditorAction, inContext: ActionGroup[] = ctxGroups(ctx)) => {
    const state = action.state?.(ctx) ?? 'enabled';
    if (paletteState(state, action.group, inContext) === 'left-out') return null;
    const disabled = state === 'disabled';
    return asItem({ action, disabled, reason: disabled ? action.reason?.(ctx) : undefined, pressed: action.pressed?.(ctx), score: 0 });
  };

  const passes = (action: EditorAction | undefined, chip: Filter | null) => {
    if (!chip || !action) return true;
    if (chip === 'images') return action.kind === 'image';
    if (chip === 'files') return action.kind === 'file';
    const page = action.id.startsWith('go.page:') ? pages.find((p) => `go.page:${p.path}` === action.id) : undefined;
    if (chip === 'pages') return page?.collection === 'pages';
    if (chip === 'posts') return !!page && page.collection !== 'pages';
    return !action.kind || action.kind === 'action';
  };

  const results = useMemo(() => {
    void version;
    if (!open) return [];
    const typed = query.trim();
    if (typed) {
      const found = actions
        .search(typed, ctx, { recent: recent.ids, counts: recent.counts, groupLabels: labels, only: (a) => passes(a, filter) })
        .filter((g) => g.items.length > 0);
      const total = found.reduce((n, g) => n + g.items.length, 0);
      let room = showAll ? Infinity : QUICK;
      const shown = found.flatMap((g): { id: string; label: string; items: ItemOf[] }[] => {
        const items = g.items.slice(0, Math.max(0, room));
        room -= items.length;
        return items.length ? [{ id: g.group, label: labels[g.group], items: items.map(asItem) }] : [];
      });
      if (total > QUICK && !showAll)
        shown.push({
          id: 'all',
          label: '',
          items: [
            {
              id: ALL,
              headline: t.palette.allResults(typed),
              supporting: t.palette.allResultsCount(total),
              icon: 'search',
            } as ItemOf,
          ],
        });
      return shown;
    }
    const lastRun = recentShown(recent, (id) => !!resolve(id))
      .map((id) => resolve(id)!)
      .flatMap((a) => asEntry(a) ?? []);
    const inContext = ctxGroups(ctx);
    const suggested = actions
      .all()
      .filter((a) => a.where.palette !== false && (inContext.length ? inContext.includes(a.group) : a.group === 'go'))
      .flatMap((a) => asEntry(a, inContext) ?? [])
      .filter((i) => !lastRun.some((r) => r.id === i.id));
    const typedBefore = searchesShown(searches).map((q): ItemOf => ({
      id: `${SEARCH}${q}`,
      headline: q,
      icon: 'history',
      onRemove: () => forget(q),
      removeLabel: t.palette.removeSearch(q),
    }));
    return [
      ...(typedBefore.length ? [{ id: 'searches', label: t.palette.recentSearches, items: typedBefore }] : []),
      ...emptyQuerySections({
        blockActive: !!ctx.block,
        suggested: inContext.length ? suggested : suggested.slice(0, SUGGESTED_GO),
        recent: lastRun,
      }).map((s) => ({ id: s.section, label: t.palette[s.section], items: s.items })),
    ];
  }, [open, query, recent, searches, filter, showAll, version, pages, media, editor, barState]);

  const forget = (q: string) => {
    const next = removeSearch(loadSearches(), q);
    saveSearches(next);
    setSearches(next);
  };

  const typed = query.trim();
  const counts = useMemo(() => {
    if (!typed) return null;
    const found = actions
      .search(typed, ctx, { recent: recent.ids, counts: recent.counts, groupLabels: labels, cap: Infinity })
      .flatMap((g) => g.items);
    return Object.fromEntries(FILTERS.map((f) => [f, found.filter((i) => passes(i.action, f)).length])) as Record<Filter, number>;
  }, [typed, version, pages, media, recent]);
  const filters = typed
    ? FILTERS.map((id) => ({ id, label: t.palette.filters[id], icon: FILTER_ICONS[id], disabled: !counts?.[id] && filter !== id }))
    : undefined;

  const flat = results.flatMap((g) => g.items);
  const count = flat.length;
  const first = flat[0]?.id;
  useEffect(() => setActive(undefined), [first, open]);

  const keepSearch = () => {
    if (!query.trim()) return;
    const next = pushSearch(loadSearches(), query);
    saveSearches(next);
    setSearches(next);
  };

  const activate = (id: string) => {
    if (id.startsWith(SEARCH)) return setQuery(id.slice(SEARCH.length));
    if (id === ALL) {
      keepSearch();
      return setShowAll(true);
    }
    const action = resolve(id);
    if (!action) return;
    keepSearch();
    const next = pushRecent(loadRecent(), id);
    saveRecent(next);
    setRecent(next);
    closePalette();
    requestAnimationFrame(() => {
      const before = location.hash;
      if (action.group === 'text' || action.group === 'section' || action.group === 'insert') editorCtx.focus();
      action.run(ctx);
      if (location.hash !== before) focusHeadingOfNextScreen();
    });
  };

  return (
    <>
      <SiteSearchView
        open={open}
        onClose={closePalette}
        label={t.palette.label}
        backLabel={t.palette.back}
        clearLabel={t.palette.clear}
        emptyText={t.palette.empty(query.trim())}
        liveText={open ? (count ? t.palette.count(count) : query.trim() ? t.palette.none : '') : ''}
        query={query}
        onQueryChange={setQuery}
        groups={results}
        activeId={active}
        onActiveChange={setActive}
        onActivate={activate}
        dock={dock}
        filters={filters}
        filtersLabel={t.palette.filtersLabel}
        filter={filter}
        onFilterChange={(id) => setFilter(id as Filter | null)}
      />
      <ShortcutsSheet />
    </>
  );
}
