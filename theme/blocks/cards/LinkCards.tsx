import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { Svg } from '@morphemecms/cms/src/icon';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CardsView, LinkCard } from '@morphemecms/cms/src/standard/cards/view';
import Buttons from '@theme/blocks/buttons/Buttons';
import Video from '@theme/blocks/video/View';
import Card, { CardMedia as MediaBox, cardKinds, type CardKind } from '@theme/ui/Card';
import ImageFrame from '@theme/ui/ImageFrame';

const cutStyle = ([x, y, w]: number[]) => ({
  width: `${Math.round((100 / w) * 100 * 100) / 100}%`,
  height: 'auto',
  maxWidth: 'none',
  objectFit: 'fill' as const,
  transform: `translate(${-Math.round(x * 10) / 10}%, ${-Math.round(y * 10) / 10}%)`,
});

export const columnSpanStyle = (span?: number) => (span ? { gridColumn: `span min(${span}, var(--mo-comp-grid-columns, 4))` } : undefined);

const sizes = `(min-width: ${BREAKPOINTS.medium}px) 352px, 100vw`;

export function CardMedia({ card }: { card: LinkCard }) {
  return (
    <>
      {card.media === 'image' && card.image && (
        <span
          className="mo-image-frame mo-block-cards__card-picture"
          style={card.ratio && card.ratio !== '3:2' ? { aspectRatio: card.ratio.replace(':', ' / ') } : undefined}
        >
          <img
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
        </span>
      )}
      {card.media === 'video' && card.video && (
        <span className="mo-block-cards__card-video">
          <Video view={card.video} />
        </span>
      )}
      {card.media === 'icon' && card.icon && (
        <Svg name={card.icon} size={28} className="mo-block-cards__card-icon" iconColor={card.iconColor} />
      )}
    </>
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

export default function LinkCards({
  items,
  more,
  opens,
  design,
  color,
  columnSpan,
  className,
}: {
  items: LinkCard[];
  more: string;
  opens: CardsView['opens'];
  design?: string;
  color?: string;
  columnSpan?: number;
  className?: string;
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
  const span = columnSpanStyle(columnSpan);
  return (
    <ul className={['mo-block-cards', colored, className].filter(Boolean).join(' ')}>
      {items.map((card, i) => (
        <li key={i} style={span} data-caption={card.caption} data-keywords={card.keywords && JSON.stringify(card.keywords)}>
          {cardOf(card)}
        </li>
      ))}
    </ul>
  );
}
