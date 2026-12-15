import { blockTexts } from './site';

const names = [
  blockTexts.about,
  blockTexts.buttons,
  blockTexts.offer,
  blockTexts.posts,
  blockTexts.pricecard,
  blockTexts.prices,
  blockTexts.testimonials,
  blockTexts.segmented,
];
const readsKey: string = blockTexts.offer.title;
const readsDynamic: Record<string, any> = blockTexts['any-block-type'];

export const typecheck = { names, readsKey, readsDynamic };
