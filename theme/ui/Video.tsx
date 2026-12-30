import { useState } from 'react';
import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { Svg } from '@morphemecms/cms/src/icon';
import type { VideoView } from '@morphemecms/cms/src/video';
import { Link } from '@morphemecms/cms/src/standard/view';
import { iconButtonClass } from '@theme/ui/IconButton';
import ImageFrame from '@theme/ui/ImageFrame';

type VideoProps = VideoView & { titleHidden?: boolean; className?: string };

export default function Video(props: VideoProps) {
  return <Player key={`${props.href}|${props.still?.src ?? ''}`} {...props} />;
}

function Player({ href, player, title, still: first, stillElsewhere, titleHidden, className }: VideoProps) {
  const [still, setStill] = useState(first);
  const failed = () => {
    if (still === first && stillElsewhere) stillElsewhere().then((src) => setStill(src ? { src } : null));
    else setStill(null);
  };
  return (
    <span className={['mo-video mo-is-not-prose', className].filter(Boolean).join(' ')}>
      <Link href={href} data-video={player} data-title={title} className="mo-video__link">
        {still && (
          <ImageFrame className="mo-video__image" sized={false}>
            <img
              src={still.src}
              srcSet={still.srcset}
              sizes={still.srcset && `(min-width: ${BREAKPOINTS.expanded}px) 720px, 100vw`}
              alt={still.alt ?? ''}
              loading="lazy"
              decoding="async"
              onError={failed}
            />
          </ImageFrame>
        )}
        <span className={`${iconButtonClass('filled', 'medium')} mo-video__play`}>
          <Svg name="play_arrow" weight="fill" size={24} />
        </span>
        <span className={titleHidden ? 'mo-visually-hidden' : 'mo-video__title'}>{title}</span>
      </Link>
    </span>
  );
}
