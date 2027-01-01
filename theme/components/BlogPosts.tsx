import Card from '@theme/ui/Card';
import Image from '@theme/ui/Image';
import PostList from '@theme/components/PostList';
import PostMeta from '@theme/components/PostMeta';
import type { PostView } from '@theme/components/posts';
import { Link } from '@morphemecms/cms/src/standard/view';
import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function BlogPosts({ posts, headingId }: { posts: PostView[]; headingId?: string }) {
  const [featured, ...rest] = posts;
  if (!featured)
    return (
      <div className="mo-blog-empty">
        <p className="mo-typescale-title-medium">{siteT.theme.noPosts}</p>
        <Link href="/blog/" className="mo-link mo-blog-empty__link">
          {siteT.theme.seeAllPosts}
        </Link>
      </div>
    );
  return (
    <>
      <Card
        kind="plain"
        href={featured.href}
        className="mo-blog-featured"
        mediaPlacement="Leading"
        media={
          featured.image && (
            <Image
              image={featured.image}
              crop={featured.imageCrop}
              alt={featured.imageAlt ?? ''}
              fetchPriority="high"
              hero={Boolean(featured.href)}
              ratio="16 / 10"
              sizes={`(min-width: ${BREAKPOINTS.expanded}px) 55vw, calc(100vw - 40px)`}
            />
          )
        }
      >
        <PostMeta post={featured} />
        <h2 className="mo-card__headline mo-typescale-headline-medium mo-blog-featured__title">{featured.title}</h2>
        <p className="mo-blog-featured__description">{featured.description}</p>
      </Card>
      {rest.length > 0 && <PostList posts={rest} className="mo-blog-featured__rest" headingId={headingId} />}
    </>
  );
}
