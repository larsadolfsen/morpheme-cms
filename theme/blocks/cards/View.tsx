import type { CardsView } from '@morphemecms/cms/src/standard/cardItems/view';
import CardList from '@theme/blocks/CardList';
import { cardKinds } from '@theme/ui/Card';

export default function Cards({ view, headingId }: { view: CardsView; headingId?: string }) {
  return <CardList view={view} kind={cardKinds.find((kind) => kind === view.design) ?? 'outlined'} headingId={headingId} />;
}
