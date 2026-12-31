import { facadeOf } from '../../../lib/video.mjs';
import { videoOf } from '../../../lib/video-id.mjs';
import { imageOf } from '../load';
import { loadButtons } from '../../buttonsLoad';
import type { CardMedia } from './logic.mjs';
import { cardsOf, type LinkCardProps } from './view';

export async function loadCards(items: LinkCardProps[], mediaFor: (card: LinkCardProps) => CardMedia, ratio: string) {
  const buttons = await Promise.all(items.map((card) => loadButtons(card.buttons)));
  return cardsOf(items, mediaFor, ratio, {
    image: imageOf,
    video: (url, title) => {
      const video = videoOf(url);
      return video ? facadeOf(video, title) : null;
    },
    buttons: (_, i) => buttons[i],
  });
}
