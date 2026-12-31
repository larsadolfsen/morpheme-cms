import type { BlockData } from '../../blocks';
import { shownAt } from '../../images';
import { libraryAltPart } from '../../imageAlt.mjs';
import { iconColorOf } from '../../iconColor';
import { containerColorOf } from '../../containerColor';
import { sharedIn } from '../../shared';
import type { Image, ViewOf } from '../view';
import { textOf, type Button } from '../buttons/fields';
import { kindOf, type ButtonView } from '../buttons/view';
import { viewOf as videoViewOf, type VideoView } from '../../video';
import shared from './shared';
import { ratioOf } from '../../../lib/crop.mjs';
import { ASPECTS, aspectProp, cutOf, DEFAULT_RATIO, ratioProp, VIDEO_ASPECT } from '../cardItems/logic.mjs';

export { ASPECTS, DEFAULT_ASPECT, DEFAULT_RATIO, VIDEO_ASPECT, aspectProp, ratioProp } from '../cardItems/logic.mjs';

export const blockLayouts = ['multi-browse', 'uncontained', 'hero', 'full-screen'] as const;
export type BlockLayout = (typeof blockLayouts)[number];

export const carouselLayouts = ['multi-browse', 'uncontained', 'multi-aspect-ratio', 'hero', 'hero-center', 'full-screen'] as const;
export type CarouselLayout = (typeof carouselLayouts)[number];
export const DEFAULT_LAYOUT: CarouselLayout = 'multi-browse';

const on = (v: unknown) => v === true || v === 'true';

export const layoutOf = (props: Record<string, any>): CarouselLayout => {
  const l = props.layout;
  if (l === 'multi-aspect-ratio' || (l === 'uncontained' && on(props.multiAspectRatio))) return 'multi-aspect-ratio';
  if (l === 'hero-center' || (l === 'hero' && on(props.centerAligned))) return 'hero-center';
  return blockLayouts.find((x) => x === l) ?? DEFAULT_LAYOUT;
};

export const cardLayouts: CarouselLayout[] = ['uncontained', 'multi-aspect-ratio'];

export const headerOf = (props: Record<string, any>): string | undefined =>
  typeof props.header === 'string' && props.header.trim() ? props.header.trim() : undefined;

export type ItemMedia = 'none' | 'icon' | 'image' | 'video';
export type CarouselItem = {
  media: ItemMedia;
  card?: true;
  icon?: string;
  iconColor?: string;
  image?: Image & { crop?: number[] };
  ratio?: string;
  aspect?: number;
  video?: VideoView;
  title: string;
  subhead?: string;
  text: string;
  href?: string;
  buttons: ButtonView[];
  divider?: boolean;
};
export const TOP_PARTS = 2;
export const isTop = (index: unknown) => typeof index === 'number' && index < TOP_PARTS;

export type CarouselView = {
  top?: boolean;
  layout: CarouselLayout;
  header?: string;
  design?: string;
  color?: string;
  more: string;
  items: CarouselItem[];
};

export type CarouselItemProps = {
  media?: string;
  card?: boolean;
  icon?: string;
  iconColor?: string;
  image?: string;
  aspect?: string;
  alt?: string;
  video?: string;
  thumbnail?: string;
  title?: string;
  subhead?: string;
  text?: string;
  href?: string;
  buttons?: Button[];
  divider?: boolean;
};

const MEDIA: ItemMedia[] = ['none', 'icon', 'image', 'video'];
export const mediaOf = (item: CarouselItemProps): ItemMedia => MEDIA.find((m) => m === item.media) ?? 'image';

const ownAspect = (image?: Image) => (image?.width && image?.height ? image.width / image.height : undefined);

export const itemsOf = (
  items: CarouselItemProps[],
  layout: CarouselLayout,
  blockRatio: string,
  how: {
    image: (src: string) => Image;
    video: (item: CarouselItemProps) => VideoView | null;
    buttons: (item: CarouselItemProps, i: number) => ButtonView[];
  },
): CarouselItem[] =>
  items.map((item, i) => {
    const media = mediaOf(item);
    const card = item.card === true && cardLayouts.includes(layout);
    const perItem = layout === 'multi-aspect-ratio';
    const ratio = perItem ? aspectProp(item.aspect) : blockRatio;
    const video = media === 'video' && item.video ? how.video(item) : null;
    const page = media !== 'video' && !!item.href;
    const buttons = card && !page ? how.buttons(item, i) : [];
    const image = media === 'image' && item.image ? cutOf(item.image, ratio) : null;
    const pictured = image ? how.image(image.src) : undefined;
    return {
      media,
      ...(card ? { card: true as const } : {}),
      ...(media === 'icon' ? { icon: item.icon, ...(iconColorOf(item.iconColor) ? { iconColor: iconColorOf(item.iconColor) } : {}) } : {}),
      ...(image
        ? {
            image: {
              ...pictured!,
              ...(item.alt?.trim() ? { alt: item.alt.trim() } : {}),
              ...(image.crop && (card || !perItem) ? { crop: image.crop } : {}),
            },
            ratio,
            ...(perItem ? (card ? { aspect: ratioOf(ratio) } : ownAspect(pictured) ? { aspect: ownAspect(pictured) } : {}) : {}),
          }
        : {}),
      ...(video ? { video, ...(perItem ? { aspect: ratioOf(aspectProp(item.aspect, VIDEO_ASPECT)) } : {}) } : {}),
      title: item.title ?? '',
      ...(item.subhead ? { subhead: item.subhead } : {}),
      text: item.text ?? '',
      ...(page ? { href: item.href } : {}),
      buttons,
      ...(item.divider === true && buttons.length > 0 ? { divider: true } : {}),
    };
  });

export const shownItems = (items: CarouselItemProps[], data: BlockData, layout: CarouselLayout, ratio: string = DEFAULT_RATIO) =>
  itemsOf(items, layout, ratio, {
    image: (src) => ({ src: shownAt(src), ...libraryAltPart(data.libraryAlt?.(src)) }),
    video: (item) => videoViewOf({ url: item.video, title: item.title, thumbnail: item.thumbnail, alt: item.alt }, data),
    buttons: (item) =>
      (item.buttons ?? []).map((b) => ({ href: b.href ?? '', text: textOf(b, data), kind: kindOf(b), icon: b.icon })).filter((b) => b.text),
  });

export const viewOf: ViewOf<CarouselView> = (props, data) => {
  const layout = layoutOf(props);
  return {
    layout,
    header: headerOf(props),
    design: props.design || undefined,
    color: props.design === 'filled' ? containerColorOf(props.color) : undefined,
    more: sharedIn(data.site, 'carousel', shared.values).more,
    items: shownItems(props.items ?? [], data, layout, ratioProp(props)),
  };
};
