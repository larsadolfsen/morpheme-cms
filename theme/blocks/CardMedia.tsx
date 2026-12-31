import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { ratioOf } from '@morphemecms/cms/lib/crop.mjs';
import type { CardsView, LinkCard } from '@morphemecms/cms/src/standard/cardItems/view';
import { CardMedia, type CardKind } from '@theme/ui/Card';
import Image from '@theme/ui/Image';
import Video from '@theme/ui/Video';

const sizes = `(min-width: ${BREAKPOINTS.medium}px) 352px, 100vw`;

const SIDE_MEDIA = 7 / 12;

const plainSizes = ({ columnSpan = 12, mediaPlacement = 'Top', mediaPlacementFrom }: Partial<CardsView>) => {
  const media = mediaPlacement === 'Top' || mediaPlacementFrom ? 1 : SIDE_MEDIA;
  const wide = (from: number, columns: number) => `(min-width: ${from}px) ${Math.ceil(Math.min(columnSpan / columns, 1) * media * 100)}vw`;
  return [wide(BREAKPOINTS.large, 12), wide(BREAKPOINTS.expanded, 8), '100vw'].join(', ');
};

export function mediaOf(card: LinkCard, kind: CardKind | 'plain', view: Partial<CardsView> = {}) {
  const plain = kind === 'plain';
  const shown = plain ? plainSizes(view) : sizes;
  if (card.media === 'video' && card.video) return <Video {...card.video} sizes={shown} />;
  if (card.media !== 'image' || !card.image) return undefined;
  const image = <Image image={card.image} sizes={shown} hero={Boolean(card.href)} />;
  return plain ? (
    image
  ) : (
    <CardMedia kind={kind} ratio={ratioOf(card.ratio)}>
      {image}
    </CardMedia>
  );
}
