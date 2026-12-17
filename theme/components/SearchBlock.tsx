import Search from '@theme/ui/Search';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function SearchBlock({
  form = 'bar',
  label,
  source = '/search.json',
}: {
  form?: 'bar' | 'icon';
  label?: string;
  source?: string;
}) {
  return (
    <Search
      opener={form}
      source={source}
      label={label || siteT.theme.searchHint}
      backLabel={siteT.theme.searchBack}
      clearLabel={siteT.theme.searchClear}
      emptyText={siteT.theme.searchEmpty}
      results={[]}
    />
  );
}
