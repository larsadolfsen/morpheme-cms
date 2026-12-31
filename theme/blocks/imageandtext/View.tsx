import type { CardsView } from '@morphemecms/cms/src/standard/cardItems/view';
import CardList from '@theme/blocks/CardList';

export default function ImageAndText({ view, headingId }: { view: CardsView; headingId?: string }) {
  return <CardList view={view} kind="plain" headingId={headingId} />;
}
