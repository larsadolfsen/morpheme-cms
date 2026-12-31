import { facadeOf } from '../../../lib/video.mjs';
import { videoOf } from '../../../lib/video-id.mjs';
import { imageOf } from '../load';
import { loadButtons } from '../buttons/load';
import { DEFAULT_RATIO } from './logic.mjs';
import { cardsOf, type LinkCardProps } from './view';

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
