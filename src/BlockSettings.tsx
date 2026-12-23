import { useLayoutEffect, useMemo, useRef, useState, type ReactNode, type ChangeEvent } from 'react';
import Screen from './editor/shell/Screen';
import { Choice, Filters, Group, segmentedListClass, listClass, SupportingText, SearchRow, EmptyNote } from './ui';
import { Preview } from './editor/components/Preview';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetBody } from './editor/components/SheetBody';
import { useAtLeast } from './editor/hooks/useAtLeast';
import Chip from '@theme/ui/Chip';
import Switch from '@theme/ui/Switch';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import type { FolderCollection } from './schema';
import type { Env } from './editor/shell/App';
import { kindAndName, lower, savedText } from './editor/data/save/deploy';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { HTML } from './markdown.mjs';
import { byText } from './schema';
import { exampleOf, type BlockData, type BlockProps, type SiteBlock } from './blocks';
import { blocksIn } from '../lib/blocks.mjs';
import { apps, offBlocks, preview, siteBlocks } from './editor/data/blocks/registry';
import { activeApps, kindDraw, kindKey, type SiteApp } from './apps';
import { entriesOf, kindsOf } from './AppList';
import { asWritten, backFrom, collections } from './editor/data/settings/site';
import { exampleImage, kindExample as newOfKind } from './editor/screens/developer/examples';
import { headed, letterOf } from './Sheet';
import { config } from '@site/editor';
import { siteT, t } from './i18n';
import { SiteSideSheet } from './themeUi';
import { useStandardSideSheet } from './editor/hooks/useStandardSideSheet';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

const blocks = [...siteBlocks].sort((a, b) => byText(a.label, b.label));

const siteLabel = (b: SiteBlock) =>
  (b.standard ? (siteT.blocks as Record<string, { label?: string }>)[b.type]?.label : undefined) ?? asWritten(b).label;

const HTML_LINE = /^<(?!div data-block)(iframe|table|div|figure|script|section|details|video|audio|form|style|center|blockquote)\b/m;

export function pagesWith(type: string, files: RepoFile[]): { path: string; title: string }[] {
  return files
    .filter(
      (f) =>
        f.path.endsWith('.md') && (type === HTML ? HTML_LINE.test(splitFrontmatter(f.text).body) : f.text.includes(`data-block="${type}"`)),
    )
    .map((f) => ({ path: f.path, title: String(readFields(splitFrontmatter(f.text).yaml).title ?? f.path) }))
    .sort((a, b) => byText(a.title, b.title));
}

function example(
  block: SiteBlock,
  pages: { path: string; title: string }[],
  files: RepoFile[],
  data: BlockData,
): { props: BlockProps; on?: string } {
  const copies = pages.flatMap((p) => {
    const text = files.find((f) => f.path === p.path)?.text ?? '';
    return blocksIn(text)
      .filter((b) => b.type === block.type)
      .map((b) => ({ props: b.props as BlockProps, on: p.title }));
  });
  return copies.find((c) => !c.props.hidden) ?? copies[0] ?? { props: exampleOf(block, data) };
}

function kindExample(app: SiteApp, list: string, files: RepoFile[], data: BlockData): { node: ReactNode; on?: string } | null {
  const kind = app.kinds![list];
  const collection = collections.find((c) => c.id === list && c.kind === 'folder') as FolderCollection | undefined;
  const draw = kindDraw(kind, collection);
  if (!draw) return null;
  const copies = entriesOf(app, list, files).flatMap((e) => {
    try {
      return [{ props: JSON.parse(files.find((f) => `#${f.path}` === e.href)?.text ?? '') as Record<string, unknown>, on: e.title }];
    } catch {
      return [];
    }
  });
  const onOff = collection?.onOff;
  const copy = copies.find((c) => !onOff || c.props[onOff] !== false) ?? copies[0];
  const props = copy?.props ?? (collection ? newOfKind(collection, app.id) : { ...t.parts.examples.entry, image: exampleImage });
  return { node: draw({ ...props, ...kind.variants?.[0]?.props }, data), on: copy?.on };
}

function Looks({ children, note }: { children: ReactNode; note: (blank: boolean) => string }) {
  const box = useRef<HTMLDivElement>(null);
  const [blank, setBlank] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    setBlank(!!el && !el.textContent?.trim() && !el.querySelector('img, svg, iframe, video'));
  }, [children]);
  return (
    <div>
      <p className="mo-editor-block-label">{t.blockSettings.looks}</p>
      <div ref={box} hidden={blank}>
        <Preview>{children}</Preview>
      </div>
      <SupportingText className={blank ? '' : 'mo-editor-hint-space'}>{note(blank)}</SupportingText>
    </div>
  );
}

const switchable = () => [
  ...siteBlocks.map((b) => b.type),
  ...apps.flatMap((a) => Object.keys(a.kinds ?? {}).map((list) => kindKey(list, a.id))),
];

export type SwitchTexts = {
  label: string;
  stuck: string;
  stillOn: string;
  onHint: string;
  offHint: string;
  commit: (on: boolean) => string;
  change: (on: boolean) => string;
};

export function useOnOff(id: string, count: number, texts: SwitchTexts, env: Env, files: RepoFile[]) {
  const notify = env.notify;
  const [saving, setSaving] = useState(false);
  const off = offBlocks(files);
  const on = !off.includes(id);
  const stuck = on && count > 0;

  async function turn(on: boolean) {
    if (!on && count) return notify({ text: texts.stillOn, error: true });
    const file = files.find((f) => f.path === config.blockSettings);
    const next = off.filter((t) => t !== id).concat(on ? [] : [id]);
    const text = `${JSON.stringify({ off: switchable().filter((t) => next.includes(t)) }, null, 2)}\n`;
    if (text === file?.text) return;
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const path = config.blockSettings;
      const oids = await env.commit(texts.commit(on), [{ path, content: text, oid: file?.oid || null }], texts.change(on));
      env.onSaved({ path, oid: oids[path], text });
      notify({ text: savedText(texts.change(on)), kind: 'saved' });
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return { on, stuck, saving, turn };
}

function OnOffSwitch({ id, count, texts, env, files }: { id: string; count: number; texts: SwitchTexts; env: Env; files: RepoFile[] }) {
  const { on, stuck, saving, turn } = useOnOff(id, count, texts, env, files);
  return (
    <div>
      <Switch
        label={texts.label}
        icons="both"
        checked={on}
        disabled={stuck || saving}
        onChange={(e: ChangeEvent<HTMLInputElement>) => turn(e.target.checked)}
      />
      <SupportingText className="mo-editor-hint-space">{stuck ? texts.stuck : on ? texts.onHint : texts.offHint}</SupportingText>
    </div>
  );
}

export const blockSwitchTexts = (block: SiteBlock, count: number): SwitchTexts => ({
  label: t.blockSettings.active,
  stuck: t.blockSettings.stuck,
  stillOn: t.blockSettings.stillOn(count),
  onHint: t.blockSettings.onHint,
  offHint: t.blockSettings.offHint,
  commit: (on) => siteT.blockSettings.commit[on ? 'on' : 'off'](siteLabel(block)),
  change: (on) => t.app.changes[on ? 'turnedOn' : 'turnedOff'](kindAndName(t.app.changes.block, block.label)),
});

export function kindSwitchTexts(app: SiteApp, list: string, count: number): SwitchTexts {
  const c = collections.find((x) => x.id === list)!;
  const create = c.create ?? c.label;
  const written = asWritten(app).kinds?.[list]?.label ?? app.kinds![list].label;
  return {
    label: t.blockSettings.active,
    stuck: t.blockSettings.kindStuck(c.label),
    stillOn: t.blockSettings.kindStillOn(count, count === 1 ? c.singular : c.label.toLocaleLowerCase()),
    onHint: t.blockSettings.kindOnHint(create),
    offHint: t.blockSettings.kindOffHint(create),
    commit: (on) => siteT.blockSettings.commit[on ? 'kindOn' : 'kindOff'](written),
    change: (on) => t.app.changes[on ? 'turnedOn' : 'turnedOff'](lower(app.kinds![list].label)),
  };
}

export function BlockSwitch({ block, env, files }: { block: SiteBlock; env: Env; files: RepoFile[] }) {
  const count = useMemo(() => pagesWith(block.type, files).length, [block.type, files]);
  return <OnOffSwitch id={block.type} count={count} texts={blockSwitchTexts(block, count)} env={env} files={files} />;
}

export function KindSwitch({ app, list, env, files }: { app: SiteApp; list: string; env: Env; files: RepoFile[] }) {
  const count = useMemo(() => entriesOf(app, list, files).length, [app, list, files]);
  return <OnOffSwitch id={kindKey(list, app.id)} count={count} texts={kindSwitchTexts(app, list, count)} env={env} files={files} />;
}

type Sort = 'group' | 'az' | 'za';
const SORTS: Sort[] = ['group', 'az', 'za'];
const SORT_KEY = 'editor-sort-block-settings';
type OnOff = '' | 'on' | 'off';
type Use = '' | 'used' | 'unused';

type Row = { key: string; label: string; group: string; used: boolean; on: boolean; node: ReactNode };

type Open = { block: SiteBlock } | { app: SiteApp; list: string };

export default function BlockSettings({ env, files }: { env: Env; files: RepoFile[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pane = useAtLeast('medium');
  const [open, setOpen] = useState<Open | null>(null);
  const off = offBlocks(files);
  const pages = useMemo(() => Object.fromEntries(blocks.map((b) => [b.type, pagesWith(b.type, files)])), [files]);

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'group';
  });
  const [group, setGroup] = useState('');
  const [onOff, setOnOff] = useState<OnOff>('');
  const [use, setUse] = useState<Use>('');

  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }

  const blockRow = (b: SiteBlock, group: string): Row => ({
    key: b.type,
    label: b.label,
    group,
    used: pages[b.type].length > 0,
    on: !off.includes(b.type),
    node: (
      <ListItem
        key={b.type}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen({ block: b });
          if (!pane) dialog.current?.showModal();
        }}
        leadingIcon={<b.icon />}
        headline={b.label}
        trailingSupporting={off.includes(b.type) ? t.blockSettings.inactive : pages[b.type].length}
        trailingIcon="keyboard_arrow_right"
      />
    ),
  });
  const installed = activeApps(files);
  const fromApps = apps
    .filter((a) => installed.includes(a.id))
    .sort((a, b) => byText(a.label, b.label))
    .map((a) => ({
      title: a.label,
      rows: [
        ...blocks.filter((b) => b.app === a.id).map((b) => blockRow(b, a.label)),
        ...kindsOf(a).map((k): Row => {
          const n = entriesOf(a, k.key, files).length;
          const key = kindKey(k.key, a.id);
          const on = !off.includes(key);
          return {
            key,
            label: k.label,
            group: a.label,
            used: n > 0,
            on,
            node: (
              <ListItem
                key={key}
                aria-haspopup="dialog"
                onClick={() => {
                  setOpen({ app: a, list: k.key });
                  if (!pane) dialog.current?.showModal();
                }}
                leadingIcon={<k.icon />}
                headline={k.label}
                trailingSupporting={on ? n : t.blockSettings.inactive}
                trailingIcon="keyboard_arrow_right"
              />
            ),
          };
        }),
      ],
    }));
  const groups = [
    { title: t.blockSettings.standard, rows: blocks.filter((b) => b.standard).map((b) => blockRow(b, t.blockSettings.standard)) },
    ...fromApps,
  ];
  const all = groups.flatMap((g) => g.rows);
  const bothOnOff = all.some((r) => r.on === true) && all.some((r) => r.on === false);
  const bothUses = all.some((r) => r.used) && all.some((r) => !r.used);
  const shownGroup = groups.some((g) => g.title === group) ? group : '';
  const shownOnOff = bothOnOff ? onOff : '';
  const shownUse = bothUses ? use : '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (r: Row) =>
    words.every((w) => r.label.toLowerCase().includes(w)) &&
    (!shownGroup || r.group === shownGroup) &&
    (!shownOnOff || r.on === (shownOnOff === 'on')) &&
    (!shownUse || r.used === (shownUse === 'used'));
  const narrowed = words.length > 0 || !!shownGroup || !!shownOnOff || !!shownUse;
  const inGroups = groups.map((g) => ({ title: g.title, rows: g.rows.filter(fits), empty: !g.rows.length && !narrowed }));
  const found = inGroups.flatMap((g) => g.rows);
  const lettered =
    sort === 'group'
      ? []
      : headed(
          [...found].sort((a, b) => (sort === 'za' ? -1 : 1) * byText(a.label, b.label)),
          (r) => letterOf(r.label),
        );
  const onOffLabel = (v: OnOff) => (v === 'on' ? t.blockSettings.active : t.blockSettings.inactive);
  const useLabel = (u: Use) => (u === 'used' ? t.library.inUse : t.common.notInUse);
  const filters = [
    groups.length > 1 && {
      title: t.library.groupFilter,
      value: shownGroup,
      options: [{ value: '', label: t.library.allGroups }, ...groups.map((g) => ({ value: g.title, label: g.title }))],
      onChange: setGroup,
    },
    bothOnOff && {
      title: t.library.onOffFilter,
      value: shownOnOff,
      options: [
        { value: '', label: t.library.allOnOff },
        { value: 'on', label: onOffLabel('on') },
        { value: 'off', label: onOffLabel('off') },
      ],
      onChange: (v: string) => setOnOff(v as OnOff),
    },
    bothUses && {
      title: t.library.useFilter,
      value: shownUse,
      options: [
        { value: '', label: t.library.allUses },
        { value: 'used', label: useLabel('used') },
        { value: 'unused', label: useLabel('unused') },
      ],
      onChange: (v: string) => setUse(v as Use),
    },
  ].filter((g) => !!g);
  const chips = [
    shownGroup && { key: 'group', label: shownGroup, clear: () => setGroup('') },
    shownOnOff && { key: 'onOff', label: onOffLabel(shownOnOff), clear: () => setOnOff('') },
    shownUse && { key: 'use', label: useLabel(shownUse), clear: () => setUse('') },
  ].filter((c) => !!c);
  const data: BlockData = { lists: env.lists, testimonials: env.testimonials, relations: env.relations, site: env.site };
  const sheet = (() => {
    if (!open) return null;
    if ('block' in open) {
      const b = open.block;
      const here = pages[b.type];
      const shown = b.draw ? example(b, here, files, data) : null;
      const app = apps.find((a) => a.id === b.app);
      return {
        label: b.label,
        icon: b.icon,
        about: `${b.hint ?? b.label} ${b.app ? t.blockSettings.isApp(app?.label ?? b.app) : t.blockSettings.isStandard}`,
        looks: shown && (
          <Looks
            key={b.type}
            note={(blank) => (shown.on ? t.blockSettings.asOn(shown.on) : blank ? t.blockSettings.nothing : t.blockSettings.empty)}
          >
            {preview(b.type, shown.props, data)}
          </Looks>
        ),
        toggle: <BlockSwitch block={b} env={env} files={files} />,
        usedTitle: t.blockSettings.pages,
        used: here.map((p) => ({ href: `#${p.path}`, title: p.title })),
        none: t.blockSettings.noPages,
      };
    }
    const { app, list } = open;
    const kind = app.kinds![list];
    const c = collections.find((x) => x.id === list)!;
    const shown = kindExample(app, list, files, data);
    return {
      label: kind.label,
      icon: kind.icon,
      about: `${kind.hint ?? kind.label} ${t.blockSettings.isKind(c.singular, app.label)}`,
      looks: shown && (
        <Looks
          key={kindKey(list, app.id)}
          note={(blank) => (shown.on ? t.blockSettings.asIn(shown.on) : blank ? t.blockSettings.kindNothing : t.blockSettings.kindEmpty)}
        >
          {shown.node}
        </Looks>
      ),
      toggle: <KindSwitch app={app} list={list} env={env} files={files} />,
      usedTitle: t.blockSettings.usedIn,
      used: entriesOf(app, list, files),
      none: t.blockSettings.noEntries(c.label.toLocaleLowerCase()),
    };
  })();
  const sidePane = useStandardSideSheet(sheet, () => setOpen(null), pane);

  const sheetBody = (shown: NonNullable<typeof sheet>) => (
    <>
      <ul className={segmentedListClass}>
        <ListItem leadingIcon={<shown.icon />} headline={shown.about} lines={3} />
      </ul>
      {shown.looks}
      {shown.toggle}
      <div>
        <p className="mo-editor-used-title">{shown.usedTitle}</p>
        {shown.used.length ? (
          <ul className={listClass}>
            {shown.used.map((u) => (
              <ListItem key={u.href} href={u.href} onClick={() => dialog.current?.close()} headline={u.title} />
            ))}
          </ul>
        ) : (
          <EmptyNote>{shown.none}</EmptyNote>
        )}
      </div>
    </>
  );

  return (
    <Screen title={t.common.parts.blockSettings} wide back={backFrom('block-settings')}>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.common.searchIn(t.common.parts.blockSettings)}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS.map((s) => ({ value: s, label: t.library.sorts[s] }))}
            onChange={pickSort}
          />
        }
        filter={filters.length > 0 && <Filters title={t.library.filter} selected={chips.length > 0} groups={filters} />}
        className="mo-editor-settings-group"
      />
      {chips.length > 0 && (
        <div className="mo-editor-filter-row">
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </div>
      )}
      <div className="mo-editor-split">
        <div className="mo-fill">
          {!found.length && !(sort === 'group' && inGroups.some((g) => g.empty)) ? (
            <EmptyNote>{t.common.noMatch}</EmptyNote>
          ) : sort === 'group' ? (
            inGroups
              .filter((g) => g.rows.length || g.empty)
              .map((g) => (
                <Group key={g.title} title={g.title}>
                  {g.rows.map((r) => r.node)}
                  {g.empty && <ListItem disabled headline={t.blockSettings.noBlocks} />}
                </Group>
              ))
          ) : (
            lettered.map((g) => (
              <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
                {g.items.map((r) => r.node)}
              </Group>
            ))
          )}
        </div>
        {pane && (
          <SiteSideSheet {...sidePane.sheetProps} headline={sidePane.shown?.label ?? ''}>
            {sidePane.shown && sheetBody(sidePane.shown)}
          </SiteSideSheet>
        )}
      </div>
      <BottomSheet
        ref={dialog}
        aria-label={sheet?.label}
        onClose={(e) => e.target === e.currentTarget && setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <SheetTitle title={sheet?.label ?? ''} onClose={() => dialog.current?.close()} />
        {sheet && !pane && <SheetBody>{sheetBody(sheet)}</SheetBody>}
      </BottomSheet>
    </Screen>
  );
}
