import Search from '@theme/ui/Search';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function SearchBlock({ label, source = '/search.json' }: { label?: string; source?: string }) {
  return (
    <Search
      opener="icon"
      source={source}
      label={label || siteT.theme.searchHint}
      backLabel={siteT.theme.searchBack}
      clearLabel={siteT.theme.searchClear}
      emptyText={siteT.theme.searchEmpty}
      results={[]}
    />
  );
}
