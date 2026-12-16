import type { BlockData } from '../../blocks';
import { libraryAltPart, resolveAlt } from '../../imageAlt.mjs';
import { shownAt } from '../../images';
import { sharedIn } from '../../shared';
import type { Image, ViewOf } from '../view';
import { gridImages } from './filter.mjs';
import shared from './shared';

export type ImageItem = {
  src: string;
  tags: string[];
  alt?: string;
  decorative?: boolean;
  caption?: string;
  credit?: string;
};

export type GridImage = Image & { alt: string; tags: string[]; caption?: string; credit?: string };

export const cardStyles = ['filled', 'elevated', 'outlined'] as const;
export type GridCard = (typeof cardStyles)[number];
export const columnChoices = ['2', '3', '4'] as const;

export type ImageGridTexts = {
  clear: string;
  empty: string;
  filter: string;
  count: string;
  viewer: string;
  close: string;
  previous: string;
  next: string;
  zoomIn: string;
  zoomOut: string;
  position: string;
  linkName: string;
};

export type ImageGridView = {
  images: GridImage[];
  tags: { slug: string; name: string }[];
  filter: boolean;
  start: string[];
  open: boolean;
  show: { caption: boolean; tags: boolean; credit: boolean };
  card: GridCard;
  columns?: string;
  texts: ImageGridTexts;
};

export function pickedImages(items: ImageItem[], props: Record<string, any>): { item: ImageItem; own?: string }[] {
  if (props.show === 'picked') {
    const rows = Array.isArray(props.picked) ? (props.picked as { image?: string; alt?: string }[]) : [];
    return rows.flatMap((row) => {
      if (!row?.image) return [];
      const src = String(row.image).split('#')[0];
      return [{ item: items.find((i) => i.src === src) ?? { src, tags: [] }, own: row.alt }];
    });
  }
  return gridImages(items, {
    anyOf: Array.isArray(props.tags) ? props.tags : [],
    order: props.order || undefined,
    max: props.max,
  }).map((item) => ({ item }));
}

export function gridOf(
  items: ImageItem[],
  props: Record<string, any>,
  texts: ImageGridTexts,
  how: { image: (src: string) => Image; name: (slug: string) => string },
): ImageGridView {
  const chosen = pickedImages(items, props);
  const images: GridImage[] = chosen.map(({ item, own }) => {
    const { alt } = resolveAlt({ alt: own }, { alt: item.alt, decorative: item.decorative });
    const { alt: _library, ...image } = how.image(item.src) as Image;
    return {
      ...image,
      alt,
      tags: item.tags,
      ...(item.caption ? { caption: item.caption } : {}),
      ...(item.credit ? { credit: item.credit } : {}),
    };
  });
  const slugs = [...new Set(images.flatMap((i) => i.tags))];
  const known = (tags: unknown) => (Array.isArray(tags) ? (tags as string[]).filter((tag) => slugs.includes(tag)) : []);
  return {
    images,
    tags: slugs.map((slug) => ({ slug, name: how.name(slug) })),
    filter: props.filter !== false && slugs.length >= 2,
    start: known(props.start),
    open: props.open !== false,
    show: { caption: props.showCaption === true, tags: props.showTags === true, credit: props.showCredit === true },
    card: cardStyles.find((c) => c === props.card) ?? 'filled',
    columns: columnChoices.find((c) => c === String(props.columns)),
    texts,
  };
}

export const shownTexts = (data: BlockData) => sharedIn(data.site, 'imagegrid', shared.values) as ImageGridTexts;

export const viewOf: ViewOf<ImageGridView> = (props, data) =>
  gridOf(data.libraryImages ?? [], props, shownTexts(data), {
    image: (src) => ({ src: shownAt(src), ...libraryAltPart(data.libraryAlt?.(src)) }),
    name: (slug) => data.relations.categories?.find((o) => o.value === slug)?.label ?? slug,
  });
