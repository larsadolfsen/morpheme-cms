import { type ReactNode, useState, useMemo, useEffect } from 'react';
import { type Collection, byText } from '../../../schema';
import type { RepoFile } from '../../data/save/github';
import type { Env } from '../../shell/App';
import { kindsOffered, activeApps, tabsOf } from '../../../apps';
import { apps, partScreens, lists } from '../../data/settings/site';
import { offBlocks } from '../../data/blocks/registry';
import { useKept, scoreOf, SearchRow, Choice, Filters, Group } from '../../../ui';
import { itemsOf, type State, STATES, type Sort, type Item, compare, menuOf, sortLabel } from './listItems';
import { useAtLeast } from '../../hooks/useAtLeast';
import { savedSort, savedSeo, savedView, savedOpen, sortKey, openKey, seoKey, type View, viewKey } from './listSaved';
import { isRated } from '../../../SeoScores';
import { fileRating } from '../../data/seo/seo';
import ScoreRing from '../../components/ScoreRing';
import { t, siteText } from '../../../i18n';
import { openAtSeo } from '../../../EntryForm';
import { loadSavedTimes, saved } from '../../data/save/savedTimes';
import { relationsOf, config, header, siteName } from '@site/editor';
import { savedText } from '../../data/save/deploy';
import { headed, letterOf, dateName } from '../../../Sheet';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { ListItem } from '@theme/ui/List';
import { pictureOf, versionLine, under, savedTime, hiddenIcon, TreeRows } from './TreeRows';
import { shortDate } from '../../../when';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';
import Screen from '../../shell/Screen';
import SelectionBar from '../../../SelectionBar';
import { restorable } from '../../../Deleted';
import { materialIcon, Icon as MaterialIcon } from '../../../icon';
import ChipSet from '@theme/ui/ChipSet';
import Chip from '@theme/ui/Chip';
import { ListFab } from '../../components/ListFab';

export type OwnParts = { pageActions: ReactNode; status?: ReactNode; after: ReactNode };

export function List({
  collection,
  tab,
  files,
  env,
  own,
}: {
  collection: Collection;
  tab?: string;
  files: RepoFile[];
  env: Env;
  own?: OwnParts;
}) {
  const kinds = collection.kind === 'folder' ? kindsOffered(collection, apps, activeApps(files), offBlocks(files)) : [];
  const appTabs = tabsOf(collection.id, apps, activeApps(files));
  const appTab = appTabs.find((a) => a.app.id === tab);
  const [query, setQuery] = useKept(`${collection.id}-search`, '');
  const [moving, setMoving] = useState<{ from: number; to: number } | null>(null);
  const busy = moving !== null;
  const [deletingMany, setDeletingMany] = useState(false);
  const items = useMemo(() => itemsOf(collection, files), [collection, files]);
  const pages = collection.id === 'pages';
  const markdown = collection.kind === 'markdown';
  const wide = useAtLeast('expanded');
  const [picked, setState] = useKept<State | 'unfinished' | ''>(`${collection.id}-status`, '');
  const states = markdown ? STATES.filter((s) => items.some((i) => i.state === s)) : [];
  const hasUnfinished = markdown && items.some((i) => i.unfinished) && items.some((i) => !i.unfinished);
  const state =
    picked === 'unfinished' ? (hasUnfinished ? picked : '') : states.length > 1 && states.includes(picked as State) ? picked : '';
  const sorts: Sort[] =
    collection.kind === 'files' || (collection.kind === 'folder' && collection.orderable) || items.length < 2
      ? []
      : collection.id === 'blog' || pages
        ? ['newest', 'oldest', 'az', 'za']
        : collection.kind === 'folder' && collection.kinds
          ? ['az', 'za', 'type']
          : ['az', 'za'];
  const [sort, setSort] = useState(() => savedSort(collection, sorts, pages ? 'az' : sorts[0]));
  const rated = isRated(collection);
  const [seo, setSeo] = useState(() => rated && savedSeo(collection));
  const scores = useMemo(
    () =>
      seo
        ? new Map(
            items.flatMap((i) =>
              i.file ? [[i.file.path, scoreOf(fileRating(i.file.text, collection.id === 'blog', env.relations))]] : [],
            ),
          )
        : null,
    [seo, items, env.relations],
  );
  const ring = (item: Item) => {
    const score = item.file ? scores?.get(item.file.path) : undefined;
    return score === undefined ? null : <ScoreRing score={score} label={t.seo.scoreLabel(score)} onClick={openAtSeo} />;
  };
  const [, setSavedLoaded] = useState(0);
  useEffect(() => {
    if (!pages) return;
    loadSavedTimes(
      env.savedAt,
      items.flatMap((i) => (i.file ? [i.file] : [])),
    ).then(
      (asked) => asked && setSavedLoaded((n) => n + 1),
      () => {},
    );
  }, [items]);
  const [onPage, setOnPage] = useKept(`${collection.id}-page`, '');
  const pageNames = useMemo(() => {
    if (!items.some((i) => i.shownOn)) return [];
    const { pages: all, fixed, categories } = relationsOf(files);
    const pages = new Set(items.flatMap((i) => i.shownOn?.pages ?? []));
    const tags = new Set(items.flatMap((i) => i.shownOn?.tags ?? []));
    const onTags = categories.filter((c) => tags.has(c.value));
    return [
      ...[...fixed, ...all]
        .filter((p) => pages.has(p.value))
        .map((p) => ({ ...p, group: onTags.length ? t.library.pagesGroup : undefined })),
      ...onTags.map((c) => ({ value: `tag:${c.value}`, label: c.label, group: t.library.tagsGroup })),
    ];
  }, [items, files]);
  const page = pageNames.some((p) => p.value === onPage) ? onPage : '';
  const [kind, setKind] = useKept(`${collection.id}-type`, '');
  const kindNames = [...new Set(items.flatMap((i) => (i.kind ? [i.kind] : [])))].sort(byText);
  const shownKind = kindNames.length > 1 && kindNames.includes(kind) ? kind : '';
  const [onOff, setOnOff] = useKept<'' | 'on' | 'off'>(`${collection.id}-til`, '');
  const [picks, setPicks] = useKept<Record<string, string>>(`${collection.id}-valgt`, {});
  const pickFilters = useMemo(() => {
    if (collection.kind === 'folder')
      return (collection.filters ?? []).flatMap(({ field: name, all }) => {
        const f = collection.fields.find((x) => x.name === name);
        const used = [...new Set(items.flatMap((i) => i.picks?.[name] ?? []))];
        if (!f || used.length < 2) return [];
        const options = used
          .map((value) => ({ value, label: f.options?.find((o) => o.value === value)?.label ?? value }))
          .sort((a, b) => byText(a.label, b.label));
        return [{ field: f, all, options, value: options.some((o) => o.value === picks[name]) ? picks[name] : '' }];
      });
    if (!markdown) return [];
    const relations = relationsOf(files);
    return collection.fields.flatMap((f) => {
      if (f.type !== 'relation' || !f.multiple || !f.to) return [];
      const used = new Set(items.flatMap((i) => i.picks?.[f.name] ?? []));
      const options = relations[f.to].filter((o) => used.has(o.value));
      return options.length
        ? [{ field: f, all: '', options, value: options.some((o) => o.value === picks[f.name]) ? picks[f.name] : '' }]
        : [];
    });
  }, [collection, items, files, picks]);
  const pick = (name: string, value: string) => setPicks({ ...picks, [name]: value });
  const onOffField = collection.kind === 'folder' ? collection.fields.find((f) => f.name === collection.onOff) : undefined;
  const onOffLabels = onOffField?.toggle;
  const bothOnOff = items.some((i) => i.on) && items.some((i) => i.on === false);
  const shownOnOff = onOffLabels && bothOnOff ? onOff : '';
  const filters = [
    (states.length > 1 || hasUnfinished) && {
      title: t.library.statusFilter,
      value: state,
      options: [
        { value: '', label: t.library.statusShown.all },
        ...(hasUnfinished ? [{ value: 'unfinished', label: t.library.statusShown.unfinished }] : []),
        ...states.map((s) => ({ value: s, label: t.library.statusShown[s] })),
      ],
      onChange: (v: string) => setState(v as State | 'unfinished' | ''),
    },
    ...pickFilters.map((p) => ({
      title: p.field.label,
      value: p.value,
      options: [{ value: '', label: p.all || t.library.allOf(p.field.label) }, ...p.options],
      onChange: (v: string) => pick(p.field.name, v),
    })),
    pageNames.length > 0 && {
      title: t.library.pageFilter,
      value: page,
      options: [{ value: '', label: t.library.allPages }, ...pageNames],
      onChange: setOnPage,
    },
    kindNames.length > 1 && {
      title: t.library.kindFilter,
      value: shownKind,
      options: [{ value: '', label: t.library.allKinds }, ...kindNames.map((k) => ({ value: k, label: k }))],
      onChange: setKind,
    },
    onOffLabels &&
      bothOnOff && {
        title: t.library.onOffFilter,
        value: shownOnOff,
        options: [
          { value: '', label: t.library.allOnOff },
          { value: 'on', label: onOffLabels[0] },
          { value: 'off', label: onOffLabels[1] },
        ],
        onChange: (v: string) => setOnOff(v as typeof onOff),
      },
  ].filter((g) => !!g);
  const chips = [
    state && { key: 'state', label: t.library.statusShown[state], clear: () => setState('') },
    ...pickFilters.flatMap((p) =>
      p.value
        ? [{ key: p.field.name, label: p.options.find((o) => o.value === p.value)?.label ?? p.value, clear: () => pick(p.field.name, '') }]
        : [],
    ),
    page && { key: 'page', label: pageNames.find((p) => p.value === page)?.label ?? page, clear: () => setOnPage('') },
    shownKind && { key: 'kind', label: shownKind, clear: () => setKind('') },
    shownOnOff && onOffLabels && { key: 'onOff', label: onOffLabels[shownOnOff === 'on' ? 0 : 1], clear: () => setOnOff('') },
  ].filter((c) => !!c);
  const q = query.trim().toLowerCase();
  const dated = pages
    ? items.map((i) => {
        const t = i.file && saved.get(i.file.path);
        return t ? { ...i, date: t.date.toISOString() } : i;
      })
    : items;
  const found = dated.filter(
    (i) =>
      `${i.title}${collection.kind === 'folder' && collection.detail ? ` ${i.detail}` : ''}`.toLowerCase().includes(q) &&
      (!state || (state === 'unfinished' ? !!i.unfinished : i.state === state)) &&
      pickFilters.every((p) => !p.value || !!i.picks?.[p.field.name]?.includes(p.value)) &&
      (!page ||
        !!i.shownOn?.everywhere ||
        (page.startsWith('tag:') ? !!i.shownOn?.tags.includes(page.slice(4)) : !!i.shownOn?.pages.includes(page))) &&
      (!shownKind || i.kind === shownKind) &&
      (!shownOnOff || i.on === (shownOnOff === 'on')),
  );
  const shown = sorts.length ? [...found].sort(compare[sort]) : found;
  const [view, setView] = useState(() => savedView(collection));
  const hasTree = pages && env.site.mainMenu.length > 0;
  const tree = hasTree && view === 'menu' && !q && !chips.length ? menuOf(dated, env.site.mainMenu) : null;
  const [openBranches, setOpenBranches] = useState(() => savedOpen(collection));
  const orderable = collection.kind === 'folder' && collection.orderable && !q;
  function pickSort(s: Sort) {
    setSort(s);
    try {
      localStorage.setItem(sortKey(collection), s);
    } catch {}
  }

  function toggleBranch(href: string) {
    const next = new Set(openBranches);
    if (!next.delete(href)) next.add(href);
    setOpenBranches(next);
    try {
      localStorage.setItem(openKey(collection), JSON.stringify([...next]));
    } catch {}
  }

  function pickSeo(next: boolean) {
    setSeo(next);
    try {
      localStorage.setItem(seoKey(collection), next ? 'show' : 'hide');
    } catch {}
  }

  function pickView(v: View) {
    setView(v);
    try {
      localStorage.setItem(viewKey(collection), v);
    } catch {}
  }

  async function move(i: number, to: number) {
    const next = items.map((item) => item.file!);
    [next[i], next[to]] = [next[to], next[i]];
    setMoving({ from: i, to });
    env.notify({ text: t.library.savingOrder });
    try {
      env.notify({ text: savedText(await env.reorder(collection, next)), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.library.orderNotSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setMoving(null);
    }
  }

  const fresh = collection.kind === 'folder' && collection.fresh ? shown.filter((i) => i.fresh) : [];
  const groups = headed(fresh.length ? shown.filter((i) => !i.fresh) : shown, (item) =>
    !sorts.length
      ? ''
      : sort === 'type'
        ? (item.kind ?? '')
        : sort === 'az' || sort === 'za'
          ? letterOf(item.title)
          : (item.date ?? '').slice(0, 7),
  );
  const canSelect = (collection.kind === 'markdown' || collection.kind === 'folder') && !!collection.deletable;
  const selection = useSelection({
    order: items.flatMap((i) => (i.file ? [i.file.path] : [])),
    enabled: canSelect,
    spaceStarts: true,
  });
  const { selecting, keys: live } = selection;
  async function deleteChosen() {
    const files = items.flatMap((i) => (i.file && live.includes(i.file.path) ? [i.file] : []));
    setDeletingMany(true);
    try {
      if (await env.removeMany(collection as Parameters<Env['removeMany']>[0], files)) selection.removed();
    } finally {
      setDeletingMany(false);
    }
  }
  const listRow = (item: Item) => {
    const i = shown.indexOf(item);
    const path = item.file?.path;
    return (
      <ListItem
        key={item.href}
        {...(path ? selection.row(path) : {})}
        href={item.href}
        leading={ring(item)}
        {...(!scores && item.versions ? pictureOf(item) : {})}
        headline={item.title}
        supporting={
          item.versions
            ? versionLine(item, markdown && wide)
            : under(item, {
                address: markdown && wide,
                text: pages ? savedTime(item) : collection.id === 'blog' ? shortDate(item.detail) : item.detail,
              })
        }
        truncate
        trailingSupporting={item.count}
        trailingIcon={!orderable && !item.versions ? 'keyboard_arrow_right' : undefined}
        actions={
          !selecting &&
          (orderable ? (
            <span className="mo-editor-library-row-actions">
              <Tooltip text={t.common.moveUpItem(item.title)}>
                <IconButton
                  icon="arrow_upward"
                  label={t.common.moveUpItem(item.title)}
                  busy={moving?.from === i && moving.to === i - 1}
                  disabled={i === 0 || busy}
                  onClick={() => move(i, i - 1)}
                />
              </Tooltip>
              <Tooltip text={t.common.moveDownItem(item.title)}>
                <IconButton
                  icon="arrow_downward"
                  label={t.common.moveDownItem(item.title)}
                  busy={moving?.from === i && moving.to === i + 1}
                  disabled={i === shown.length - 1 || busy}
                  onClick={() => move(i, i + 1)}
                />
              </Tooltip>
            </span>
          ) : (
            item.hidden && <span className="mo-editor-library-row-actions mo-editor-library-row-eye">{hiddenIcon(item)}</span>
          ))
        }
      />
    );
  };
  const privacyScreen = partScreens.find((s) => s.id === 'privacy');
  return (
    <Screen
      title={selecting ? t.library.selectedCount(live.length) : collection.label}
      wide
      status={own?.status}
      pageActions={own?.pageActions}
      back={
        collection.id === config.lists.cookies && privacyScreen
          ? { href: `#${privacyScreen.id}`, label: privacyScreen.label }
          : own || lists.includes(collection.id)
            ? { href: '#lists', label: t.common.parts.lists }
            : header.includes(collection.id)
              ? { href: '#global/header', label: t.common.parts.header }
              : { href: '#', label: siteName }
      }
      tabs={
        appTabs.length > 0
          ? {
              kind: 'secondary',
              label: collection.label,
              value: appTab?.app.id ?? '',
              options: [{ value: '', label: collection.label }, ...appTabs.map((a) => ({ value: a.app.id, label: siteText(a.tab.label) }))],
              onChange: (v) => (location.hash = v ? `list/${collection.id}/${v}` : `list/${collection.id}`),
            }
          : undefined
      }
      selection={
        selecting ? (
          <SelectionBar
            count={live.length}
            total={selection.total}
            onSelectAll={(all) => (all ? selection.selectAll() : selection.unselectAll())}
            onClose={selection.clear}
          >
            <Tooltip text={t.library.deleteSelected(live.length)}>
              <IconButton
                icon="delete"
                label={t.library.deleteSelected(live.length)}
                disabled={!live.length || deletingMany}
                busy={deletingMany}
                onClick={deleteChosen}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
      actions={
        <>
          {restorable(collection) && (
            <Tooltip text={t.history.deletedOf(collection.label)}>
              <IconButton
                icon="history"
                label={t.history.deletedOf(collection.label)}
                onClick={() => (location.hash = `deleted/${collection.id}`)}
              />
            </Tooltip>
          )}
        </>
      }
    >
      {appTab && (
        <div data-app-page={appTab.app.id}>
          <appTab.tab.page api={(path, init) => env.appApi(appTab.app.id, path, init)} />
        </div>
      )}
      {!appTab && (items.length > 8 || sorts.length > 0 || filters.length > 0) && (
        <SearchRow
          value={query}
          onChange={setQuery}
          label={t.common.searchIn(collection.label)}
          sort={
            sorts.length > 0 && (
              <Choice
                title={t.library.sort}
                icon={materialIcon('swap_vert')}
                value={sort}
                disabled={!!tree}
                options={sorts.map((s) => ({ value: s, label: sortLabel(collection, s) }))}
                onChange={pickSort}
              />
            )
          }
          filter={filters.length > 0 && <Filters title={t.library.filter} selected={chips.length > 0} groups={filters} />}
          seo={
            rated && (
              <Tooltip text={seo ? t.library.hideSeo : t.library.showSeo}>
                <IconButton
                  icon={<MaterialIcon name="google-logo" />}
                  label={seo ? t.library.hideSeo : t.library.showSeo}
                  aria-pressed={seo}
                  selected={seo}
                  onClick={() => pickSeo(!seo)}
                />
              </Tooltip>
            )
          }
          view={
            hasTree && (
              <Tooltip text={view === 'menu' ? t.library.showAsList : t.library.showAsMenu}>
                <IconButton
                  icon={view === 'menu' ? 'format_list_bulleted' : 'list'}
                  label={view === 'menu' ? t.library.showAsList : t.library.showAsMenu}
                  aria-pressed={view === 'menu'}
                  onClick={() => pickView(view === 'menu' ? 'list' : 'menu')}
                />
              </Tooltip>
            )
          }
          className="mo-editor-library-toolbar"
        />
      )}
      {!appTab && chips.length > 0 && (
        <ChipSet label={t.library.filter}>
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {!appTab && tree && (
        <>
          <Group title={t.library.menu}>
            <TreeRows branches={tree.menu} depth={0} open={openBranches} toggle={toggleBranch} ring={scores ? ring : undefined} />
          </Group>
          {tree.rest.length > 0 && (
            <Group title={t.library.notInMenu}>
              <TreeRows
                branches={tree.rest.map((item) => ({ key: item.href, item, children: [] }))}
                depth={0}
                open={openBranches}
                toggle={toggleBranch}
                ring={scores ? ring : undefined}
              />
            </Group>
          )}
        </>
      )}
      {!appTab && !tree && fresh.length > 0 && collection.kind === 'folder' && (
        <Group title={collection.fresh!.heading}>{fresh.map(listRow)}</Group>
      )}
      {appTab || tree ? null : shown.length ? (
        groups.map((g) => (
          <Group
            key={g.key || 'all'}
            title={g.key ? (sort === 'type' || sort === 'az' || sort === 'za' ? g.key : dateName(g.key)) : undefined}
          >
            {g.items.map(listRow)}
          </Group>
        ))
      ) : (
        <p className="mo-editor-library-empty">{t.common.noMatch}</p>
      )}
      <ListFab collection={collection} kinds={kinds} />
      {own?.after}
    </Screen>
  );
}
