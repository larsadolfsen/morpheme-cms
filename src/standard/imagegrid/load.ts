import { standard } from '@site/standard';
import { imageOf } from '../load';
import type { Load } from '../view';
import shared from './shared';
import { gridOf, pickedImages, type ImageGridTexts, type ImageGridView } from './view';

export const load: Load<ImageGridView> = async (props, { texts }) => {
  const items = standard.images.list();
  const shown = [...new Set(pickedImages(items, props).flatMap(({ item }) => item.tags))];
  const names = new Map(await Promise.all(shown.map(async (slug) => [slug, await standard.images.tag(slug)] as const)));
  return gridOf(items, props, { ...shared.values, ...texts } as ImageGridTexts, {
    image: imageOf,
    name: (slug) => names.get(slug) ?? slug,
  });
};
