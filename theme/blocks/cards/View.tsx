import LinkCards from '@theme/blocks/cards/LinkCards';
import Button from '@theme/ui/Button';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Lightbox from '@theme/ui/Lightbox';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CardsView } from '@morphemecms/cms/src/standard/cards/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function Cards({ view }: { view: CardsView }) {
  const say = siteT.blocks.cards;
  const inText = useInText() || undefined;
  const lightbox = view.opens === 'lightbox' && view.items.some((card) => card.imageOnly && card.image && !card.href);
  const wrapped = lightbox || Boolean(view.filter);
  const cards = (
    <LinkCards
      items={view.items}
      opens={view.opens}
      design={view.design}
      color={view.color}
      more={view.more}
      columnSpan={view.columnSpan}
      className={wrapped ? undefined : inText}
    />
  );
  if (!wrapped) return cards;
  return (
    <div className={inText} data-cards-lightbox={lightbox ? '' : undefined} data-cards-filter={view.filter ? '' : undefined}>
      {view.filter && (
        <>
          <div className="mo-block-cards__filter" data-cards-filter-box="" hidden>
            <ChipSet label={say.filterLabel}>
              {view.filter.map((keyword) => (
                <Chip key={keyword} kind="filter" label={keyword} data-keyword={keyword} />
              ))}
            </ChipSet>
            <Button kind="text" className="mo-block-cards__clear" data-cards-clear="" hidden>
              {say.clear}
            </Button>
          </div>
          <p className="mo-visually-hidden" data-cards-count="" data-template={say.count} aria-live="polite" />
        </>
      )}
      {cards}
      {view.filter && (
        <p className="mo-block-cards__empty" data-cards-empty="" hidden>
          {say.empty}
        </p>
      )}
      {lightbox && (
        <Lightbox
          label={say.viewer}
          closeLabel={say.close}
          previousLabel={say.previous}
          nextLabel={say.next}
          zoomInLabel={say.zoomIn}
          zoomOutLabel={say.zoomOut}
          data-position={say.position}
        />
      )}
    </div>
  );
}
