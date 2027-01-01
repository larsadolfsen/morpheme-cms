import type { RepoFile } from '../../data/save/github';
import { useKept, SearchRow, Choice, Filters, SupportingText } from '../../../ui';
import { useState, useMemo } from 'react';
import { blockParts, blockGroups } from '../../data/settings/site';
import { useBlockUses } from '../../../blockUses';
import { type Part, byText } from '../../../schema';
import { headed, letterOf } from '../../../Sheet';
import { t } from '../../../i18n';
import Screen from '../../shell/Screen';
import { siteName } from '@site/editor';
import { materialIcon } from '../../../icon';
import ChipSet from '@theme/ui/ChipSet';
import Chip from '@theme/ui/Chip';
import { PartGroup } from '../settings/parts';

type BlockSort = 'group' | 'az' | 'za';

const BLOCK_SORTS: BlockSort[] = ['group', 'az', 'za'];

const BLOCK_SORT_KEY = 'editor-sort-blocks';

type Use = '' | 'used' | 'unused';

export function Blocks({ files }: { files: RepoFile[] }) {
  const [query, setQuery] = useKept('blocks-search', '');
  const [sort, setSort] = useState<BlockSort>(() => {
    try {
      const saved = localStorage.getItem(BLOCK_SORT_KEY);
      if (BLOCK_SORTS.some((s) => s === saved)) return saved as BlockSort;
    } catch {}
    return 'group';
  });
  const [group, setGroup] = useKept('blocks-group', '');
  const [use, setUse] = useKept<Use>('blocks-use', '');
  const { uses, known, problem } = useBlockUses(files);
  const used = useMemo(() => new Set(blockParts.filter((p) => uses.get(p.id)?.length).map((p) => p.id)), [uses]);
  const bothUses = known && blockParts.some((p) => used.has(p.id)) && blockParts.some((p) => !used.has(p.id));
  const shownUse = bothUses ? use : '';
  const shownGroup = blockGroups.some((g) => g.title === group) ? group : '';

  function pickSort(next: BlockSort) {
    setSort(next);
    try {
      localStorage.setItem(BLOCK_SORT_KEY, next);
    } catch {}
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (p: Part) =>
    words.every((w) => p.label.toLowerCase().includes(w)) && (!shownUse || used.has(p.id) === (shownUse === 'used'));
  const inGroups = blockGroups
    .filter((g) => !shownGroup || g.title === shownGroup)
    .map((g) => ({ title: g.title, parts: g.parts.filter(fits) }))
    .filter((g) => g.parts.length > 0);
  const lettered =
    sort === 'group'
      ? []
      : headed(
          inGroups.flatMap((g) => g.parts).sort((a, b) => (sort === 'za' ? -1 : 1) * byText(a.label, b.label)),
          (p) => letterOf(p.label),
        );
  const useLabel = (u: Use) => (u === 'used' ? t.library.inUse : t.common.notInUse);
  const filters = [
    blockGroups.length > 1 && {
      title: t.library.groupFilter,
      value: shownGroup,
      options: [{ value: '', label: t.library.allGroups }, ...blockGroups.map((g) => ({ value: g.title, label: g.title }))],
      onChange: setGroup,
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
    shownUse && { key: 'use', label: useLabel(shownUse), clear: () => setUse('') },
  ].filter((c) => !!c);

  return (
    <Screen title={t.common.parts.blocks} wide back={{ href: '#', label: siteName }}>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.common.searchIn(t.common.parts.blocks)}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={BLOCK_SORTS.map((s) => ({ value: s, label: t.library.sorts[s] }))}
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
      {!inGroups.length ? (
        <p className="mo-editor-library-empty">{t.common.noMatch}</p>
      ) : sort === 'group' ? (
        inGroups.map((g) => <PartGroup key={g.title} title={g.title} route="blocks" parts={g.parts} />)
      ) : (
        lettered.map((g) => <PartGroup key={g.key ?? 'all'} title={g.key ?? undefined} route="blocks" parts={g.items} />)
      )}
    </Screen>
  );
}
