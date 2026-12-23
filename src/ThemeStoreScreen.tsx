import type { ReactNode } from 'react';
import Screen from './editor/shell/Screen';
import { EmptyNote, Group, useKept } from './ui';
import type { Env } from './editor/shell/App';
import { StoreNotice, StoreRound, useStoreConnected, useStoreKey } from './StoreStatus';
import { StoreSearchRow, useStateFilter } from './StoreSearchRow';
import { useSort } from './editor/data/store/storeSort';
import { byText } from './schema';
import { headed, letterOf } from './Sheet';
import { allThemes, ThemeRow, themeInstalled, useThemeCatalog } from './ThemeStore';
import { backToAppearance } from './editor/screens/style/themeStatus';
import { filterThemes } from './editor/blocks/filter-search/themeFilter.mjs';
import { t } from './i18n';

export function ThemeStoreScreen({ env, header }: { env: Env; header?: ReactNode }) {
  return <StoreRound>{(again) => <ThemeStoreList env={env} again={again} header={header} />}</StoreRound>;
}

function ThemeStoreList({ env, again, header }: { env: Env; again: () => void; header?: ReactNode }) {
  const key = useStoreKey();
  const catalog = useThemeCatalog(env);
  const connected = useStoreConnected(env);
  const [query, setQuery] = useKept('theme-store-search', '');
  const [sort, pickSort] = useSort();
  const stateFilter = useStateFilter('theme-store');

  const groups = headed(
    filterThemes(allThemes(catalog), { query, state: stateFilter.state, sort, installed: themeInstalled, compare: byText }),
    (x) => letterOf(x.name),
  );

  return (
    <Screen title={t.common.parts.themeStore} wide back={backToAppearance}>
      {header}
      <StoreSearchRow
        query={query}
        onQuery={setQuery}
        label={t.library.searchThemes}
        sort={sort}
        pickSort={pickSort}
        groups={[stateFilter.group]}
        chips={[stateFilter.chip]}
      />
      <StoreNotice connected={connected} read={catalog} mayChange={key?.mayChange ?? false} again={again} />
      {catalog === null ? null : !groups.length ? (
        <EmptyNote>{t.common.noMatch}</EmptyNote>
      ) : (
        groups.map((g) => (
          <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
            {g.items.map((x) => (
              <ThemeRow key={x.id} of={x} />
            ))}
          </Group>
        ))
      )}
    </Screen>
  );
}
