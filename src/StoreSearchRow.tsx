import type { ComponentProps } from 'react';
import { Filters, SearchRow, useKept } from './ui';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import { sortChoice, type Sort } from './editor/data/store/storeSort';
import { t } from './i18n';

type Group = ComponentProps<typeof Filters>['groups'][number];
export type StoreChip = { key: string; label: string; clear: () => void };

export function useStateFilter(prefix: string) {
  const [state, setState] = useKept<'' | 'installed' | 'notInstalled'>(`${prefix}-status`, '');
  const group: Group = {
    title: t.apps.stateFilter,
    value: state,
    options: [
      { value: '', label: t.apps.allStates },
      { value: 'installed', label: t.apps.installed },
      { value: 'notInstalled', label: t.apps.notInstalled },
    ],
    onChange: (v: string) => setState(v as typeof state),
  };
  const chip: StoreChip | '' = state && { key: 'state', label: t.apps[state], clear: () => setState('') };
  return { state, group, chip };
}

export function StoreSearchRow({
  query,
  onQuery,
  label,
  sort,
  pickSort,
  groups,
  chips,
}: {
  query: string;
  onQuery: (next: string) => void;
  label: string;
  sort: Sort;
  pickSort: (next: Sort) => void;
  groups: Group[];
  chips: (StoreChip | '' | false)[];
}) {
  const shown = chips.filter((c) => !!c);
  return (
    <>
      <SearchRow
        value={query}
        onChange={onQuery}
        label={label}
        sort={sortChoice(sort, pickSort)}
        filter={<Filters title={t.library.filter} selected={shown.length > 0} groups={groups} />}
        className="mo-editor-list-lead"
      />
      {shown.length > 0 && (
        <ChipSet label={t.library.filter}>
          {shown.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
    </>
  );
}
