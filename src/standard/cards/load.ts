import { facadeOf } from '../../../lib/video.mjs';
import { videoOf } from '../../../lib/video-id.mjs';
import { imageOf } from '../load';
import type { Load } from '../view';
import { loadButtons } from '../buttons/load';
import { columnSpanOf } from '../columnSpan';
import { mediaPlacementOf, opensOf } from './logic.mjs';
import shared from './shared';
import { cardsOf, DEFAULT_RATIO, filterOf, ratioProp, type CardsView, type LinkCardProps } from './view';

export async function loadCards(items: LinkCardProps[], media?: unknown, ratio: string = DEFAULT_RATIO) {
  const buttons = await Promise.all(items.map((card) => loadButtons(card.buttons)));
  return cardsOf(items, media, ratio, {
    image: imageOf,
    video: (url, title) => {
      const video = videoOf(url);
      return video ? facadeOf(video, title) : null;
    },
    buttons: (_, i) => buttons[i],
  });
}

export const load: Load<CardsView> = async (props, { texts }) => {
  const items = await loadCards(props.items ?? [], props.media, ratioProp(props));
  return {
    design: props.design || undefined,
    color: props.design === 'filled' ? props.color || undefined : undefined,
    more: texts.more ?? shared.values.more,
    ...columnSpanOf(props),
    ...mediaPlacementOf(props),
    opens: opensOf(props.imageOpensIn),
    ...filterOf(props, items),
    items,
  };
};
