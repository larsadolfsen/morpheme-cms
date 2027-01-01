import { imageOf } from '@morphemecms/cms/src/standard/load';
import { postPath, type Post } from '@morphemecms/cms/site/content';
import { imageFor } from '@morphemecms/cms/site/images.mjs';
import { formatDate, readingMinutes } from '@morphemecms/cms/site/format';
import type { PostView } from '@theme/components/posts';

export const postViewOf = (post: Post): PostView => ({
  href: postPath(post),
  title: post.data.title,
  description: post.data.description,
  image: post.data.image ? imageOf(post.data.image) : undefined,
  imageAlt: post.data.image
    ? imageFor(post.data.image, { alt: post.data.imageAlt, decorative: post.data.imageDecorative }).alt || undefined
    : undefined,
  imageCrop: post.data.imageCrop,
  date: post.data.date.toISOString(),
  dateText: formatDate(post.data.date),
  minutes: readingMinutes(post.body),
});
