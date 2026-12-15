import { t } from './i18n';
import InlineSingle from './InlineSingle';
import type { InlineViewProps } from './inlineViews';
import { viewOf } from './standard/video/view';
import Video from '@theme/blocks/video/View';

export default function InlineVideo({ props, data, active, focus, onChange }: InlineViewProps) {
  const view = viewOf(props, data);
  return (
    <InlineSingle
      props={props}
      active={active}
      focus={focus}
      fields={['title']}
      onChange={onChange}
      render={({ here, field }) => (
        <div className={['mo-editor-inline-video', here && 'mo-editor-inline-list-row-active'].filter(Boolean).join(' ')}>
          <div
            className="mo-editor-inline-video-frame"
            onClick={(e) => {
              e.preventDefault();
              if (!here) onChange({ active: 0 });
            }}
          >
            {view && <Video view={view} />}
          </div>
          <p className="mo-editor-inline-video-title">{field('title', t.blocks.video.title, t.blocks.video.title)}</p>
        </div>
      )}
    />
  );
}
