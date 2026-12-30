import Card, { CardMedia } from '@theme/ui/Card';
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
        href={featured.href}
        horizontal
        media={
          featured.image && (
            <CardMedia ratio={16 / 10}>
              <Image
                image={featured.image}
                alt={featured.imageAlt ?? ''}
                fetchPriority="high"
                hero={Boolean(featured.href)}
                sizes={`(min-width: ${BREAKPOINTS.expanded}px) 55vw, calc(100vw - 40px)`}
              />
            </CardMedia>
          )
        }
        headline={<span className="mo-typescale-headline-medium">{featured.title}</span>}
        headingLevel={2}
        subhead={<PostMeta post={featured} as="span" />}
        supporting={featured.description}
      />
      {rest.length > 0 && <PostList posts={rest} className="mo-blog-featured__rest" headingId={headingId} />}
    </>
  );
}
