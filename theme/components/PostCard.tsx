import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import Card, { CardMedia } from '@theme/ui/Card';
import Image from '@theme/ui/Image';
import PostMeta from '@theme/components/PostMeta';
import type { PostView } from '@theme/components/posts';

export default function PostCard({ post }: { post: PostView }) {
  return (
    <Card
      as="article"
      href={post.href}
      className="mo-post-card"
      media={
        post.image ? (
          <CardMedia ratio={4 / 3}>
            <Image
              image={post.image}
              crop={post.imageCrop}
              alt={post.imageAlt ?? ''}
              sizes={`(min-width: ${BREAKPOINTS.medium}px) 33vw, 100vw`}
            />
          </CardMedia>
        ) : undefined
      }
      headline={post.title}
      headingLevel={3}
      subhead={<PostMeta post={post} as="span" />}
    />
  );
}
