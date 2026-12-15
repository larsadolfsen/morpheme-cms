import { useState } from 'react';
import { BREAKPOINTS } from '@morphemecms/cms/lib/breakpoints.mjs';
import { Svg } from '@morphemecms/cms/src/icon';
import type { VideoView } from '@morphemecms/cms/src/standard/video/view';
import { InProse, Link, previewStyle, useOnSite } from '@morphemecms/cms/src/standard/view';
import ImageFrame from '@theme/ui/ImageFrame';

export default function Video({ view }: { view: VideoView }) {
  return <Facade key={`${view.href}|${view.still?.src ?? ''}`} view={view} />;
}

function Facade({ view }: { view: VideoView }) {
  const [still, setStill] = useState(view.still);
  const failed = () => {
    if (still === view.still && view.stillElsewhere) view.stillElsewhere().then((src) => setStill(src ? { src } : null));
    else setStill(null);
  };
  const classes = ['mo-block-video__facade', !useOnSite() && 'mo-is-flush', still && 'mo-block-video__facade-still'];
  return (
    <InProse>
      <Link href={view.href} data-video={view.player} data-title={view.title} className={classes.filter(Boolean).join(' ')}>
        {still && (
          <ImageFrame className="mo-block-video__facade-image" sized={false}>
            <img
              src={still.src}
              srcSet={still.srcset}
              sizes={still.srcset && `(min-width: ${BREAKPOINTS.expanded}px) 720px, 100vw`}
              alt={still.alt ?? ''}
              style={previewStyle(still.placeholder)}
              loading="lazy"
              decoding="async"
              onError={failed}
            />
          </ImageFrame>
        )}
        <Svg name="play_arrow" weight="fill" size={48} />
        <span className="mo-block-video__facade-title">{view.title}</span>
      </Link>
    </InProse>
  );
}
