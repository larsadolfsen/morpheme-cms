import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type ChangeEvent } from 'react';
import Screen from './editor/shell/Screen';
import { Choice, Filters, Group, segmentedListClass, SupportingText, SearchRow, EmptyNote } from './ui';
import { Preview } from './editor/components/Preview';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetBody } from './editor/components/SheetBody';
import { ListDetail, useTwoPanes } from './editor/components/ListDetail';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Switch from '@theme/ui/Switch';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import { kindAndName, savedText } from './editor/data/save/deploy';
import { useBlockUses, type BlockUse, type BlockUses } from './blockUses';
import { byText } from './schema';
import { exampleOf, type BlockData, type BlockProps, type SiteBlock } from './blocks';
import { blocksIn } from '../lib/blocks.mjs';
import { apps, offBlocks, preview, siteBlocks } from './editor/data/blocks/registry';
import { activeApps } from './apps';
import { asWritten, backFrom } from './editor/data/settings/site';
import { headed, letterOf } from './Sheet';
import { config } from '@site/editor';
import { siteT, t } from './i18n';
import { materialIcon } from './icon';
import { ListItem } from '@theme/ui/List';

const blocks = [...siteBlocks].sort((a, b) => byText(a.label, b.label));

const siteLabel = (b: SiteBlock) =>
  (b.standard ? (siteT.blocks as Record<string, { label?: string }>)[b.type]?.label : undefined) ?? asWritten(b).label;

function example(block: SiteBlock, uses: BlockUse[], files: RepoFile[], data: BlockData): { props: BlockProps; on?: string } {
  const copies = uses.flatMap(({ path, title }) => {
    const text = (path && files.find((f) => f.path === path)?.text) || '';
    return blocksIn(text)
      .filter((b) => b.type === block.type)
      .map((b) => ({ props: b.props as BlockProps, on: title }));
  });
  return copies.find((c) => !c.props.hidden) ?? copies[0] ?? { props: exampleOf(block, data) };
}

function Looks({ children, note }: { children: ReactNode; note: (blank: boolean) => string }) {
  const box = useRef<HTMLDivElement>(null);
  const [blank, setBlank] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    setBlank(!!el && !el.textContent?.trim() && !el.querySelector('img, svg, iframe, video'));
  }, [children]);
  return (
    <Group title={t.blockSettings.looks} text>
      <div ref={box} hidden={blank}>
        <Preview>{children}</Preview>
      </div>
      <SupportingText>{note(blank)}</SupportingText>
    </Group>
  );
}

export function useOnOff(block: SiteBlock, { uses, usesNow }: BlockUses, env: Env, files: RepoFile[]) {
  const id = block.type;
  const notify = env.notify;
  const [saving, setSaving] = useState(false);
  const off = offBlocks(files);
  const on = !off.includes(id);
  const stuck = on && !!uses.get(id)?.length;

  async function turn(on: boolean) {
    const file = files.find((f) => f.path === config.blockSettings);
    const next = off.filter((t) => t !== id).concat(on ? [] : [id]);
    const text = `${JSON.stringify({ off: siteBlocks.map((b) => b.type).filter((t) => next.includes(t)) }, null, 2)}\n`;
    if (text === file?.text) return;
    const change = t.app.changes[on ? 'turnedOn' : 'turnedOff'](kindAndName(t.app.changes.block, block.label));
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const count = on ? 0 : ((await usesNow()).get(id)?.length ?? 0);
      if (count) return notify({ text: t.blockSettings.stillOn(count), error: true, kind: 'failed' });
      const path = config.blockSettings;
      const oids = await env.commit(
        siteT.blockSettings.commit[on ? 'on' : 'off'](siteLabel(block)),
        [{ path, content: text, oid: file?.oid || null }],
        change,
      );
      env.onSaved({ path, oid: oids[path], text });
      notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return { on, stuck, saving, turn };
}

export function BlockSwitch({ block, uses, env, files }: { block: SiteBlock; uses: BlockUses; env: Env; files: RepoFile[] }) {
  const { on, stuck, saving, turn } = useOnOff(block, uses, env, files);
  return (
    <Switch
      label={t.blockSettings.active}
      supporting={stuck ? t.blockSettings.stuck : on ? t.blockSettings.onHint : t.blockSettings.offHint}
      icons="both"
      checked={on}
      disabled={stuck || saving}
      onChange={(e: ChangeEvent<HTMLInputElement>) => turn(e.target.checked)}
    />
  );
}

type Sort = 'group' | 'az' | 'za';
const SORTS: Sort[] = ['group', 'az', 'za'];
const SORT_KEY = 'editor-sort-block-settings';
type OnOff = '' | 'on' | 'off';
type Use = '' | 'used' | 'unused';

type Row = { key: string; label: string; group: string; used: boolean; on: boolean; node: ReactNode };

export default function BlockSettings({ env, files }: { env: Env; files: RepoFile[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const twoPanes = useTwoPanes();
  const [open, setOpen] = useState<SiteBlock | null>(null);
  useEffect(() => {
    if (!twoPanes && open) dialog.current?.showModal();
  }, [twoPanes]);
  const off = offBlocks(files);
  const blockUses = useBlockUses(files);
  const { known, problem } = blockUses;
  const usesOf = (b: SiteBlock) => blockUses.uses.get(b.type) ?? [];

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
    used: usesOf(b).length > 0,
    on: !off.includes(b.type),
    node: (
      <ListItem
        key={b.type}
        selected={twoPanes && open?.type === b.type}
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(b);
          if (!twoPanes) dialog.current?.showModal();
        }}
        leadingIcon={<b.icon />}
        headline={b.label}
        trailingSupporting={off.includes(b.type) ? t.blockSettings.inactive : known ? usesOf(b).length : undefined}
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
      rows: blocks.filter((b) => b.app === a.id).map((b) => blockRow(b, a.label)),
    }));
  const groups = [
    { title: t.blockSettings.standard, rows: blocks.filter((b) => b.standard).map((b) => blockRow(b, t.blockSettings.standard)) },
    ...fromApps,
  ];
  const all = groups.flatMap((g) => g.rows);
  const bothOnOff = all.some((r) => r.on === true) && all.some((r) => r.on === false);
  const bothUses = known && all.some((r) => r.used) && all.some((r) => !r.used);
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
  const sheetBody = (b: SiteBlock) => {
    const used = usesOf(b);
    const shown = b.draw ? example(b, used, files, data) : null;
    const from = b.app ? t.blockSettings.isApp(apps.find((a) => a.id === b.app)?.label ?? b.app) : t.blockSettings.isStandard;
    return (
      <>
        <ul className={segmentedListClass}>
          <ListItem leadingIcon={<b.icon />} headline={`${b.hint ?? b.label} ${from}`} lines={3} />
        </ul>
        {shown && (
          <Looks
            key={b.type}
            note={(blank) => (shown.on ? t.blockSettings.asOn(shown.on) : blank ? t.blockSettings.nothing : t.blockSettings.empty)}
          >
            {preview(b.type, shown.props, data)}
          </Looks>
        )}
        <BlockSwitch block={b} uses={blockUses} env={env} files={files} />
        <Group title={t.blockSettings.pages} text={!used.length}>
          {used.length ? (
            used.map(({ href, title }) => <ListItem key={href} href={href} onClick={() => dialog.current?.close()} headline={title} />)
          ) : (
            <EmptyNote>{problem || (known && t.apps.notUsed)}</EmptyNote>
          )}
        </Group>
      </>
    );
  };

  return (
    <Screen title={t.common.parts.blockSettings} wide panel back={backFrom('block-settings')}>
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
      />
      {chips.length > 0 && (
        <ChipSet label={t.library.filter}>
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {problem && <SupportingText medium>{problem}</SupportingText>}
      <ListDetail
        list={
          !found.length && !(sort === 'group' && inGroups.some((g) => g.empty)) ? (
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
          )
        }
        twoPanes={twoPanes}
        headline={open?.label}
        empty={t.blockSettings.choose}
        onClose={() => setOpen(null)}
      >
        {open && sheetBody(open)}
      </ListDetail>
      {!twoPanes && (
        <BottomSheet
          ref={dialog}
          panel
          aria-label={open?.label}
          onClose={(e) => e.target === e.currentTarget && setOpen(null)}
          onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        >
          <SheetTitle title={open?.label ?? ''} onClose={() => dialog.current?.close()} />
          {open && <SheetBody>{sheetBody(open)}</SheetBody>}
        </BottomSheet>
      )}
    </Screen>
  );
}
