import Img from '@theme/components/Img';
import PostMeta from '@theme/components/PostMeta';
import type { PostView } from '@theme/components/posts';
import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { useOnSite } from '@morphemecms/cms/src/standard/view';
import List, { ListItem } from '@theme/ui/List';
import { PICK } from './pickPosts.mjs';

export default function PostList({
  posts,
  count = posts.length,
  random = false,
  columns = 2,
  className,
  headingId,
}: {
  posts: PostView[];
  count?: number;
  random?: boolean;
  columns?: 1 | 2;
  className?: string;
  headingId?: string;
}) {
  const onSite = useOnSite();
  return (
    <>
      <List
        dividers="none"
        aria-labelledby={headingId}
        className={['mo-post-list', columns === 2 && 'mo-has-columns', className].filter(Boolean).join(' ')}
        data-random-posts={random ? count : undefined}
      >
        {posts.map((post, i) => (
          <ListItem
            key={post.href || post.title}
            li={{ hidden: random && i >= count }}
            href={post.href}
            lines={3}
            leadingMedia={
              post.image ? (
                <Img
                  image={post.image}
                  alt=""
                  hero={Boolean(post.href)}
                  className="mo-list__item-image mo-post-list__image"
                  sizes={`(min-width: ${BREAKPOINTS.medium}px) 128px, 88px`}
                />
              ) : (
                <span className="mo-list__item-image mo-post-list__image mo-is-empty" />
              )
            }
            subhead={<PostMeta post={post} as="span" />}
            headline={<h3 className="mo-post-list__title">{post.title}</h3>}
            supporting={post.description ? <span className="mo-post-list__excerpt">{post.description}</span> : undefined}
          />
        ))}
      </List>
      {random && onSite && <script dangerouslySetInnerHTML={{ __html: PICK }} />}
    </>
  );
}
