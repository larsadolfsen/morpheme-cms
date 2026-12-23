import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import type { LinkCard } from '@morphemecms/cms/src/standard/cards/view';
import Video from '@theme/blocks/video/View';
import { Svg } from '@morphemecms/cms/src/icon';

export const cutStyle = ([x, y, w]: number[]) => ({
  width: `${Math.round((100 / w) * 100 * 100) / 100}%`,
  height: 'auto',
  maxWidth: 'none',
  objectFit: 'fill' as const,
  transform: `translate(${-Math.round(x * 10) / 10}%, ${-Math.round(y * 10) / 10}%)`,
});

export const columnSpanStyle = (span?: number) => (span ? { gridColumn: `span min(${span}, var(--mo-comp-grid-columns, 4))` } : undefined);

export const sizes = `(min-width: ${BREAKPOINTS.medium}px) 352px, 100vw`;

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
