import SearchBlock from '@theme/components/SearchBlock';
import type { SearchView } from '@morphemecms/cms/src/standard/search/view';

export default function Search({ view }: { view: SearchView }) {
  return <SearchBlock form="icon" label={view.label} />;
}
