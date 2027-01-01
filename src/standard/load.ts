import { standard } from '@site/standard';
import { decorativeOf } from '../../lib/crop.mjs';
import type { Image } from './view';

export const imageOf = (address: string): Image => {
  const src = decorativeOf(address).address;
  return { src, ...standard.posts.image(src) };
};
