import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import type { LinkCard } from '@morphemecms/cms/src/standard/cards/view';
import Image from '@theme/ui/Image';
import Video from '@theme/ui/Video';
import { Svg } from '@morphemecms/cms/src/icon';

export const columnSpanStyle = (span?: number) => (span ? { gridColumn: `span min(${span}, var(--mo-comp-grid-columns, 4))` } : undefined);

export const sizes = `(min-width: ${BREAKPOINTS.medium}px) 352px, 100vw`;

export function CardMedia({ card }: { card: LinkCard }) {
  return (
    <>
      {card.media === 'image' && card.image && (
        <Image
          image={card.image}
          sizes={sizes}
          ratio={card.ratio && card.ratio !== '3:2' ? card.ratio.replace(':', ' / ') : undefined}
          className="mo-block-cards__card-picture"
        />
      )}
      {card.media === 'video' && card.video && (
        <span className="mo-block-cards__card-video">
          <Video {...card.video} />
        </span>
      )}
      {card.media === 'icon' && card.icon && (
        <Svg name={card.icon} size={28} className="mo-block-cards__card-icon" iconColor={card.iconColor} />
      )}
    </>
  );
}
