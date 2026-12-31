import { videoOf } from '../../../lib/video-id.mjs';
import type { VideoView } from '../../video';
import { facadeWithThumbnail } from '../../videoLoad';
import type { Load } from '../view';

export const load: Load<VideoView> = async (props) => {
  const video = videoOf(String(props.url ?? ''));
  return video ? facadeWithThumbnail(video, props, props.title) : null;
};
