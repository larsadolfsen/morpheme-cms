import type { VideoView } from '@morphemecms/cms/src/video';
import { InProse, useInText } from '@morphemecms/cms/src/standard/view';
import Video from '@theme/ui/Video';

export default function VideoBlock({ view }: { view: VideoView }) {
  return (
    <InProse>
      <Video {...view} className={useInText()} />
    </InProse>
  );
}
