import LinkCards from '@theme/blocks/cards/LinkCards';
import Lightbox from '@theme/ui/Lightbox';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CardsView } from '@morphemecms/cms/src/standard/cards/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Cards({ view }: { view: CardsView }) {
  const say = siteT.blocks.cards;
  const inText = useInText() || undefined;
  const lightbox = view.opens === 'lightbox' && view.items.some((card) => card.imageOnly && card.image && !card.href);
  const cards = (
    <LinkCards
      items={view.items}
      opens={view.opens}
      design={view.design}
      color={view.color}
      more={view.more}
      className={lightbox ? undefined : inText}
    />
  );
  if (!lightbox) return cards;
  return (
    <div className={inText} data-cards-lightbox="">
      {cards}
      <Lightbox
        label={say.viewer}
        closeLabel={say.close}
        previousLabel={say.previous}
        nextLabel={say.next}
        zoomInLabel={say.zoomIn}
        zoomOutLabel={say.zoomOut}
        data-position={say.position}
      />
    </div>
  );
}
