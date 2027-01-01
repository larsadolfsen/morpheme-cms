import type { Crop } from '@morphemecms/cms/lib/crop.mjs';
import type { Image } from '@morphemecms/cms/src/standard/view';

export type PostView = {
  href: string;
  title: string;
  description?: string;
  image?: Image;
  imageAlt?: string;
  imageCrop?: Crop;
  date: string;
  dateText: string;
  minutes: number;
};
