import { facadeOf } from '../../../lib/video.mjs';
import { videoOf } from '../../../lib/video-id.mjs';
import { imageOf } from '../load';
import type { Load } from '../view';
import { thumbnailAlt, thumbnailOf } from './thumbnail.mjs';
import type { VideoView } from './view';

export function facadeWithThumbnail(video: NonNullable<ReturnType<typeof videoOf>>, props: Record<string, any>, title?: string): VideoView {
  const view = facadeOf(video, title);
  const thumbnail = thumbnailOf(props);
  if (!thumbnail) return view;
  const { src, srcset, placeholder, alt: library } = imageOf(thumbnail);
  const alt = props.alt?.trim() ? thumbnailAlt(props) : (library ?? '');
  return { ...view, still: { src, ...(srcset ? { srcset } : {}), ...(placeholder ? { placeholder } : {}), alt } };
}

export const load: Load<VideoView> = async (props) => {
  const video = videoOf(String(props.url ?? ''));
  return video ? facadeWithThumbnail(video, props, props.title) : null;
};
