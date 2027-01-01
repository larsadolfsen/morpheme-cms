import type { Crop } from '../../../lib/crop.mjs';
import type { BlockData } from '../../blocks';
import { siteT } from '../../i18n';
import { shownImage, type Image, type ViewOf } from '../view';
import { postsOf } from './shared';
import type { PostChoice } from '../site';
import { columnsOf, type ColumnsView } from '../columns';

export type PostView = {
  href: string;
  title: string;
  description?: string;
  image?: Image;
  imageAlt?: string;
  imageCrop?: Crop;
  date: string;
  minutes: number;
};
export type PostsView = ColumnsView & {
  design: 'list' | 'featured';
  posts: PostView[];
  count: number;
  random: boolean;
  all?: { href: string; text: string };
  note?: string;
  more?: string;
};

export const designOf = (props: Record<string, unknown>): PostsView['design'] => (props.design === 'featured' ? 'featured' : 'list');

export const shownPost = (p: BlockData['site']['posts'][number]): PostView => ({
  href: '',
  title: p.title,
  description: p.description,
  image: p.image ? shownImage(p.image) : undefined,
  imageAlt: p.imageAlt,
  imageCrop: p.imageCrop,
  date: p.date.toISOString(),
  minutes: p.minutes,
});

const SHOWN = 5;

export const viewOf: ViewOf<PostsView> = (props, data) => {
  const { posts, note, all } = postsOf(props as PostChoice, data);
  const shown = props.show === 'all' ? posts.slice(0, SHOWN) : posts;
  return {
    ...columnsOf(props),
    design: designOf(props),
    posts: shown.map(shownPost),
    count: shown.length,
    random: false,
    all: all ? { href: '', text: all } : undefined,
    note: note || undefined,
    more: posts.length > shown.length ? siteT.blocks.posts.more(posts.length - shown.length) : undefined,
  };
};
