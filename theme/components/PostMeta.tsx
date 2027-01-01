import { Fragment } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import type { PostView } from '@theme/components/posts';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function PostMeta({
  post,
  tags,
  className,
  as: Tag = 'p',
  editable,
}: {
  post: PostView;
  tags?: { label: string; href: string }[];
  className?: string;
  as?: 'p' | 'span';
  /** Whether the editor changes the post's date here. */
  editable?: boolean;
}) {
  const inOverline = Tag === 'span';
  return (
    <Tag
      className={['mo-post-meta', inOverline ? 'mo-is-overline' : 'mo-typescale-body-medium mo-is-body', className]
        .filter(Boolean)
        .join(' ')}
    >
      <time dateTime={post.date} className={inOverline ? 'mo-keep' : undefined} data-editor={editable ? 'date' : undefined}>
        {post.dateText}
      </time>
      <span aria-hidden="true" className={inOverline ? 'mo-keep' : undefined}>
        ·
      </span>
      <span className="mo-post-meta__duration">
        <Svg name="schedule" size={inOverline ? 12 : 15} className={inOverline ? 'mo-keep' : undefined} />
        <span className={inOverline ? 'mo-truncate' : undefined}>{siteT.theme.readingTime(post.minutes)}</span>
      </span>
      {tags && tags.length > 0 && (
        <>
          <span aria-hidden="true">·</span>
          <span>
            {tags.map((tag, i) => (
              <Fragment key={tag.href}>
                {i > 0 && ', '}
                <a href={tag.href} className="mo-post-meta__tag">
                  {tag.label}
                </a>
              </Fragment>
            ))}
          </span>
        </>
      )}
    </Tag>
  );
}
