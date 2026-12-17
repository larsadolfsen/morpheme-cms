import Search from '@theme/ui/Search';
import { siteT } from '@morphemecms/cms/src/i18n';

export const headerSearchClass = 'mo-header__search';

export default function HeaderSearch({ label }: { label?: string | null }) {
  if (label === null || label === undefined) return <span data-editor="header-search" hidden />;
  return (
    <div data-editor="header-search" className={headerSearchClass}>
      <Search
        opener="icon"
        source="/search.json"
        label={label || siteT.theme.searchHint}
        backLabel={siteT.theme.searchBack}
        clearLabel={siteT.theme.searchClear}
        emptyText={siteT.theme.searchEmpty}
        results={[]}
      />
    </div>
  );
}
