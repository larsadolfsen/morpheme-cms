import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { addressOf, escape, REDIRECTS } from './editor/data/lists/addresses';
import { ask } from './ask';
import { CreateFab } from './editor/components/CreateFab';
import Screen from './editor/shell/Screen';
import { Choice, Group, listClass, SupportingText, SearchRow, useKept, EmptyNote, ProblemNote } from './ui';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetBody } from './editor/components/SheetBody';
import { atLeastNow } from './editor/components/atLeastNow';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { usePane } from './PaneHost';
import type { Env } from './editor/shell/App';
import type { RepoFile } from './editor/data/save/github';
import {
  changesOf,
  entriesOf,
  flatten,
  lookup,
  readAll,
  REDIRECT_FILES,
  setRedirect,
  type AllRedirects,
} from './editor/data/lists/redirectData';
import type { Missing } from './editor/shell/notFound';
import { when } from './when';
import { headed, letterOf } from './Sheet';
import { byText } from './schema';
import { savedText } from './editor/data/save/deploy';
import { config, whatIsAt } from '@site/editor';
import { siteT, t } from './i18n';
import { backFrom } from './editor/data/settings/site';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import SelectionBar from './SelectionBar';
import { Icon, materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

function targetOf(typed: string): string {
  const text = typed.trim();
  if (!text) return '';
  const own = new RegExp(`^https?://(www\\.)?${escape(config.domain)}`, 'i');
  if (/^https?:\/\//i.test(text) && !own.test(text)) return text;
  const [path, part] = text.replace(own, '').split('#');
  const base = path.replace(/\//g, '') === '' ? '/' : addressOf(path, 'page');
  return base && part ? `${base}#${part}` : base;
}

type Editing = { from: string; to: string; isNew: boolean; missing?: Missing };

export type Tab = 'redirects' | 'missing';

export const TAB_ROUTES: Record<Tab, string> = { redirects: 'seo/redirects/all', missing: 'seo/redirects/not-found' };
export const REDIRECTS_ROUTE = 'seo/redirects';

type Sort = 'az' | 'za' | 'page' | 'visits' | 'last';
const SORTS: Record<Tab, Sort[]> = { redirects: ['az', 'za', 'page'], missing: ['visits', 'last', 'az', 'za'] };
const sortKey = (tab: Tab) => `editor-sort-${tab === 'redirects' ? 'redirects' : 'not-found'}`;

function savedSort(tab: Tab): Sort {
  try {
    const s = localStorage.getItem(sortKey(tab)) as Sort | null;
    if (s && SORTS[tab].includes(s)) return s;
  } catch {}
  return SORTS[tab][0];
}

const bare = (path: string) => path.replace(/^\/+|\/+$/g, '');

export default function Redirects({ env, tab }: { env: Env; tab?: Tab }) {
  const [files, setFiles] = useState<RepoFile[] | null>(null);
  const [problem, setProblem] = useState('');
  useEffect(() => {
    env
      .load(REDIRECT_FILES)
      .then(setFiles)
      .catch((e) => setProblem(t.redirects.notLoaded((e as Error).message)));
  }, []);
  const all = useMemo(() => (files ? readAll(files) : null), [files]);
  const entries = useMemo(() => (all ? entriesOf(all) : []), [all]);
  const [query, setQuery] = useKept('redirects-search', '');
  const q = query.trim().toLowerCase();
  const name = (to: string) => whatIsAt(to, env.relations);
  const [page, setPage] = useState('');
  const pathOf = (to: string) => to.split('#')[0];
  const named = [
    ...[...env.relations.fixed, ...env.relations.pages].map((o) => ({ ...o, group: t.library.pagesGroup })),
    ...env.relations.blog.map((o) => ({ value: `/${o.value}/`, label: o.label, group: t.redirects.postsGroup })),
  ];
  const sendsTo = new Set(entries.map((e) => pathOf(e.to)));
  const pageChoices = named
    .filter((o, i) => sendsTo.has(o.value) && named.findIndex((x) => x.value === o.value) === i)
    .sort((a, b) => (a.group === b.group ? byText(a.label, b.label) : a.group === t.library.pagesGroup ? -1 : 1));
  const shownPage = pageChoices.length > 1 && pageChoices.some((p) => p.value === page) ? page : '';
  const pageName = pageChoices.find((p) => p.value === shownPage)?.label ?? '';

  const [sorts, setSorts] = useState<Record<Tab, Sort>>(() => ({ redirects: savedSort('redirects'), missing: savedSort('missing') }));
  const sort = sorts[tab ?? 'redirects'];
  function pickSort(next: Sort) {
    if (!tab) return;
    setSorts({ ...sorts, [tab]: next });
    try {
      localStorage.setItem(sortKey(tab), next);
    } catch {}
  }
  const byFrom = (a: string, b: string) => (sort === 'za' ? -1 : 1) * byText(bare(a), bare(b));
  const shown = entries
    .filter((e) => (!q || `${e.from} ${e.to} ${name(e.to)}`.toLowerCase().includes(q)) && (!shownPage || pathOf(e.to) === shownPage))
    .sort((a, b) => (sort === 'page' ? byText(name(a.to), name(b.to)) || byText(bare(a.from), bare(b.from)) : byFrom(a.from, b.from)));
  const groups = sort === 'page' ? [{ key: null, items: shown }] : headed(shown, (e) => letterOf(bare(e.from)));
  const [missing, setMissing] = useState<Missing[] | null>();
  const [missingProblem, setMissingProblem] = useState('');
  useEffect(() => {
    env.notFound
      .list()
      .then(setMissing)
      .catch((e) => setMissingProblem(t.redirects.missing.notLoaded((e as Error).message)));
  }, []);

  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [running, setRunning] = useState<'save' | 'delete' | null>(null);
  const saving = running !== null;
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const open = (e: Editing) => {
    setEditing(e);
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const wide = atLeastNow('medium');
    setInPane(wide);
    if (!wide) dialog.current?.showModal();
  };
  const closeSheet = async () => {
    if (inPane) {
      await pane.close();
      setEditing(null);
      setInPane(false);
    } else dialog.current?.close();
  };

  async function store(next: AllRedirects, message: string, change: string, kind: 'save' | 'delete'): Promise<boolean> {
    const flat = flatten(next);
    if (typeof flat === 'string') {
      env.notify({ text: flat, error: true });
      return false;
    }
    const changes = changesOf(flat, files!);
    if (!changes.length) return true;
    setRunning(kind);
    env.notify({ text: t.common.saving });
    try {
      const oids = await env.commit(message, changes, change);
      const saved = changes.map((c) => ({ path: c.path, oid: oids[c.path], text: String(c.content) }));
      setFiles((was) => [...(was ?? []).filter((f) => !saved.some((s) => s.path === f.path)), ...saved]);
      const own = saved.find((f) => f.path === REDIRECTS);
      if (own) env.onSaved(own);
      env.notify({ text: savedText(change), kind: 'saved' });
      return true;
    } catch (e) {
      env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      return false;
    } finally {
      setRunning(null);
    }
  }

  const pages = [...env.relations.pages, ...env.relations.fixed].map((o) => o.value);
  const posts = env.relations.blog.map((o) => `/${o.value}/`);

  const look = useMemo(() => (all ? lookup(all) : null), [all]);
  const stillMissing = (missing ?? []).filter((m) => look && !pages.includes(m.path) && !posts.includes(m.path) && !look(m.path));
  const shownMissing = stillMissing
    .filter((m) => !q || `${m.path} ${m.from}`.toLowerCase().includes(q))
    .sort((a, b) => (sort === 'visits' ? b.count - a.count : sort === 'last' ? b.last.localeCompare(a.last) : byFrom(a.path, b.path)));
  const missingGroups =
    sort === 'az' || sort === 'za' ? headed(shownMissing, (m) => letterOf(bare(m.path))) : [{ key: null, items: shownMissing }];

  async function forget(paths: string[]): Promise<boolean> {
    try {
      await env.notFound.forget(paths);
      setMissing((was) => was?.filter((m) => !paths.includes(m.path)));
      return true;
    } catch (e) {
      env.notify({ text: t.redirects.missing.notForgotten((e as Error).message), error: true, kind: 'failed' });
      return false;
    }
  }

  async function save() {
    if (!editing || !all) return;
    const from = editing.isNew && !editing.missing ? addressOf(editing.from, 'page') : editing.from;
    const to = targetOf(editing.to);
    if (!from) return env.notify({ text: t.redirects.noFrom, error: true });
    if (!to) return env.notify({ text: t.redirects.noTo, error: true });
    if (to.split('#')[0] === from) return env.notify({ text: t.redirects.toSelf, error: true });
    if (editing.isNew && (pages.includes(from) || posts.includes(from)))
      return env.notify({ text: t.redirects.pageHas(from), error: true });
    if (editing.isNew && entries.some((e) => e.from === from)) return env.notify({ text: t.redirects.alreadyRedirects(from), error: true });
    const done = await store(
      setRedirect(all, from, to),
      editing.isNew ? siteT.redirects.commit.add(from, to) : siteT.redirects.commit.change(from, to),
      t.app.changes[editing.isNew ? 'added' : 'edited'](t.app.changes.redirect(from)),
      'save',
    );
    if (!done) return;
    if (editing.missing) await forget([from]);
    void closeSheet();
  }

  async function remove(from: string) {
    if (!all) return;
    const via = entries.filter((e) => e.from !== from && e.to.split('#')[0] === from).length;
    const sure = await ask(t.redirects.deleteAsk(from, via), t.common.delete, true);
    if (!sure) return;
    const flat = flatten(all);
    if (typeof flat === 'string') return env.notify({ text: flat, error: true });
    const change = t.app.changes.deleted(t.app.changes.redirect(from));
    if (await store(setRedirect(flat, from, null), siteT.redirects.commit.delete(from), change, 'delete')) void closeSheet();
  }

  async function drop(path: string) {
    if (await forget([path])) {
      void closeSheet();
      env.notify({ text: t.redirects.missing.forgotten, kind: 'saved' });
    }
  }

  const selection = useSelection({ order: shown.map((e) => e.from), enabled: tab === 'redirects' && !!files, spaceStarts: true });
  async function removeSelected() {
    if (!all || !selection.count) return;
    const froms = selection.keys;
    if (!(await ask(t.redirects.deleteManyAsk(froms.length), t.common.delete, true))) return;
    const flat = flatten(all);
    if (typeof flat === 'string') return env.notify({ text: flat, error: true });
    const next = froms.reduce((acc, from) => setRedirect(acc, from, null), flat);
    const change = t.app.changes.deleted(t.redirects.manyOf(froms.length));
    if (await store(next, siteT.redirects.commit.deleteMany(froms.length), change, 'delete')) selection.removed();
  }

  const to = editing ? targetOf(editing.to) : '';
  const m = editing?.missing;
  if (!tab) {
    const rows = [
      { tab: 'redirects' as const, label: t.redirects.all, icon: materialIcon('signpost'), count: files ? entries.length : null },
      {
        tab: 'missing' as const,
        label: t.redirects.missing.title,
        icon: materialIcon('link_off'),
        count: missing && files ? stillMissing.length : null,
      },
    ];
    return (
      <Screen title={t.common.parts.redirects} wide back={backFrom('redirects')}>
        {problem && <ProblemNote>{problem}</ProblemNote>}
        <Group>
          {rows.map((r) => (
            <ListItem
              key={r.tab}
              href={`#${TAB_ROUTES[r.tab]}`}
              leadingIcon={<r.icon />}
              headline={r.label}
              trailingSupporting={r.count}
              trailingIcon="keyboard_arrow_right"
            />
          ))}
        </Group>
      </Screen>
    );
  }
  const redirectFields = editing && (
    <>
      {m && (
        <SupportingText>
          {t.redirects.missing.details(m.count, when(new Date(m.first)), when(new Date(m.last)), m.from && whatIsAt(m.from, env.relations))}
        </SupportingText>
      )}
      {editing.isNew && !m && (
        <div>
          <TextField
            id="redirect-from"
            label={t.redirects.from}
            supporting={t.redirects.fromHint}
            value={editing.from}
            autoComplete="off"
            onChange={(e: ChangeEvent<HTMLInputElement>) => setEditing({ ...editing, from: e.target.value })}
          />
        </div>
      )}
      <div>
        <TextField
          id="redirect-to"
          label={t.redirects.to}
          supporting={to ? t.redirects.sendsTo(name(to), name(to) === to && to.startsWith('/')) : t.redirects.toHint}
          value={editing.to}
          autoComplete="off"
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEditing({ ...editing, to: e.target.value })}
        />
      </div>
      <Button type="submit" busy={running === 'save'} disabled={saving}>
        {m ? t.redirects.missing.sendOn : t.common.save}
      </Button>
      {m && (
        <Button kind="outlined" icon="close" disabled={saving} onClick={() => drop(m.path)}>
          {t.redirects.missing.forget}
        </Button>
      )}
      {!editing.isNew && (
        <Button kind="outlined" icon="delete" busy={running === 'delete'} disabled={saving} onClick={() => remove(editing.from)}>
          {t.redirects.deleteRedirect}
        </Button>
      )}
    </>
  );
  const editTitle = editing?.isNew && !editing.missing ? t.redirects.new : (editing?.from ?? '');
  const pane = usePane(
    inPane && editing
      ? {
          headline: editTitle,
          headlineId: headingId,
          beforeClose: async () => {
            await closeSheet();
            return false;
          },
          opener: opener.current,
          onBack: () => void closeSheet(),
          backLabel: t.common.back,
          children: (
            <form
              className="mo-editor-flow-5"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              {redirectFields}
            </form>
          ),
        }
      : null,
  );

  return (
    <Screen
      title={
        selection.selecting ? t.library.selectedCount(selection.count) : tab === 'redirects' ? t.redirects.all : t.redirects.missing.title
      }
      wide
      back={{ href: `#${REDIRECTS_ROUTE}`, label: t.common.parts.redirects }}
      selection={
        selection.selecting ? (
          <SelectionBar
            count={selection.count}
            total={selection.total}
            onSelectAll={(all) => (all ? selection.selectAll() : selection.unselectAll())}
            onClose={selection.clear}
          >
            <Tooltip text={t.library.deleteSelected(selection.count)}>
              <IconButton
                icon="delete"
                label={t.library.deleteSelected(selection.count)}
                disabled={saving}
                busy={running === 'delete'}
                onClick={removeSelected}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
      status={
        tab === 'missing'
          ? missing && files
            ? t.redirects.count(stillMissing.length)
            : undefined
          : files
            ? t.redirects.count(entries.length)
            : undefined
      }
    >
      <p className="mo-typescale-body-medium mo-editor-intro">{tab === 'redirects' ? t.redirects.intro : t.redirects.missing.intro}</p>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={tab === 'redirects' ? t.redirects.searchLabel : t.redirects.missing.searchLabel}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS[tab].map((s) => ({ value: s, label: t.redirects.sorts[s] }))}
            onChange={pickSort}
          />
        }
        filter={
          tab === 'redirects' &&
          pageChoices.length > 1 && (
            <Choice
              title={t.redirects.pageFilter}
              icon={materialIcon('filter_alt')}
              value={shownPage}
              selected={!!shownPage}
              options={[{ value: '', label: t.library.allPages }, ...pageChoices]}
              search={t.common.search}
              onChange={setPage}
            />
          )
        }
        className="mo-editor-settings-group"
      />
      {tab === 'redirects' && shownPage && (
        <ChipSet label={t.library.filter}>
          <Chip kind="input" removeLabel={t.library.removeFilter(pageName)} onRemove={() => setPage('')} label={pageName} />
        </ChipSet>
      )}
      {problem && <ProblemNote>{problem}</ProblemNote>}
      {!files && !problem && <EmptyNote busy>{t.redirects.loading}</EmptyNote>}
      {tab === 'missing' && files && (
        <>
          {missingProblem && <ProblemNote>{missingProblem}</ProblemNote>}
          {missing === undefined && !missingProblem && <EmptyNote busy>{t.redirects.missing.loading}</EmptyNote>}
          {missing === null && <EmptyNote>{t.redirects.missing.notKept}</EmptyNote>}
          {missing &&
            (shownMissing.length ? (
              missingGroups.map((g) => (
                <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
                  {g.items.map((m) => (
                    <ListItem
                      key={m.path}
                      onClick={() => open({ from: m.path, to: '', isNew: true, missing: m })}
                      headline={m.path}
                      supporting={t.redirects.missing.seen(m.count, when(new Date(m.last)))}
                    />
                  ))}
                </Group>
              ))
            ) : (
              <ul className={listClass}>
                <EmptyNote item>{t.redirects.missing.none(q ? query.trim() : '')}</EmptyNote>
              </ul>
            ))}
        </>
      )}
      {tab === 'redirects' &&
        files &&
        (shown.length ? (
          groups.map((g) => (
            <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
              {g.items.map((e) => (
                <ListItem
                  key={e.from}
                  {...selection.row(e.from)}
                  onClick={() => open({ from: e.from, to: e.to, isNew: false })}
                  headline={e.from}
                  supporting={`→ ${name(e.to)}`}
                />
              ))}
            </Group>
          ))
        ) : (
          <ul className={listClass}>
            <EmptyNote item>{t.redirects.none(q ? query.trim() : '')}</EmptyNote>
          </ul>
        ))}
      <BottomSheet
        ref={dialog}
        onClose={(e) => e.target === e.currentTarget && setEditing(null)}
        onClick={(e) => e.target === dialog.current && void closeSheet()}
      >
        <SheetTitle title={editTitle} onClose={() => void closeSheet()} />
        {editing && !inPane && (
          <SheetBody
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            {redirectFields}
          </SheetBody>
        )}
      </BottomSheet>
      {pane.portal}
      {tab === 'redirects' && files && <CreateFab label={t.redirects.new} onClick={() => open({ from: '', to: '', isNew: true })} />}
    </Screen>
  );
}
