import Search from '@theme/ui/Search';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function SearchBlock({ label, bar, source = '/search.json' }: { label?: string; bar?: boolean; source?: string }) {
  return (
    <Search
      opener={bar ? 'bar' : 'icon'}
      source={source}
      label={label || siteT.theme.searchHint}
      backLabel={siteT.theme.searchBack}
      clearLabel={siteT.theme.searchClear}
      emptyText={siteT.theme.searchEmpty}
      results={[]}
    />
  );
}
