import ListButton from '@theme/blocks/ListButton';
import BlogPosts from '@theme/components/BlogPosts';
import PostList from '@theme/components/PostList';
import type { PostsView } from '@morphemecms/cms/src/standard/posts/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import { formatDate } from '@morphemecms/cms/site/format';

export default function Posts({ view, headingId }: { view: PostsView; headingId?: string }) {
  const posts = view.posts.map((p) => ({ ...p, dateText: formatDate(new Date(p.date)) }));
  return (
    <>
      <div
        className={[useInText() || 'mo-is-in-text', 'mo-block-posts__in-text', view.design !== 'featured' && 'mo-block-posts__rows']
          .filter(Boolean)
          .join(' ')}
        data-columns={view.oneColumn ? 'one' : undefined}
      >
        {view.note && <p className="mo-block-posts__note">{view.note}</p>}
        {view.design === 'featured' ? (
          <BlogPosts posts={posts} headingId={headingId} />
        ) : (
          <PostList posts={posts} count={view.count} random={view.random} columns={1} headingId={headingId} />
        )}
        {view.more && <p className="mo-block-posts__note mo-block-posts__more">{view.more}</p>}
        {view.all && <ListButton button={{ label: view.all.text, href: view.all.href }} className="mo-block-posts__all" />}
      </div>
    </>
  );
}
