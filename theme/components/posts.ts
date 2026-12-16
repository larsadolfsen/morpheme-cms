import type { Image } from '@morphemecms/cms/src/standard/view';

export type PostView = {
  href: string;
  title: string;
  description?: string;
  image?: Image;
  imageAlt?: string;
  date: string;
  dateText: string;
  minutes: number;
};
