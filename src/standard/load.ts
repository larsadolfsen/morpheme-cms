import { standard } from '@site/standard';
import type { Image } from './view';

export const imageOf = (src: string): Image => ({ src, ...standard.posts.image(src) });
