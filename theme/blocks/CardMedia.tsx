import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { ratioOf } from '@morphemecms/cms/lib/crop.mjs';
import type { LinkCard } from '@morphemecms/cms/src/standard/cardItems/view';
import { CardMedia, type CardKind } from '@theme/ui/Card';
import Image from '@theme/ui/Image';
import Video from '@theme/ui/Video';

const sizes = `(min-width: ${BREAKPOINTS.medium}px) 352px, 100vw`;

export function mediaOf(card: LinkCard, kind: CardKind) {
  if (card.media === 'image' && card.image)
    return (
      <CardMedia kind={kind} ratio={ratioOf(card.ratio)}>
        <Image image={card.image} sizes={sizes} hero={Boolean(card.href)} />
      </CardMedia>
    );
  if (card.media === 'video' && card.video) return <Video {...card.video} sizes={sizes} />;
  return undefined;
}
