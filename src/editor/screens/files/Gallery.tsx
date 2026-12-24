import { type TileSelection, Tile } from './Tile';
import { useState, useEffect } from 'react';
import { type Small, thumbnails } from './Thumb';
import type { Pickable } from '../../components/Pickable';
import { useKept, Choice, SearchRow, Filters, EmptyNote } from '../../../ui';
import { type Kind, KINDS, kindOf } from '../../blocks/preview/FileView';
import { tagFilterOptions, withTag } from '../../blocks/filter-search/fileTagFilter.mjs';
import { nameOfSrc } from './files';
import { locale, t } from '../../../i18n';
import { headed, letterOf, dateName } from '../../../Sheet';
import { materialIcon } from '../../../icon';
import ChipSet from '@theme/ui/ChipSet';
import Chip from '@theme/ui/Chip';

function Grid({
  srcs,
  picked,
  onPick,
  selection,
}: {
  srcs: string[];
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
}) {
  const [thumbs, setThumbs] = useState<Record<string, Small> | null>(null);
  useEffect(() => void thumbnails().then(setThumbs), []);
  return (
    <ul className="mo-staggered-grid">
      {srcs.map((src) => (
        <Tile key={src} src={src} thumbs={thumbs} picked={picked} onPick={onPick} selection={selection} />
      ))}
    </ul>
  );
}

type Sort = 'new' | 'old' | 'name';

const SORTS: Sort[] = ['new', 'old', 'name'];

const SORT_KEY = 'editor-media-sort';

const monthOf = (src: string) => {
  const m = /\/(\d{4})\/(\d{2})\/[^/]+$/.exec(src);
  return m ? `${m[1]}-${m[2]}` : '';
};

export function Gallery({
  srcs,
  used,
  tags,
  tagOptions = [],
  picked,
  onPick,
  selection,
  onShown,
}: {
  srcs: string[];
  used?: Set<string>;
  tags?: Map<string, string[]>;
  tagOptions?: Pickable[];
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
  onShown?: (srcs: string[]) => void;
}) {
  const all = !!used;
  const [kind, setKind] = useKept<'' | Kind>(all ? 'files-type' : null, '');
  const [query, setQuery] = useKept(all ? 'files-search' : null, '');
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'new';
  });
  const [date, setDate] = useKept(all ? 'files-date' : null, '');
  const [use, setUse] = useKept<'' | 'used' | 'unused'>(all ? 'files-use' : null, '');
  const [tag, setTag] = useKept(all ? 'files-tag' : null, '');

  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }

  const months = [...new Set(srcs.map(monthOf))].sort().reverse();
  const years = [...new Set(months.filter(Boolean).map((m) => m.slice(0, 4)))];
  const kinds = KINDS.filter((k) => k === kind || srcs.some((src) => kindOf(src) === k));
  const tagChoices = tags ? tagFilterOptions(tags, tagOptions, tag) : [];
  const withTagged = tags ? new Set(withTag(srcs, tags, tag)) : null;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = srcs
    .filter((src) => words.every((w) => nameOfSrc(src).toLowerCase().includes(w)))
    .filter((src) => !date || monthOf(src) === date || monthOf(src).startsWith(`${date}-`))
    .filter((src) => !use || used?.has(src) === (use === 'used'))
    .filter((src) => !kind || kindOf(src) === kind)
    .filter((src) => !withTagged || withTagged.has(src))
    .sort((a, b) =>
      sort === 'name'
        ? nameOfSrc(a).localeCompare(nameOfSrc(b), locale)
        : (sort === 'new' ? -1 : 1) * (monthOf(a).localeCompare(monthOf(b)) || nameOfSrc(a).localeCompare(nameOfSrc(b), locale)),
    );
  const groups = headed(shown, (src) => (sort === 'name' ? letterOf(nameOfSrc(src)) : monthOf(src)));
  const order = groups.flatMap((g) => g.items);
  const orderKey = order.join('\n');
  useEffect(() => onShown?.(order), [orderKey]);
  const dateOptions = [
    { value: '', label: t.media.allDates },
    ...years.flatMap((year) => [
      { value: year, label: t.media.wholeYear(year), group: year },
      ...months.filter((m) => m.startsWith(`${year}-`)).map((m) => ({ value: m, label: dateName(m), group: year })),
    ]),
  ];
  const dateChoice = (
    <Choice
      title={t.media.date}
      icon={materialIcon('calendar_today')}
      value={date}
      selected={!!date}
      options={dateOptions}
      onChange={setDate}
    />
  );
  const chips = [
    date && { label: dateName(date), clear: () => setDate('') },
    use && { label: use === 'used' ? t.media.inUse : t.common.notInUse, clear: () => setUse('') },
    kind && { label: t.media.kinds[kind].plural, clear: () => setKind('') },
    tag && { label: tagOptions.find((o) => o.value === tag)?.label ?? tag, clear: () => setTag('') },
  ].filter((c) => !!c);

  return (
    <div>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={all ? t.media.searchAll : t.media.searchLabel}
        sort={
          <Choice
            title={t.media.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS.map((value) => ({ value, label: t.media.sorts[value] }))}
            onChange={pickSort}
          />
        }
        filter={
          all && (
            <Filters
              title={t.media.filter}
              selected={!!use || !!kind || !!tag || !!date}
              clearAll={t.media.clearAll}
              onClearAll={() => {
                setUse('');
                setKind('');
                setTag('');
                setDate('');
              }}
              groups={[
                {
                  title: t.media.use,
                  value: use,
                  options: [
                    { value: '', label: t.media.all },
                    { value: 'used', label: t.media.inUse },
                    { value: 'unused', label: t.common.notInUse },
                  ],
                  onChange: (v: string) => setUse(v as typeof use),
                },
                kinds.length > 1 && {
                  title: t.media.kind,
                  value: kind,
                  options: [
                    { value: '', label: t.media.allKinds },
                    ...kinds.map((value) => ({ value, label: t.media.kinds[value].plural })),
                  ],
                  onChange: (v: string) => setKind(v as typeof kind),
                },
                tagChoices.length > 0 && {
                  title: t.media.tagFilter,
                  value: tag,
                  options: [{ value: '', label: t.media.allTags }, ...tagChoices],
                  onChange: setTag,
                },
                {
                  title: t.media.date,
                  value: date,
                  options: dateOptions,
                  onChange: setDate,
                },
              ].filter((g) => !!g)}
            />
          )
        }
        date={!all && dateChoice}
      />
      {selection?.selecting && (
        <ChipSet label={t.media.selection}>
          <Chip
            kind="input"
            selected
            label={String(selection.count)}
            removeLabel={t.media.clearSelection(selection.count)}
            onRemove={selection.clear}
            onClick={selection.clear}
          />
        </ChipSet>
      )}
      {chips.length > 0 && (
        <ChipSet label={t.media.filters}>
          {chips.map((c) => (
            <Chip kind="input" key={c.label} removeLabel={t.media.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {groups.map((g) => (
        <section key={g.key ?? 'all'} className="mo-editor-media-group">
          {g.key !== null && (
            <h2 className="mo-typescale-label-large mo-editor-group-title">{sort === 'name' ? g.key : dateName(g.key)}</h2>
          )}
          <Grid srcs={g.items} picked={picked} onPick={onPick} selection={selection} />
        </section>
      ))}
      {!shown.length && <EmptyNote>{all ? t.media.noFiles : t.media.noImages}</EmptyNote>}
    </div>
  );
}
