import { factsOf } from '../../../lib/itemFacts.mjs';
import { siteLocale } from '../../i18n';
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
import { columnSpanOf, type ColumnSpanView } from '../columnSpan';
import { chosenFrom, listOfAddress } from '../rows/rows.mjs';
import shared from './shared';
import { cutOf, DEFAULT_RATIO, mediaPlacementOf, opensOf, ratioProp } from './logic.mjs';
import { keywordList, keywordsOf } from './logic.mjs';

export { DEFAULT_RATIO, mediaPlacementOf, ratioProp } from './logic.mjs';

export type CardMedia = 'none' | 'icon' | 'image' | 'video';
export type LinkCard = {
  media: CardMedia;
  icon?: string;
  iconColor?: string;
  image?: Image & { crop?: number[] };
  ratio?: string;
  video?: VideoView;
  title: string;
  subhead?: string;
  text: string;
  href?: string;
  buttons: ButtonView[];
  divider?: boolean;
  imageOnly?: boolean;
  caption?: string;
  keywords?: string[];
};
export type CardsView = ColumnSpanView &
  ReturnType<typeof mediaPlacementOf> & {
    design?: string;
    color?: string;
    more: string;
    opens: 'none' | 'lightbox' | 'link';
    filter?: string[];
    items: LinkCard[];
  };

const secondaryLine = (card: LinkCardProps) => [card.subhead, ...factsOf(card.itemType, card, siteLocale)].filter(Boolean).join(' · ');

export type LinkCardProps = {
  icon?: string;
  iconColor?: string;
  image?: string;
  alt?: string;
  video?: string;
  title: string;
  subhead?: string;
  text?: string;
  href?: string;
  itemType?: string;
  price?: number;
  priceCurrency?: string;
  unitText?: string;
  startDate?: string;
  location?: string;
  datePublished?: string;
  author?: string;
  totalTime?: string;
  recipeYield?: string | number;
  jobTitle?: string;
  jobLocation?: string;
  employmentType?: string;
  datePosted?: string;
  address?: string;
  telephone?: string;
  buttons?: Button[];
  divider?: boolean;
  caption?: string;
  keywords?: string[];
  itemData?: Record<string, unknown>;
};

const MEDIA: CardMedia[] = ['none', 'icon', 'image', 'video'];

function imageOfCard(card: LinkCardProps, ratio: string, image: (src: string) => Image) {
  const { src, crop } = cutOf(card.image!, ratio);
  return { ...image(src), ...(card.alt?.trim() ? { alt: card.alt.trim() } : {}), ...(crop ? { crop } : {}) };
}

export const cardsOf = (
  items: LinkCardProps[],
  blockMedia: unknown,
  blockRatio: string,
  how: {
    image: (src: string) => Image;
    video: (url: string, title: string) => VideoView | null;
    buttons: (card: LinkCardProps, i: number) => ButtonView[];
  },
): LinkCard[] =>
  items.map((card, i) => {
    const keywords = keywordList(card.keywords ?? card.itemData?.keywords);
    const tagged = keywords.length ? { keywords } : {};
    if (card.itemType === 'ImageObject') {
      return {
        media: 'image',
        ...(card.image ? { image: imageOfCard(card, blockRatio, how.image), ratio: blockRatio } : {}),
        imageOnly: true,
        title: card.title ?? '',
        text: '',
        ...(card.caption ? { caption: card.caption } : {}),
        ...tagged,
        ...(card.href ? { href: card.href } : {}),
        buttons: [],
      };
    }
    const media = MEDIA.find((m) => m === blockMedia) ?? 'icon';
    const video = media === 'video' && card.video ? how.video(card.video, card.title) : null;
    const buttons = card.href && media !== 'video' ? [] : how.buttons(card, i);
    return {
      media,
      ...(media === 'icon' ? { icon: card.icon, ...(iconColorOf(card.iconColor) ? { iconColor: iconColorOf(card.iconColor) } : {}) } : {}),
      ...(media === 'image' && card.image ? { image: imageOfCard(card, blockRatio, how.image), ratio: blockRatio } : {}),
      ...(video ? { video } : {}),
      title: card.title,
      ...tagged,
      ...(secondaryLine(card) ? { subhead: secondaryLine(card) } : {}),
      text: card.text ?? '',
      ...(media !== 'video' && card.href ? { href: card.href } : {}),
      buttons,
      ...(card.divider === true && buttons.length > 0 ? { divider: true } : {}),
    };
  });

export const shownCards = (items: LinkCardProps[], data: BlockData, media?: unknown, ratio: string = DEFAULT_RATIO) =>
  cardsOf(items, media, ratio, {
    image: (src) => ({ src: shownAt(src), ...libraryAltPart(data.libraryAlt?.(src)) }),
    video: (url, title) => videoViewOf({ url, title }, data),
    buttons: (card) =>
      (card.buttons ?? []).map((b) => ({ href: b.href ?? '', text: textOf(b, data), kind: kindOf(b), icon: b.icon })).filter((b) => b.text),
  });

export const filterOf = (props: Record<string, any>, items: LinkCard[]) => {
  if (props.filterBy !== 'keywords') return {};
  const keywords = keywordsOf(items);
  return keywords.length >= 2 ? { filter: keywords } : {};
};

const postCards = (props: Record<string, any>, data: BlockData): LinkCardProps[] =>
  listOfAddress(props.from) === 'posts'
    ? chosenFrom(
        data.site.posts.map((post) => ({ ...post, tags: post.categories })),
        props.tags,
        props.howMany,
      ).map((post) => ({
        itemType: 'BlogPosting',
        title: post.title,
        text: post.description,
        image: post.image,
        alt: post.imageAlt,
        href: `/${post.slug}/`,
        keywords: post.categories,
        datePublished: post.date.toISOString().slice(0, 10),
      }))
    : [];

export const viewOf: ViewOf<CardsView> = (props, data) => {
  const cards = props.entryMode === 'dynamic' ? postCards(props, data) : (props.items ?? []);
  const items = shownCards(cards, data, props.media, ratioProp(props));
  return {
    design: props.design || undefined,
    color: props.design === 'filled' ? containerColorOf(props.color) : undefined,
    more: sharedIn(data.site, 'cards', shared.values).more,
    ...columnSpanOf(props),
    ...mediaPlacementOf(props),
    opens: opensOf(props.imageOpensIn),
    ...filterOf(props, items),
    items,
  };
};
