import { videoOf } from '../../../lib/video-id.mjs';
import { containerColorOf } from '../../containerColor';
import { imageOf } from '../load';
import type { Load } from '../view';
import { loadButtons } from '../../buttonsLoad';
import { facadeWithThumbnail } from '../../videoLoad';
import shared from './shared';
import { headerOf, isTop, itemsOf, layoutOf, ratioProp, type CarouselItemProps, type CarouselLayout, type CarouselView } from './view';

export async function loadItems(items: CarouselItemProps[], layout: CarouselLayout, ratio: string) {
  const buttons = await Promise.all(items.map((item) => loadButtons(item.buttons)));
  return itemsOf(items, layout, ratio, {
    image: imageOf,
    video: (item) => {
      const video = videoOf(item.video ?? '');
      return video ? facadeWithThumbnail(video, item, item.title) : null;
    },
    buttons: (_, i) => buttons[i],
  });
}

export const load: Load<CarouselView> = async (props, { texts, index }) => {
  const layout = layoutOf(props);
  return {
    top: isTop(index),
    layout,
    header: headerOf(props),
    design: props.design || undefined,
    color: props.design === 'filled' ? containerColorOf(props.color) : undefined,
    more: texts.more ?? shared.values.more,
    items: await loadItems(props.items ?? [], layout, ratioProp(props)),
  };
};
