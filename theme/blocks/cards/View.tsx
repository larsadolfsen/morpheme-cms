import LinkCards from '@theme/blocks/cards/LinkCards';
import type { CardsView } from '@morphemecms/cms/src/standard/cards/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Cards({ view }: { view: CardsView }) {
  return (
    <>
      <LinkCards
        items={view.items}
        design={view.design}
        color={view.color}
        more={view.more}
        columnSpan={view.columnSpan}
        className={useInText() || undefined}
      />
    </>
  );
}
