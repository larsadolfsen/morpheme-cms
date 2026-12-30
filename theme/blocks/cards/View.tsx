import Button from '@theme/ui/Button';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Lightbox from '@theme/ui/Lightbox';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CardsView, LinkCard } from '@morphemecms/cms/src/standard/cards/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import Card, { type CardKind, CardMedia as MediaBox, cardColumnSpan, cardKinds } from '@theme/ui/Card';
import ImageFrame from '@theme/ui/ImageFrame';
import { cutStyle, sizes } from '@theme/blocks/CardMedia';
import { columnSpanStyle } from '@theme/blocks/columnSpan';
import Video from '@theme/blocks/video/View';
import { Svg } from '@morphemecms/cms/src/icon';
import Buttons from '@theme/blocks/Buttons';

export default function Cards({ view, headingId }: { view: CardsView; headingId?: string }) {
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
      headingId={headingId}
      filterable={Boolean(view.filter)}
    />
  );
  if (!wrapped) return cards;
  return (
    <div className={inText} data-cards-lightbox={lightbox ? '' : undefined} data-filterable={view.filter ? '' : undefined}>
      {view.filter && (
        <>
          <div className="mo-block-cards__filter" data-filter-chips="" hidden>
            <ChipSet label={say.filterLabel}>
              {view.filter.map((keyword) => (
                <Chip key={keyword} kind="filter" label={keyword} data-keyword={keyword} />
              ))}
            </ChipSet>
            <Button kind="text" className="mo-block-cards__clear" data-filter-clear="" hidden>
              {say.clear}
            </Button>
          </div>
          <p className="mo-visually-hidden" data-filter-count="" data-template={say.count} aria-live="polite" />
        </>
      )}
      {cards}
      {view.filter && (
        <p className="mo-block-cards__empty" data-filter-empty="" hidden>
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

function mediaOf(card: LinkCard, kind: CardKind) {
  if (card.media === 'image' && card.image) {
    const [w, h] = card.ratio ? card.ratio.split(':').map(Number) : [3, 2];
    return (
      <MediaBox kind={kind} ratio={w && h ? w / h : 3 / 2}>
        <ImageFrame
          width={card.image.width}
          height={card.image.height}
          sized={card.image.crop ? false : undefined}
          style={card.image.crop ? { blockSize: '100%' } : undefined}
        >
          <img
            data-mo-hero={card.href ? '' : undefined}
            style={card.image.crop ? cutStyle(card.image.crop) : undefined}
            src={card.image.src}
            srcSet={card.image.srcset}
            sizes={card.image.srcset ? sizes : undefined}
            width={card.image.width}
            height={card.image.height}
            alt={card.image.alt ?? ''}
            loading="lazy"
            decoding="async"
          />
        </ImageFrame>
      </MediaBox>
    );
  }
  if (card.media === 'video' && card.video) return <Video view={card.video} />;
  return undefined;
}

function LinkCards({
  items,
  more,
  opens,
  design,
  color,
  columnSpan,
  className,
  headingId,
  filterable,
}: {
  items: LinkCard[];
  more: string;
  opens: CardsView['opens'];
  design?: string;
  color?: string;
  columnSpan?: number;
  className?: string;
  headingId?: string;
  filterable?: boolean;
}) {
  const say = siteT.blocks.cards;
  const type: CardKind = cardKinds.find((k) => k === design) ?? 'outlined';
  const colored = type === 'filled' && color ? `mo-block-cards__${color} mo-is-colored` : undefined;
  const cardOf = (card: LinkCard) => {
    const parts = {
      kind: type,
      className: 'mo-block-cards__card',
      media: mediaOf(card, type),
      icon:
        card.media === 'icon' && card.icon ? (
          <Svg name={card.icon} size={24} className="mo-block-cards__card-icon" iconColor={card.iconColor} />
        ) : undefined,
      headline: card.title,
      subhead: card.subhead || undefined,
      supporting: card.text || card.caption || undefined,
    };
    if (card.imageOnly && card.image) {
      const label = card.image.alt || card.title ? undefined : card.caption || say.imageName;
      if (card.href) return <Card {...parts} href={card.href} aria-label={label} />;
      if (opens === 'lightbox') return <Card {...parts} href={card.image.src} aria-label={label} data-image="" />;
      return <Card {...parts} />;
    }
    return card.href ? (
      <Card {...parts} href={card.href}>
        <span className="mo-block-cards__card-more">
          {more}
          <Svg name="arrow_forward" size={18} className="mo-block-cards__card-arrow" />
        </span>
      </Card>
    ) : (
      <Card {...parts} actions={card.buttons.length > 0 ? <Buttons buttons={card.buttons} /> : undefined} divider={card.divider} />
    );
  };
  const span = columnSpanStyle(columnSpan ?? cardColumnSpan);
  return (
    <ul
      className={['mo-block-cards', colored, className].filter(Boolean).join(' ')}
      aria-labelledby={headingId}
      data-filter-items={filterable ? '' : undefined}
    >
      {items.map((card, i) => (
        <li key={i} style={span} data-caption={card.caption} data-keywords={card.keywords && JSON.stringify(card.keywords)}>
          {cardOf(card)}
        </li>
      ))}
    </ul>
  );
}
